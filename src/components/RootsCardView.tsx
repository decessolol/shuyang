import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  Filter,
  LocateFixed,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  HISTORICAL_FIGURES,
  MapJumpIntent,
  TOWN_ROOT_PROFILES,
  TownRootProfile,
} from '../data/shuyangData';
import {
  BUILTIN_TOWNSHIPS_GEOJSON,
  SHUYANG_30_TOWNSHIP_SEEDS,
  TownshipGeoJsonFeature,
  TownshipKind,
} from '../data/shuyangTownshipsGeoJson';
import {
  wgs84ToGcj02,
  pointInPolygon,
  pointToPolygonBoundaryMeters,
} from '../utils/coordTransform';
import {
  commitCheckin,
  getExploredIds,
  getTownCheckinCount,
  getVisitedIds,
  subscribeCheckins,
} from '../utils/checkinLedger';
import {
  ABOLISHED_TOWNSHIPS_POST1949,
  CANONICAL_HISTORY_LINES,
  CANONICAL_TOWN_SLOGANS,
  abolishedKindLabel,
  type AbolishedTownship,
} from '../data/canonicalFacts';
import {
  CHINA_HOMETOWN_PLACES,
  OVERSEAS_PLACES,
  findCity,
  formatKm,
  haversineKm,
  posterPlaceLabel,
  resolveOfflinePlace,
} from '../data/cityCoords';

interface RootsCardViewProps {
  onLocateTownOnMap: (intent: MapJumpIntent) => void;
  initialTownshipId?: string | null;
}

interface ExtendedRootProfile extends TownRootProfile {
  townshipId: string;
  kind: TownshipKind;
  adcode: string;
  center: [number, number];
}

// 家乡选择器的默认常用镇街：主城与几处高频寻根地，占位后再由定位/打卡/上次选择顶上
const DEFAULT_COMMON_TOWN_IDS = [
  'geo_sub_shucheng',
  'geo_town_yanji',
  'geo_town_machang',
  'geo_town_tanggou',
  'geo_town_hanshan',
  'geo_town_huachong',
];

interface PosterFigure {
  name: string;
  detail: string;
}

/**
 * 古迹 → 镇唯一映射（逐镇考据定稿，多源一致者收录）。
 * 胡集原「千年八庙·沈括治水」与知识库/遗址/剧场均冲突（那些源归章集），
 * 按用户裁决改为康熙《沭阳县志》南界「南以北六塘河为界」。
 */
const HERITAGE_BY_TOWN: Record<string, string> = {
  geo_sub_shucheng: '袁公藤与旧县衙遗迹 · 城内大街文庙（清）',
  geo_town_yanji: '虞姬故里遗迹群 · 霸王桥、虞姬沟（秦汉遗存）',
  geo_town_xinhe: '胡琏墓及明代遗存 · 市县级文保',
  geo_town_tanggou: '胡家花园 · 省级文物保护单位（清）',
  geo_town_huji: '南六塘河 · 康熙《沭阳县志》县境南界',
};

/**
 * 人物 → 所在镇 + 关联遗迹/区域（逐镇考据定稿）。
 * 沈括归章集（八庙/百渠九堰遗址所在），不再挂胡集；一人只出现一次。
 */
const FIGURE_BY_TOWN: Record<string, { id: string; link: string }[]> = {
  geo_town_yanji: [{ id: 'fig_yuji', link: '霸王爱姬 · 虞溪村虞姬故里' }],
  geo_sub_zhangji: [{ id: 'fig_shenkuo', link: '八庙街 · 北宋治水遗存' }],
  geo_sub_shucheng: [
    { id: 'fig_yuanmei', link: '乾隆知县 · 手植袁公藤' },
    { id: 'fig_wuyinxian', link: '摄影大师 · 《白求恩大夫》' },
    { id: 'fig_songchangrong', link: '京剧荀派 · 以《红娘》驰名' },
  ],
  geo_town_machang: [{ id: 'fig_baiye', link: '记者作家 · 马厂人' }],
  geo_town_xinhe: [], // 胡琏载于古迹（胡琏墓），人物栏不重复
  geo_town_tanggou: [], // 胡简斋载于古迹（胡家花园），人物栏不重复
};

/**
 * 14 个无古迹/人物记载镇街的地标兜底文案（来自各镇 modernFeature，真实存在、非编造）。
 * 有古迹或人物的镇仍展示古迹/人物，不用兜底。
 */
const LANDMARK_FALLBACK_BY_TOWN: Record<string, string> = {
  geo_sub_nanhu: '南部生态宜居新城 · 南湖湿地与现代教育生活区',
  geo_sub_shizi: '国家级沭阳经济技术开发区 · 京沪高速出入口',
  geo_sub_qixiong: '沭阳经开区东拓高地 · 新沂河南岸',
  geo_town_longmiao: '205 国道沿线 · 近孤山万山低丘',
  geo_town_xianguan: '全国著名模板木材加工基地 · 县北经济强镇',
  geo_town_huachong: '沭新河穿镇而过 · 县东北商贸与木材加工重镇',
  geo_town_yuelai: '现代粮食主产区 · 青伊湖与桑墟水网农业',
  geo_town_gaoxu: '县东端农业与特色水产 · 新沂河南岸',
  geo_town_liheng: '县城东翼现代化农业 · 纺织服装配套镇',
  geo_town_yitao: '东南部农副产品与机械配套 · 高沟方向',
  geo_town_wuji: '东南部商贸与现代设施农业 · 涟水方向',
  geo_town_liuji: '县西南部现代农业与食品加工 · 北六塘河',
  geo_town_longji: '县西南部农副产品、板材与纺织 · 省道贯通',
  geo_township_xixu: '全县唯一「乡」级建制 · 苏北田园水圩风貌',
  // 其余弱关联镇：用地标/沿革地望兜底，不编造人物
  geo_sub_mengxi: '城东新城 · 沈括塑像与新沂河南岸',
  geo_town_zhaxia: '厚镇故址 · 花木重镇 · 城北古道',
  geo_town_miaotou: '县西北商贸与花木重镇 · 高速与国道近旁',
  geo_town_qingyihu: '青伊湖生态湿地 · 稻渔农业',
  geo_town_gengxu: '多肉与蝴蝶兰设施园艺基地',
  geo_town_qianji: '县境最南端商贸重镇 · 淮安涟水方向',
  geo_town_sangxu: '古湖区水系 · 抗战苏鲁通道 · 蚕茧之乡',
  geo_town_hanshan: '韩山蓝晶石矿带 · 青伊湖 · 沭新河',
  geo_town_tongyang: '建陵故城方位 · 阴平城址 · 205 国道',
};

const CURATED_TO_GEO_ID: Record<string, string> = {
  shucheng: 'geo_sub_shucheng',
  mengxi: 'geo_sub_mengxi',
  tongyang: 'geo_town_tongyang',
  zhaxia: 'geo_town_zhaxia',
  yanji: 'geo_town_yanji',
  sangxu: 'geo_town_sangxu',
  machang: 'geo_town_machang',
  hanshan: 'geo_town_hanshan',
};

/** 仅保留宣纸古籍风 */
const STYLE = {
  label: '宣纸古籍',
  bgFrom: '#fffdf8',
  bgTo: '#f2e8d4',
  border: '#b5935b',
  text: '#1f1b16',
  subText: '#574e44',
  accent: '#8c2d19',
  divider: '#d8ccb7',
  stampBg: 'rgba(140,45,25,0.06)',
};

/** 海报大字/金句用短名；法定全称只留在来源、沿革与小注里。农场后缀一并处理。 */
export function townPosterName(full: string): string {
  return full.replace(/(街道|镇|乡|农场)$/, '');
}

/** 未定位金句：只讲该镇真实方志介绍，不冒充「我在哪、来自哪」——未定位时无从断言所在。
 *  取 story 首句，过长退到第一个逗号，保证题跋带两行内可读；内层引号改『』避免与外层「」打架。 */
export function introShareLine(story: string): string {
  const clean = story.replace(/\s+/g, '');
  const first = clean.split(/[。；;]/)[0] || clean;
  let line = first.length <= 30 ? first : first.split(/[，,]/)[0] || first;
  if (line.length > 34) line = `${line.slice(0, 33)}…`;
  return line.replace(/「/g, '『').replace(/」/g, '』');
}

/** 四角角标替代整页双描边与竖线纹理，保留古籍风但去掉装饰噪音 */
const CORNER_MARKS: [boolean, boolean][] = [
  [false, false],
  [true, false],
  [false, true],
  [true, true],
];

/** 旧名作故乡时不再借用承接镇街的定制标语，避免「南关」配「沭城街道标语」式错配 */
export const LEGACY_TOWN_SUBTITLE = '旧乡新属，一脉相承';

/** 拆分用「分设」避免「沭城镇今属沭城街道」式自我指涉；并表用「今属」。 */
function legacyRelationLabel(old: AbolishedTownship): string {
  return old.kind === 'split' ? '分设' : '今属';
}

/** 名片三态文案：眉题 / 副题 / 印章 / 落款 / 文件名全站同源，避免身份与印章错位 */
export type PosterMode = 'local' | 'homecomer' | 'visitor';

export const POSTER_COPY = {
  local: {
    eyebrow: '乡土名片',
    subtitle: '一纸收尽沭阳沿革',
    stamp: '沭阳寻根',
    signLabel: '我是',
    file: '足迹名片',
    alt: '寻根',
    modeLabel: '足迹 · 本地',
  },
  homecomer: {
    eyebrow: '乡土名片',
    subtitle: '隔山隔水，乡音未改',
    stamp: '游子归心',
    signLabel: '我是',
    file: '游子名片',
    alt: '游子',
    modeLabel: '游子 · 归心',
  },
  visitor: {
    eyebrow: '风物探索名片',
    subtitle: '循着水脉与古道，读懂一座城',
    stamp: '他乡问俗',
    signLabel: '我是',
    file: '访客名片',
    alt: '访客',
    modeLabel: '访客 · 探索',
  },
} as const;

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  let line = '';
  let currentY = y;
  for (const char of text) {
    const testLine = line + char;
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, currentY);
      line = char;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/** 取某镇的 GeoJSON feature（Polygon / MultiPolygon 统一取最外环） */
function getTownFeature(townshipId: string): TownshipGeoJsonFeature | undefined {
  return BUILTIN_TOWNSHIPS_GEOJSON.features.find((f) => f.properties.id === townshipId);
}

/** 汇总某镇街 feature 的全部外环（兼容 Polygon / MultiPolygon） */
function getFeatureRings(feature: TownshipGeoJsonFeature): [number, number][][] {
  const g = feature.geometry;
  return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
}

/** 全县经纬度范围（由 30 镇街轮廓统一计算，保证高亮镇落位准确） */
function getCountyBounds() {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  BUILTIN_TOWNSHIPS_GEOJSON.features.forEach((f) => {
    getFeatureRings(f).forEach((ring) =>
      ring.forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }),
    );
  });
  return { minX, maxX, minY, maxY };
}

/** 县域宽高比（按投影所用的经纬度数值），供打卡图容器贴合轮廓、减少留白 */
const COUNTY_BOUNDS = getCountyBounds();
const COUNTY_ASPECT =
  (COUNTY_BOUNDS.maxX - COUNTY_BOUNDS.minX) / (COUNTY_BOUNDS.maxY - COUNTY_BOUNDS.minY);

/** 生成全县域统一投影：所有镇街共用同一坐标系，选中镇自然落在县域版图中的正确位置 */
function makeCountyProjector(boxX: number, boxY: number, boxW: number, boxH: number) {
  const b = COUNTY_BOUNDS;
  const spanX = b.maxX - b.minX || 1;
  const spanY = b.maxY - b.minY || 1;
  const scale = Math.min((boxW - 6) / spanX, (boxH - 6) / spanY);
  const offsetX = boxX + (boxW - spanX * scale) / 2;
  const offsetY = boxY + (boxH - spanY * scale) / 2;
  return (p: [number, number]): [number, number] => [
    offsetX + (p[0] - b.minX) * scale,
    offsetY + (b.maxY - p[1]) * scale,
  ];
}

/** 伪 3D 挤出：顶面经纬度投影保持不变，仅向下偏移绘制侧面，形成厚度与投影 */
function drawExtrudedTown(
  ctx: CanvasRenderingContext2D,
  feature: TownshipGeoJsonFeature,
  project: (p: [number, number]) => [number, number],
  depth: number,
  topFill: string,
  topStroke: string,
  sideFill: string,
  lineWidth: number,
) {
  const rings = getFeatureRings(feature);
  if (!rings.length) return;
  const traceRing = (ring: [number, number][], dy: number) => {
    ctx.beginPath();
    ring.forEach((p, idx) => {
      const [x, y] = project(p);
      if (idx === 0) ctx.moveTo(x, y + dy);
      else ctx.lineTo(x, y + dy);
    });
    ctx.closePath();
  };
  // 侧面：顶面原样向下平移 depth，先画形成立体厚度
  rings.forEach((ring) => {
    traceRing(ring, depth);
    ctx.fillStyle = sideFill;
    ctx.fill();
    ctx.strokeStyle = sideFill;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  });
  // 顶面：坐标完全不动，保证镇街落位与打卡点位一致
  rings.forEach((ring) => {
    traceRing(ring, 0);
    ctx.fillStyle = topFill;
    ctx.fill();
    ctx.strokeStyle = topStroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  });
}

/** 县域伪 3D 全图：北侧先画、南侧后画形成叠压层次，选中镇最后画并抬高 */
function drawCountyHighlight(
  ctx: CanvasRenderingContext2D,
  selectedId: string,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  accent: string,
  checkedIds: string[] = [],
) {
  const project = makeCountyProjector(boxX, boxY, boxW, boxH);
  const checkedSet = new Set(checkedIds);
  const depth = Math.max(4, Math.min(9, Math.round(boxH / 44)));
  ctx.save();
  // 投影：整县轮廓向下微移、极淡，如水墨洇在宣纸上
  ctx.save();
  ctx.translate(1.5, depth + 3);
  BUILTIN_TOWNSHIPS_GEOJSON.features.forEach((f) => {
    const rings = getFeatureRings(f);
    if (!rings.length) return;
    ctx.beginPath();
    rings.forEach((ring) => {
      ring.forEach((p, idx) => {
        const [x, y] = project(p);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    });
    ctx.fillStyle = 'rgba(96,84,66,0.045)';
    ctx.fill();
  });
  ctx.restore();

  const centroidY = (f: TownshipGeoJsonFeature) => {
    const ring = getFeatureRings(f)[0] || [];
    if (!ring.length) return 0;
    const pts = ring.map(project);
    return pts.reduce((s, p) => s + p[1], 0) / pts.length;
  };
  const others = BUILTIN_TOWNSHIPS_GEOJSON.features
    .filter((f) => f.properties.id !== selectedId)
    .sort((a, b) => centroidY(a) - centroidY(b));
  others.forEach((f) => {
    const checked = checkedSet.has(f.properties.id);
    drawExtrudedTown(
      ctx, f, project, depth,
      checked ? 'rgba(45,94,67,0.34)' : 'rgba(252,250,246,0.92)',
      checked ? '#2d5e43' : 'rgba(96,84,66,0.24)',
      checked ? 'rgba(45,94,67,0.22)' : 'rgba(96,84,66,0.14)',
      checked ? 1.1 : 0.55,
    );
  });
  // 选中镇最后画、侧面加厚，视觉上「浮」在县域之上，顶面坐标仍不动
  const selFeature = getTownFeature(selectedId);
  if (selFeature) {
    drawExtrudedTown(
      ctx, selFeature, project, depth + 4,
      'rgba(140,45,25,0.16)', accent, 'rgba(140,45,25,0.30)', 1.8,
    );
    const [px, py] = project(selFeature.properties.center);
    ctx.beginPath();
    ctx.arc(px, py, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** 与 Canvas 同源的县域高亮 SVG（用于页面内实时预览，无外框） */
function CountyHighlightSvg({
  selectedId,
  accent,
  checkedIds = [],
  remoteCity,
  distanceLabel,
}: {
  selectedId: string;
  accent: string;
  checkedIds?: string[];
  remoteCity?: string;
  distanceLabel?: string;
}) {
  const VW = 760;
  const VH = 400;
  const project = makeCountyProjector(0, 0, VW, VH);
  const pathFor = (feature: TownshipGeoJsonFeature) =>
    getFeatureRings(feature)
      .map(
        (ring) =>
          ring
            .map((p, i) => {
              const [x, y] = project(p);
              return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(' ') + ' Z',
      )
      .join(' ');
  const sel = getTownFeature(selectedId);
  const [px, py] = sel ? project(sel.properties.center) : [0, 0];
  const checkedSet = new Set(checkedIds);
  const depth = Math.max(4, Math.min(9, Math.round(VH / 44)));
  const centroidY = (f: TownshipGeoJsonFeature) => {
    const ring = getFeatureRings(f)[0] || [];
    if (!ring.length) return 0;
    const pts = ring.map(project);
    return pts.reduce((s, p) => s + p[1], 0) / pts.length;
  };
  const renderTown = (f: TownshipGeoJsonFeature, dy: number) => {
    const isSel = f.properties.id === selectedId;
    const checked = checkedSet.has(f.properties.id);
    return (
      <g key={f.properties.id}>
        <path
          d={pathFor(f)}
          transform={`translate(0 ${dy})`}
          fill={isSel ? 'rgba(140,45,25,0.30)' : checked ? 'rgba(45,94,67,0.22)' : 'rgba(96,84,66,0.14)'}
          stroke="none"
        />
        <path
          d={pathFor(f)}
          fill={isSel ? 'rgba(140,45,25,0.16)' : checked ? 'rgba(45,94,67,0.34)' : 'rgba(252,250,246,0.92)'}
          stroke={isSel ? accent : checked ? '#2d5e43' : 'rgba(96,84,66,0.24)'}
          strokeWidth={isSel ? 1.8 : checked ? 1.1 : 0.55}
          strokeLinejoin="round"
        />
      </g>
    );
  };
  const others = BUILTIN_TOWNSHIPS_GEOJSON.features
    .filter((f) => f.properties.id !== selectedId)
    .sort((a, b) => centroidY(a) - centroidY(b));
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full h-full" role="img" aria-label="沭阳县域全图，本镇高亮">
      <g opacity={0.6}>
        {BUILTIN_TOWNSHIPS_GEOJSON.features.map((f) => (
          <path
            key={f.properties.id}
            d={pathFor(f)}
            transform={`translate(1.5 ${depth + 3})`}
            fill="rgba(96,84,66,0.045)"
          />
        ))}
      </g>
      {others.map((f) => renderTown(f, depth))}
      {sel && renderTown(sel, depth + 4)}
      {remoteCity && distanceLabel ? (
        <>
          <circle cx={72} cy={150} r={8} fill={accent} />
          <circle cx={72} cy={150} r={15} fill="none" stroke={accent} strokeWidth={1} opacity={0.5} />
          <path
            d={`M88 148 Q ${(72 + px) / 2} 70 ${px - 8} ${py - 6}`}
            fill="none"
            stroke={accent}
            strokeWidth={2}
            strokeDasharray="7 6"
          />
          <text x={72} y={122} textAnchor="middle" fontSize={15} fill={accent}>{remoteCity}</text>
          <text x={(72 + px) / 2} y={62} textAnchor="middle" fontSize={16} fill={accent}>{distanceLabel}</text>
          <text x={px} y={py + 26} textAnchor="middle" fontSize={14} fill="#574e44">沭阳</text>
        </>
      ) : (
        sel && (
          <>
            <circle cx={px} cy={py} r={7} fill="none" stroke={accent} strokeWidth={1} opacity={0.5} />
            <circle cx={px} cy={py} r={3.4} fill={accent} />
          </>
        )
      )}
    </svg>
  );
}

/** 打卡图色板：地图填充与图例方块同源，避免两处颜色不一致 */
const CHECKED_FILL = '#256644';
const UNCHECKED_FILL = '#e8e2d6';
const EXPLORED_FILL = '#7fae8c';
const EXPLORED_STROKE = '#5f8f6f';

/** 打卡地图：全县 30 镇街同图，到访实心绿/考据浅绿/未点亮淡墨，当前家乡朱砂圈；点选只换家乡不计打卡 */
function CheckInMapSvg({
  checkedIds,
  exploredIds,
  selectedId,
  onSelect,
}: {
  checkedIds: string[];
  exploredIds: string[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  // viewBox 贴合县域自身宽高比，地图铺满容器、四周只留极窄边距
  const VW = 720;
  const VH = Math.round(VW / COUNTY_ASPECT);
  const project = makeCountyProjector(0, 0, VW, VH);
  const pathFor = (feature: TownshipGeoJsonFeature) =>
    getFeatureRings(feature)
      .map(
        (ring) =>
          ring
            .map((p, i) => {
              const [x, y] = project(p);
              return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(' ') + ' Z',
      )
      .join(' ');
  const checkedSet = new Set(checkedIds);
  const exploredSet = new Set(exploredIds.filter((id) => !checkedSet.has(id)));
  const sel = getTownFeature(selectedId);
  const [px, py] = sel ? project(sel.properties.center) : [0, 0];
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full h-full" role="img" aria-label="沭阳县域打卡地图，已打卡填深绿、已考据填浅绿">
      {BUILTIN_TOWNSHIPS_GEOJSON.features.map((f) => {
        const id = f.properties.id;
        const checked = checkedSet.has(id);
        const explored = exploredSet.has(id);
        const active = id === selectedId;
        const isStreet = f.properties.kind === 'street';
        // 街道用灰蓝实线区别于镇的墨绿虚线；已到访填深绿、已考据填浅绿，选中朱砂描边
        const baseStroke = isStreet ? 'rgba(43,80,110,0.55)' : 'rgba(96,84,66,0.22)';
        return (
          <path
            key={id}
            d={pathFor(f)}
            fill={checked ? CHECKED_FILL : explored ? EXPLORED_FILL : UNCHECKED_FILL}
            stroke={active ? '#8c2d19' : checked ? '#1d5a3c' : explored ? EXPLORED_STROKE : baseStroke}
            strokeWidth={active ? 2.2 : checked ? 1.6 : explored ? 1.2 : isStreet ? 0.8 : 0.55}
            strokeLinejoin="round"
            className="cursor-pointer transition-opacity hover:opacity-75"
            onClick={() => onSelect(id)}
          >
            <title>{`${f.properties.name}${isStreet ? '（街道）' : ''}${checked ? ' · 已到访' : explored ? ' · 已考据（沙盘浏览）' : ' · 未点亮'}（点选查看家乡，不计打卡）`}</title>
          </path>
        );
      })}
      {sel && (
        <>
          <circle cx={px} cy={py} r={8} fill="none" stroke="#8c2d19" strokeWidth={1} opacity={0.55} />
          <circle cx={px} cy={py} r={3.6} fill="#8c2d19" />
        </>
      )}
    </svg>
  );
}

/** 按显式映射取本镇人物（含关联遗迹/区域），全局按 id/name 去重，每镇可多位 */
function getFiguresForTown(townshipId: string, used: Set<string>): PosterFigure[] {
  const cfg = FIGURE_BY_TOWN[townshipId];
  if (!cfg) return [];
  const out: PosterFigure[] = [];
  cfg.forEach(({ id, link }) => {
    const fig = HISTORICAL_FIGURES.find((f) => f.id === id);
    if (!fig || used.has(fig.id) || used.has(fig.name)) return;
    used.add(fig.id);
    used.add(fig.name);
    out.push({ name: fig.name, detail: link });
  });
  return out;
}

/** 镇街注记：古迹 / 人物 / 地标兜底全部并列，零编造；有古迹或人物时不重复兜底 */
interface TownNote {
  heritage: string;
  figures: PosterFigure[];
  landmark: string;
}
function getTownNotes(townshipId: string): TownNote {
  const heritage = HERITAGE_BY_TOWN[townshipId] || '';
  const figures = getFiguresForTown(townshipId, new Set<string>());
  const landmark =
    !heritage && figures.length === 0 ? LANDMARK_FALLBACK_BY_TOWN[townshipId] || '' : '';
  return { heritage, figures, landmark };
}

export const RootsCardView: React.FC<RootsCardViewProps> = ({
  onLocateTownOnMap,
  initialTownshipId,
}) => {
  // Merge the 8 deeply curated archival profiles with all 30 official Shuyang township GeoJSON seeds
  const allProfiles: ExtendedRootProfile[] = useMemo(() => {
    const curatedByGeoId = new Map<string, TownRootProfile>();
    TOWN_ROOT_PROFILES.forEach((p) => {
      const geoId = CURATED_TO_GEO_ID[p.id];
      if (geoId) curatedByGeoId.set(geoId, p);
    });

    return SHUYANG_30_TOWNSHIP_SEEDS.map((seed) => {
      const curated = curatedByGeoId.get(seed.id);
      if (curated) {
        return {
          ...curated,
          townshipId: seed.id,
          kind: seed.kind,
          adcode: seed.adcode,
          center: seed.center,
        };
      }

      const [lng, lat] = seed.center;
      const dirDesc =
        seed.kind === 'street'
          ? '沭城主城近郊核心带'
          : `${lat > 34.18 ? '县北' : lat < 34.06 ? '县南' : '县境'}${
              lng < 118.7 ? '偏西' : lng > 118.88 ? '偏东' : '腹地'
            }`;

      return {
        id: seed.id,
        townshipId: seed.id,
        kind: seed.kind,
        adcode: seed.adcode,
        center: seed.center,
        name: seed.name,
        subtitle: `${dirDesc} · ${seed.kind === 'street' ? '现代主城街道' : seed.kind === 'township' ? '全县唯一建制乡' : '沭阳建制重镇'}`,
        focusSiteId: seed.linkedSiteId || 'site_shucheng',
        layerMode: 'territory',
        chunqiu:
          lat > 34.18
            ? '春秋郯、鲁边陲与青徐古道活动带'
            : '春秋徐、楚淮北冲积平原农耕带',
        han:
          lng < 118.72
            ? '西汉东海郡建陵、阴平故壤辐射带'
            : '西汉东海郡厚丘县域农垦与水网带',
        nanbeichao: CANONICAL_HISTORY_LINES.nanbeichao,
        mingqing: `${CANONICAL_HISTORY_LINES.mingqing} · ${seed.ancientLineage}`,
        story: seed.gazetteerNote,
        landmarkNote: seed.modernFeature,
      };
    });
  }, []);

  const [selectedId, setSelectedId] = useState<string>(
    initialTownshipId || allProfiles[0].townshipId,
  );
  // 1949 年后撤并乡镇可直接作故乡：保留完整撤并信息（年份/类型/全部承接者），
  // 名片显示旧名，沿革沿用承接镇街真实资料并明确标注来源。
  const [legacyHometown, setLegacyHometown] = useState<AbolishedTownship | null>(null);
  // 一对多旧名：点选即弹窗强选今地。legacySplitFor=待细分的旧建制；
  // legacySuccessorChoice 为选定的今地 ID（null=尚未细分）。
  const [legacySplitFor, setLegacySplitFor] = useState<AbolishedTownship | null>(null);
  const [legacySuccessorChoice, setLegacySuccessorChoice] = useState<string | null>(null);
  // 署名：null = 按定位与家乡自动生成；'' = 用户清空；其余 = 用户自定义
  const [signature, setSignature] = useState<string | null>(null);
  const [townQuery, setTownQuery] = useState('');
  // 点选家乡默认收起（手机端首屏只显示当前家乡），点「更改」才展开镇街选择
  const [pickerOpen, setPickerOpen] = useState(false);
  // 打卡：只认手机 GPS 定位，点选不算。必须落在镇街实际区域内（或边界 100 米内），且定位精度优于 100 米。
  const [checkedInIds, setCheckedInIds] = useState<string[]>(() => getVisitedIds());
  // 考据足迹：来自沙盘点选/定位，与到访分开；订阅变更让沙盘与名片双向联动
  const [exploredIds, setExploredIds] = useState<string[]>(() => getExploredIds());
  useEffect(
    () =>
      subscribeCheckins(() => {
        setCheckedInIds(getVisitedIds());
        setExploredIds(getExploredIds());
      }),
    [],
  );
  const [checkInState, setCheckInState] = useState<{ status: 'idle' | 'locating' | 'done' | 'fail'; msg: string }>({
    status: 'idle',
    msg: '',
  });
  // === 名片仅两个核心设置：定位（只读 GPS）+ 家乡（选择器）===
  // 模式由这两项自动派生，不再有手动模式按钮，杜绝印章与身份错位。
  // 家乡：'shuyang'=沭阳某镇街（用 selectedId）/ 'external'=外地城市（用 hometownCity）
  type HometownKind = 'shuyang' | 'external';
  const [hometownKind, setHometownKind] = useState<HometownKind>('shuyang');
  // 外地家乡存唯行政区划代码，避免「鼓楼区」等重名歧义；320500=苏州
  const [hometownCity, setHometownCity] = useState('320500');
  // 自定义多级菜单（不使用原生 select）：国家 → 省 → 市 → 区县；国外走 洲 → 国家
  type PlaceMenuLevel = 'country' | 'province' | 'city' | 'district' | 'continent' | 'overseas';
  const [placeMenuLevel, setPlaceMenuLevel] = useState<PlaceMenuLevel>('country');
  const [placeIsOverseas, setPlaceIsOverseas] = useState(false);
  const [placeProvince, setPlaceProvince] = useState<string | null>(null);
  const [placeCity, setPlaceCity] = useState<string | null>(null);
  const [placeContinent, setPlaceContinent] = useState<string | null>(null);
  // 定位：locCoord=null 表示未定位；locTownId 非空=县内命中镇街，为空=县域外
  const [locPlace, setLocPlace] = useState<string | null>(null);
  const [locCoord, setLocCoord] = useState<[number, number] | null>(null);
  const [locTownId, setLocTownId] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  // 定位与家乡都不在沭阳时拦截生成，弹窗给出可执行建议
  const [blockedPosterOpen, setBlockedPosterOpen] = useState(false);
  // 拦截弹窗点「跳过定位」后，等状态生效再自动生成预览
  const [pendingPreview, setPendingPreview] = useState(false);
  // 打卡图置顶常驻；署名与生成按钮锁定浮动在底部一行，无需「更多」折叠
  const previewUrlRef = useRef<string | null>(null);
  // 县域打卡图锚点（定位滚动用）
  const checkinMapRef = useRef<HTMLDivElement | null>(null);

  // 统一清理撤并旧名状态：任何「放弃旧名」的路径都要把细分选择一起清掉，
  // 否则旧名的今地细分结果会残留到下一次选择。
  const clearLegacy = useCallback(() => {
    setLegacyHometown(null);
    setLegacySuccessorChoice(null);
    setLegacySplitFor(null);
  }, []);

  // 唯一镇街切换入口：任何改 selectedId 的路径都必须经过这里，
  // 否则撤并旧名会残留在海报大字上，与地图高亮/沿革错位。
  // keepLegacy 仅用于「点撤并旧名」——旧名要保留，承接镇街用于沿革与地图锚点。
  const selectTownship = useCallback(
    (id: string, options?: { keepLegacy?: boolean; closePicker?: boolean }) => {
      if (!allProfiles.some((p) => p.townshipId === id)) return;
      setSelectedId(id);
      if (!options?.keepLegacy) clearLegacy();
      if (options?.closePicker) setPickerOpen(false);
    },
    [allProfiles, clearLegacy],
  );

  // 海报预览只在桌面端常驻；移动端点「生成名片」走预览弹窗，不占首屏
  useEffect(() => {
    if (initialTownshipId && allProfiles.some((p) => p.townshipId === initialTownshipId)) {
      selectTownship(initialTownshipId);
    }
  }, [initialTownshipId, selectTownship]);

  // 外地家乡菜单每次打开都定位到当前选择的路径，不强迫用户从国家级重选
  useEffect(() => {
    if (!pickerOpen || hometownKind !== 'external') return;
    const current = findCity(hometownCity);
    if (!current) return;
    // 旧版境外表里的港澳台映射到国内四级名录，避免落到已移除的「中国港澳台地区」分组
    const specialProvince: Record<string, string> = {
      中国香港: '香港特别行政区',
      中国澳门: '澳门特别行政区',
      中国台湾: '台湾省',
    };
    const provinceName = current.province || specialProvince[current.name];
    if (provinceName) {
      setPlaceIsOverseas(false);
      setPlaceProvince(provinceName);
      setPlaceCity(specialProvince[current.name] ?? current.city ?? current.fullName);
      setPlaceMenuLevel('district');
    } else {
      setPlaceIsOverseas(true);
      setPlaceContinent(current.group || current.region);
      setPlaceMenuLevel('overseas');
    }
  }, [pickerOpen, hometownKind, hometownCity]);

  // 筛选后的镇街：按名称关键字过滤（家乡弹窗 5 列小按钮）
  const filteredProfiles = useMemo(() => {
    const q = townQuery.trim().toLowerCase();
    if (!q) return allProfiles;
    return allProfiles.filter((p) => p.name.toLowerCase().includes(q) || p.townshipId.includes(q));
  }, [allProfiles, townQuery]);

  // 家乡选择分层：常用（定位地 / 已打卡 / 当前选择 / 默认核心）置顶，其余按搜索结果列出
  const commonProfiles = useMemo(() => {
    const preferred = [
      locTownId,
      ...checkedInIds,
      selectedId,
      ...exploredIds,
      ...DEFAULT_COMMON_TOWN_IDS,
    ].filter((id): id is string => Boolean(id) && allProfiles.some((p) => p.townshipId === id));
    const seen = new Set<string>();
    const ordered = preferred
      .filter((id) => (seen.has(id) ? false : (seen.add(id), true)))
      .slice(0, 6);
    return ordered.map((id) => allProfiles.find((p) => p.townshipId === id)!);
  }, [locTownId, checkedInIds, selectedId, exploredIds, allProfiles]);
  const commonIds = new Set(commonProfiles.map((p) => p.townshipId));
  const remainingProfiles = filteredProfiles.filter((p) => !commonIds.has(p.townshipId));

  const allCheckedIn = checkedInIds.length >= allProfiles.length;

  // 手机 GPS 打卡：WGS84→GCJ02；精度须优于 100 米；落在某镇街实际区域内，或边界 100 米内
  const handleCheckIn = () => {
    if (!('geolocation' in navigator)) {
      setCheckInState({ status: 'fail', msg: '当前设备不支持定位，请用手机浏览器打开。' });
      return;
    }
    setCheckInState({ status: 'locating', msg: '正在获取定位…' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const accuracy = pos.coords.accuracy ?? Infinity;
        if (accuracy > 100) {
          setCheckInState({
            status: 'fail',
            msg: `定位误差约 ${Math.round(accuracy)} 米，需小于 100 米才有效。请到室外开阔处重新定位。`,
          });
          return;
        }
        const gcj02 = wgs84ToGcj02(pos.coords.longitude, pos.coords.latitude);
        // 优先判定落在哪个镇街区域内；否则取边界 100 米内最近的镇街
        const hits = allProfiles
          .map((p) => {
            const feature = getTownFeature(p.townshipId);
            if (!feature) return null;
            const rings = getFeatureRings(feature);
            const inside = rings.some((ring) => pointInPolygon(gcj02, ring));
            const boundaryDist = pointToPolygonBoundaryMeters(gcj02, rings);
            return { profile: p, inside, boundaryDist };
          })
          .filter((v): v is { profile: ExtendedRootProfile; inside: boolean; boundaryDist: number } => v !== null);
        const insideHit = hits.find((h) => h.inside);
        const boundaryHit = hits.slice().sort((a, b) => a.boundaryDist - b.boundaryDist)[0];
        const target = insideHit?.profile || (boundaryHit && boundaryHit.boundaryDist <= 100 ? boundaryHit.profile : null);
        const minBoundaryDist = boundaryHit?.boundaryDist ?? Infinity;
        setLocCoord(gcj02);
        setLocTownId(null);
        if (!target) {
          // 县域外：离线反查地点层级（城市→省→境外），不接外部 API、不伪造精确国名
          const place = resolveOfflinePlace(gcj02);
          setLocPlace(place.label);
          setCheckInState({
            status: 'done',
            msg:
              place.level === 'country'
                ? '当前在境外，地标为「境外」（离线不提供精确国名）。选择家乡后名片自动成型。'
                : `当前在沭阳县域外，定位地标「${place.label}」。选择家乡后名片自动成型。`,
          });
          return;
        }
        setLocPlace(target.name);
        setLocTownId(target.townshipId);
        // 统一入口：写到访点亮集合 + 事件账本，并通知沙盘/名片联动刷新
        commitCheckin(target.townshipId);
        const localCount = getTownCheckinCount(target.townshipId);
        selectTownship(target.townshipId);
        setCheckInState({
          status: 'done',
          msg: `打卡成功：${target.name}（${insideHit ? '已在镇街区域内' : `距区域边界约 ${Math.round(minBoundaryDist)} 米`}，定位误差 ${Math.round(accuracy)} 米）· 本机第 ${localCount} 次点亮`,
        });
      },
      () => {
        setCheckInState({ status: 'fail', msg: '定位失败，请确认已开启手机定位并允许本页使用。' });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  };

  // 寻根人落款随机生成（默认留空，点一下才填）
  const randomizeSignature = () => {
    const surnames = ['张', '王', '李', '赵', '陈', '刘', '杨', '周', '吴', '徐', '孙', '胡', '朱', '高', '林', '何'];
    const tags = ['游子', '后人', '家人', '故人', '宗亲', '乡亲'];
    const places = ['沭阳', '沭城', '颜集', '桑墟', '马厂', '韩山', '华冲', '庙头'];
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const form = Math.random() < 0.5
      ? `${pick(places)}${pick(tags)}`
      : `${pick(surnames)}家${pick(tags)}`;
    setSignature(form.slice(0, 16));
  };

  const town: ExtendedRootProfile = useMemo(
    () => allProfiles.find((t) => t.townshipId === selectedId) || allProfiles[0],
    [allProfiles, selectedId],
  );

  const style = STYLE;
  const legacyName = legacyHometown?.name ?? null;
  const legacyActive = hometownKind === 'shuyang' && Boolean(legacyHometown);
  // 旧名作故乡时用统一副题，不借承接镇街的定制标语，避免「南关」配「沭城街道标语」
  const posterSubtitle = legacyActive
    ? LEGACY_TOWN_SUBTITLE
    : CANONICAL_TOWN_SLOGANS[town.townshipId] || town.subtitle;
  // 「旧乡新属」按 successors 包含关系匹配：一对多会同时出现在多个承接镇街介绍里
  const mergedHere = ABOLISHED_TOWNSHIPS_POST1949.filter((t) => t.successors.includes(town.townshipId));
  // 大字与金句只显示短名；法定全称留在来源、沿革与小注中，撤并旧名的「乡」不丢历史身份
  const hometownName = legacyActive && legacyName ? townPosterName(legacyName) : townPosterName(town.name);
  const hometownFullName = legacyActive && legacyName ? legacyName : town.name;
  // 完整承接镇街文字（一对多列全部），用于地图注记与页脚；细分只决定沿革正文取哪一处
  const successorLabel = legacyHometown
    ? legacyHometown.successorLabel ??
      legacyHometown.successors
        .map((id) => allProfiles.find((p) => p.townshipId === id)?.name ?? id)
        .join('、')
    : '';

  // === 名片模式由「定位 + 家乡」两设置自动派生（四象限），无手动切换 ===
  // 家乡外地时统一访客印章；家乡沭阳时，定位在县外=游子，县内/未定位=足迹
  const locatedOutside = locCoord !== null && locTownId === null;
  const posterMode: PosterMode =
    hometownKind === 'external'
      ? 'visitor'
      : locatedOutside
        ? 'homecomer'
        : 'local';
  // 访客变体：家乡外地 + 定位也在县外 → 双方皆异地，金句用「我在{定位地}，来自{家乡城市}」
  const isVisitorAway = posterMode === 'visitor' && locatedOutside;
  const copy = POSTER_COPY[posterMode];
  const signLabel = copy.signLabel;

  // 「我在哪」标签：优先定位地标；未定位时用家乡镇短名兜底，避免空文案与冗余后缀
  const hereLabel = locPlace ?? townPosterName(town.name);
  // 「家乡城市」：外地家乡时取坐标做距离；沭阳家乡时以定位坐标或家乡镇中心算
  const homeCity = hometownKind === 'external' ? findCity(hometownCity) : undefined;
  const fromCoord: [number, number] | null =
    hometownKind === 'external'
      ? homeCity
        ? [homeCity.lng, homeCity.lat]
        : null
      : locCoord;
  const distanceKm = fromCoord ? haversineKm(fromCoord, town.center) : null;

  // 分享钩子：省名只出现在眉题「江苏沭阳 · …」，其余一律短地名，避免同纸重复。
  // 未定位：无从断言「我在哪」，金句改为只讲该镇方志介绍（introShareLine），不再编造「来自哪」。
  // 家乡沭阳 + 定位县内同镇 / 家乡外地 + 定位同城：我在{定位地}，我回家了。
  // 游子：我在{定位地}，来自沭阳{镇街}；县镇首字重复时省略县名（来自沭城）。
  // 访客双方皆异地：沿用旧设定「我在{定位地}，来自{家乡地}」。
  // 访客已定位在县内某镇：金句用定位镇（hereLabel），不再用选中的家乡镇。
  const isHome =
    locCoord !== null &&
    (hometownKind === 'shuyang'
      ? locTownId === selectedId
      : Boolean(homeCity && locPlace === homeCity.name));
  // 金句与地图注记统一用短地名，省名只在眉题出现一次
  const fromCopyLabel = homeCity ? posterPlaceLabel(homeCity) : hometownCity;
  // 镇名已含「沭」字（如沭城）时不再叠前缀，避免「沭阳沭城」
  const shuyangFrom = (short: string) => (short.startsWith('沭') ? short : `沭阳${short}`);
  const shareLine = locCoord === null
    ? introShareLine(town.story)
    : isHome
      ? `我在${hereLabel}，我回家了`
      : posterMode === 'local'
        ? `我在${townPosterName(town.name)}，来自${hometownName}`
        : posterMode === 'homecomer'
          ? `我在${hereLabel}，来自${shuyangFrom(hometownName)}`
          : isVisitorAway
            ? `我在${hereLabel}，来自${fromCopyLabel}`
            : `我在${shuyangFrom(townPosterName(hereLabel))}，来自${fromCopyLabel}`;

  // Canvas 地图的「外地一端」：游子=定位地标；访客=家乡短地名；访客变体=定位地标
  const fromLabel =
    posterMode === 'homecomer'
      ? hereLabel
      : isVisitorAway
        ? hereLabel
        : fromCopyLabel;
  // 署名取短地名，不再拼接省名
  const fromCityLabel =
    homeCity && hometownKind === 'external'
      ? fromCopyLabel
      : posterMode === 'homecomer'
        ? hereLabel
        : fromLabel;

  /**
   * 署名按「定位（我在哪）+ 家乡（来自哪）」自动生成，用户可随机或留空。
   * 本地（足迹）：镇街名 + 人；游子：城市名 + 游子；访客：城市名 + 客。
   */
  const shortOf = (s: string) => s.replace(/(街道|镇|乡|市|县|区)$/, '');
  // 署名统一口径：先去行政后缀，再去「农场」等海报短名后缀；旧名作故乡时署名用旧名
  const signBase = (s: string) => townPosterName(shortOf(s));
  const autoSignature =
    posterMode === 'local'
      ? `${signBase(legacyActive && legacyName ? legacyName : town.name)}人`
      : posterMode === 'homecomer'
        ? `${signBase(hereLabel)}游子`
        : `${signBase(fromCityLabel)}客`;
  const effectiveSignature = signature === null ? autoSignature : signature;

  const copyShareLine = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareLine);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareLine;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setShareCopied(false);
    }
  };

  // 生成整张海报并预览：不再点击即下载
  const generatePosterDataUrl = (): string | null => {
    const canvas = document.createElement('canvas');
    // 9:16 手机竖屏比例，便于在手机上查看与分享
    const w = 720;
    const h = 1280;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, style.bgFrom);
    grad.addColorStop(1, style.bgTo);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 单细框 + 四角角标，替代整页双描边与竖线纹理：宣纸质感靠留白，不靠排线
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 1.6;
    CORNER_MARKS.forEach(([right, bottom]) => {
      const x = right ? w - 42 : 42;
      const y = bottom ? h - 42 : 42;
      const sx = right ? -1 : 1;
      const sy = bottom ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(x + sx * 18, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + sy * 18);
      ctx.stroke();
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = style.subText;
    ctx.font = '500 17px "Noto Sans SC", sans-serif';
    ctx.fillText(`江苏沭阳 · ${copy.eyebrow}`, 64, 86);
    ctx.font = '400 15px "Noto Sans SC", sans-serif';
    ctx.fillText(copy.subtitle, 64, 110);

    ctx.fillStyle = style.text;
    ctx.font = '700 46px "Noto Serif SC", serif';
    ctx.fillText(hometownName, 64, 164);

    ctx.fillStyle = style.accent;
    ctx.font = '500 19px "Noto Serif SC", serif';
    ctx.fillText(posterSubtitle, 64, 202);

    // ===== 金句题跋带：上移到主标题下，成为第二视觉焦点；自动换行，不横向压缩 =====
    ctx.fillStyle = style.stampBg;
    ctx.fillRect(64, 240, w - 128, 76);
    ctx.fillStyle = style.accent;
    ctx.fillRect(64, 240, 3, 76);
    ctx.font = '600 21px "Noto Serif SC", serif';
    drawWrappedText(ctx, `「${shareLine}」`, 84, 274, w - 168, 30);

    ctx.strokeStyle = style.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(64, 332);
    ctx.lineTo(w - 64, 332);
    ctx.stroke();

    // ===== 印鉴：仿古四字朱文印，放大印面 + 2×2 回文排布 + 古楷笔意 + 做旧残边 =====
    // 四字按传统印章「先右列后左列、每列自上而下」读：右上→右下→左上→左下。
    ctx.save();
    ctx.translate(w - 112, 156);
    ctx.rotate(-0.055);
    const seal = 118;
    const half = seal / 2;
    // 印泥底色：淡朱晕染，模拟纸面吸印后的渗色
    ctx.fillStyle = 'rgba(140,45,25,0.075)';
    ctx.fillRect(-half, -half, seal, seal);
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 4.2;
    ctx.strokeRect(-half + 2, -half + 2, seal - 4, seal - 4);
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.7;
    ctx.strokeRect(-half + 8, -half + 8, seal - 16, seal - 16);
    ctx.globalAlpha = 1;
    // 做旧：固定位置的浅色缺口，模拟印泥不匀与边角磨损（非随机，导出结果稳定）
    ctx.fillStyle = style.bgFrom;
    ctx.globalAlpha = 0.92;
    ctx.fillRect(-half + 1, -half + 1, 11, 5);
    ctx.fillRect(half - 12, half - 7, 12, 5);
    ctx.fillRect(-half + 3, 16, 4, 11);
    ctx.fillRect(half - 9, -20, 7, 3);
    ctx.globalAlpha = 1;
    ctx.fillStyle = style.accent;
    // 楷体加粗代篆意：系统无篆书字体时仍保留刻印般的横平竖直与朱文质感
    ctx.font = 'bold 33px "STKaiti", "KaiTi", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sealChars = Array.from(copy.stamp);
    const sealSlots: [number, number][] = [
      [22, -23], // 右上
      [22, 23], // 右下
      [-22, -23], // 左上
      [-22, 23], // 左下
    ];
    sealChars.forEach((ch, i) => {
      const slot = sealSlots[i];
      if (slot) ctx.fillText(ch, slot[0], slot[1]);
    });
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
    ctx.textAlign = 'left';

    // 题跋带占 240–316，地图从 344 起、底边仍在 566，后续沿革区位置不变
    const MAP_TOP = 344;
    if (posterMode === 'local') {
      // ===== 本地：县域全域图（已打卡填绿、本镇朱砂高亮），无外框 =====
      drawCountyHighlight(ctx, town.townshipId, 48, MAP_TOP + 8, w - 96, 210, style.accent, checkedInIds);
      ctx.fillStyle = style.subText;
      ctx.font = '400 13px "Noto Sans SC", sans-serif';
      ctx.globalAlpha = 0.85;
      const mapNote = legacyActive && legacyHometown
        ? `${hometownFullName}（${legacyHometown.year} 年${abolishedKindLabel(legacyHometown.kind)}）　${legacyRelationLabel(legacyHometown)}${successorLabel}`
        : `${hometownFullName}　沭阳县全域 · 依现行 30 镇街区划`;
      ctx.fillText(mapNote, 52, 584);
      ctx.globalAlpha = 1;
    } else {
      // ===== 游子 / 访客：城市 → 家乡的示意地图，留白优先、距离只作辅助 =====
      const fromX = 150;
      const fromY = MAP_TOP + 64;
      ctx.fillStyle = 'rgba(96,84,66,0.04)';
      ctx.fillRect(52, MAP_TOP, w - 104, 222);
      ctx.strokeStyle = style.divider;
      ctx.lineWidth = 1;
      ctx.strokeRect(52, MAP_TOP, w - 104, 222);
      // 家乡端：县域小轮廓（同源投影，缩小铺在右下）
      ctx.save();
      drawCountyHighlight(ctx, town.townshipId, 448, MAP_TOP + 52, 160, 160, style.accent, checkedInIds);
      ctx.restore();
      // 城市端：朱砂圆点 + 圆环
      ctx.beginPath();
      ctx.arc(fromX, fromY, 9, 0, Math.PI * 2);
      ctx.fillStyle = style.accent;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(fromX, fromY, 16, 0, Math.PI * 2);
      ctx.strokeStyle = style.accent;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
      // 虚线连线 + 距离标注
      const distanceY = MAP_TOP + 74;
      ctx.beginPath();
      ctx.moveTo(fromX + 18, fromY + 6);
      ctx.quadraticCurveTo(360, MAP_TOP + 70, 452, MAP_TOP + 154);
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = style.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = style.accent;
      ctx.font = '600 17px "Noto Sans SC", sans-serif';
      ctx.fillText(fromLabel, 52, MAP_TOP + 26);
      ctx.fillStyle = style.text;
      ctx.font = '500 16px "Noto Serif SC", serif';
      ctx.fillText(`沭阳 · ${hometownFullName}`, 448, 556);
      // 距离标签移到连线中点上方并加宣纸底衬，避免压住连线
      const distanceText = distanceKm !== null ? formatKm(distanceKm) : '距离待补';
      ctx.font = '600 18px "Noto Sans SC", sans-serif';
      const dtw = ctx.measureText(distanceText).width;
      const dtx = 335 - dtw / 2;
      ctx.fillStyle = 'rgba(255,253,248,0.88)';
      ctx.fillRect(dtx - 8, distanceY - 18, dtw + 16, 24);
      ctx.fillStyle = style.accent;
      ctx.fillText(distanceText, dtx, distanceY);
    }

    // ===== 地图下方信息条：本地满 30 才展示达成文案 =====
    // 异乡不再写「起讫地 → 距离 · 直线估算」说明行，距离示意只在地图内的虚线连线上标注
    if (posterMode === 'local' && allCheckedIn) {
      ctx.fillStyle = style.accent;
      ctx.font = '600 20px "Noto Serif SC", serif';
      ctx.fillText('已打卡沭阳县辖 30/30 镇街', 64, 614, 592);
    }
    // ===== 主体：历朝历代沿革（4 行主项，人物/地标收成页脚小签）=====
    ctx.fillStyle = style.accent;
    ctx.font = '600 17px "Noto Sans SC", sans-serif';
    ctx.fillText('历 代 沿 革', 64, 702);

    // 沿革一律用当前承接镇街的真实风物资料，不用脱离今地的通用表述
    const rows: [string, string][] = [
      ['春秋战国', CANONICAL_HISTORY_LINES.chunqiu],
      ['秦汉隶属', CANONICAL_HISTORY_LINES.han],
      ['明清', CANONICAL_HISTORY_LINES.mingqing],
      ['故土风物', town.story],
    ];
    let y = 738;
    rows.forEach(([label, content]) => {
      ctx.fillStyle = style.accent;
      ctx.font = '600 16px "Noto Sans SC", sans-serif';
      ctx.fillText(label, 64, y);
      ctx.fillStyle = style.text;
      ctx.font = '400 17px "Noto Serif SC", serif';
      y = drawWrappedText(ctx, content, 168, y, w - 168 - 56, 22) + 10;
    });

    // ===== 镇街注记：古迹 / 人物 / 地标收成小签，一律取当前承接镇街真实资料 =====
    const notes = getTownNotes(town.townshipId);
    const footLineY = h - 128;
    const chips: string[] = [];
    if (notes.heritage) chips.push(`古迹 · ${notes.heritage}`);
    notes.figures.forEach((f) => {
      chips.push(`人物 · ${f.name} · ${f.detail}`);
    });
    if (notes.landmark) chips.push(`地标 · ${notes.landmark}`);
    ctx.font = '400 12px "Noto Sans SC", sans-serif';
    let cx = 64;
    let cy = Math.min(Math.max(y + 16, 980), footLineY - 44);
    chips.forEach((raw) => {
      const text = raw.length > 26 ? `${raw.slice(0, 25)}…` : raw;
      const tw = ctx.measureText(text).width;
      if (cx + tw + 18 > w - 64) {
        cx = 64;
        cy += 26;
      }
      ctx.fillStyle = 'rgba(181,147,91,0.12)';
      ctx.fillRect(cx, cy - 15, tw + 12, 21);
      ctx.strokeStyle = style.divider;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx, cy - 15, tw + 12, 21);
      ctx.fillStyle = style.text;
      ctx.fillText(text, cx + 6, cy);
      cx += tw + 18;
    });

    ctx.strokeStyle = style.divider;
    ctx.beginPath();
    ctx.moveTo(64, footLineY);
    ctx.lineTo(w - 64, footLineY);
    ctx.stroke();

    // 来源左对齐两行、署名右对齐同一基线；不再为放下而缩成 11px 小字
    const baseSource = '方志可考 · 康熙 / 民国 / 1997 / 2013《沭阳县志》';
    // 旧名作故乡时列出全部承接镇街（不随细分点选变化），沿革一律据当前承接今地
    const sourceLabel = legacyActive && legacyHometown
      ? `${baseSource} · 旧乡${legacyRelationLabel(legacyHometown)}${successorLabel} · 沿革据今${town.name}`
      : baseSource;
    const splitAt = sourceLabel.indexOf(' / 2013');
    const sourceLine1 = sourceLabel.slice(0, splitAt);
    const sourceLine2 = sourceLabel.slice(splitAt + 3);
    const rightX = w - 64;
    const hasSignature = Boolean(effectiveSignature.trim());
    const signText = hasSignature ? `${signLabel}：${effectiveSignature.trim()}` : '';

    ctx.textAlign = 'left';
    ctx.fillStyle = style.subText;
    ctx.font = '400 13px "Noto Sans SC", sans-serif';
    ctx.fillText(sourceLine1, 64, h - 116);
    ctx.fillText(sourceLine2, 64, h - 96);

    if (hasSignature) {
      ctx.textAlign = 'right';
      ctx.fillStyle = style.accent;
      ctx.font = '600 16px "Noto Serif SC", serif';
      ctx.fillText(signText, rightX, h - 96);
      ctx.textAlign = 'left';
    }

    return canvas.toDataURL('image/png');
  };

  // 统一的下载动作：生成后直接落盘，移动端无需再点第二次确认
  const downloadDataUrl = (url: string) => {
    const link = document.createElement('a');
    link.download = `${copy.file}-${hometownName}.png`;
    link.href = url;
    link.click();
    setDownloaded(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setDownloaded(false);
      setToast('');
    }, 2600);
  };

  // 生成即预览：点「生成名片」先出预览，确认后才下载；桌面/移动端一致
  const handleOpenPreview = () => {
    const url = generatePosterDataUrl();
    if (!url) return;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = url;
    setPreviewUrl(url);
  };
  // 跳过定位后状态清空生效，再自动生成；未定位时始终可生成，定位只做增强
  useEffect(() => {
    if (!pendingPreview || isVisitorAway) return;
    setPendingPreview(false);
    handleOpenPreview();
  }, [pendingPreview, isVisitorAway, handleOpenPreview]);
  const handleSubmitPoster = () => {
    // 定位与家乡都不在沭阳（双方皆异地）：缺少可追溯的沭阳一端，不生成名片，弹窗给出建议
    if (isVisitorAway) {
      setBlockedPosterOpen(true);
      return;
    }
    handleOpenPreview();
  };

  // 预览弹窗中确认下载
  const handleConfirmDownload = () => {
    if (!previewUrl) return;
    downloadDataUrl(previewUrl);
    setPreviewUrl(null);
  };

  // 家乡分层选择：下拉弹窗内统一 5 列小按钮，常用/其余/搜索结果共用同一套热区
  const renderTownButtons = (list: ExtendedRootProfile[]) =>
    list.map((item) => {
      const active = item.townshipId === selectedId && !legacyHometown;
      const shortLabel = item.name.replace(/(街道|镇|乡)$/, '');
      return (
        <button
          key={item.townshipId}
          type="button"
          onClick={() => selectTownship(item.townshipId, { closePicker: true })}
          title={item.name}
          className={`min-h-[30px] px-0.5 rounded border text-[10px] font-medium text-center transition-colors cursor-pointer ${
            active
              ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#732312]'
              : 'bg-[#fcfaf6] text-[#1f1b16] border-[#dfd7c8] hover:border-[#b5935b]'
          }`}
        >
          {shortLabel}
        </button>
      );
    });
  // === 自定义多级家乡菜单：每级独立列表，统一宣纸风按钮，不使用系统原生下拉框 ===
  const choosePlace = (id: string) => {
    setHometownCity(id);
    setHometownKind('external');
    clearLegacy();
    setPickerOpen(false);
  };
  const menuBtnClass = (active: boolean) =>
    `min-h-[30px] px-1 rounded border text-[10px] font-medium text-center cursor-pointer transition-colors ${
      active
        ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#732312]'
        : 'bg-[#fcfaf6] text-[#1f1b16] border-[#dfd7c8] hover:border-[#b5935b]'
    }`;
  const cityKeyOf = (p: (typeof CHINA_HOMETOWN_PLACES)[number]) => p.city ?? p.fullName;
  const domesticProvinces = useMemo(
    () =>
      [...new Set(CHINA_HOMETOWN_PLACES.map((p) => p.province))].sort((a, b) =>
        a.localeCompare(b, 'zh-CN'),
      ),
    [],
  );
  const provinceCities = useMemo(() => {
    if (!placeProvince) return [];
    const seen = new Set<string>();
    return CHINA_HOMETOWN_PLACES.filter(
      (p) => p.province === placeProvince && (p.level === 'city' || p.level === undefined),
    ).filter((p) => {
      const key = cityKeyOf(p);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [placeProvince]);
  const cityOption = useMemo(
    () =>
      placeProvince && placeCity
        ? CHINA_HOMETOWN_PLACES.find(
            (p) => p.province === placeProvince && cityKeyOf(p) === placeCity && p.level !== 'district',
          )
        : undefined,
    [placeProvince, placeCity],
  );
  const cityDistricts = useMemo(
    () =>
      placeProvince && placeCity
        ? CHINA_HOMETOWN_PLACES.filter(
            (p) => p.province === placeProvince && cityKeyOf(p) === placeCity && p.level === 'district',
          )
        : [],
    [placeProvince, placeCity],
  );
  // 港澳台已并入国内四级名录，海外层不再重复列出
  const overseasContinents = useMemo(
    () => [...new Set(OVERSEAS_PLACES.map((p) => p.group))].filter((g) => g !== '中国港澳台地区'),
    [],
  );
  const overseasCountries = useMemo(
    () =>
      placeContinent
        ? OVERSEAS_PLACES.filter(
            (p) => p.group === placeContinent && p.group !== '中国港澳台地区' && p.name !== '中国',
          )
        : [],
    [placeContinent],
  );
  const placeCrumbs: { label: string; back: () => void }[] = placeIsOverseas
    ? [
        {
          label: '其他国家与地区',
          back: () => { setPlaceMenuLevel('country'); setPlaceContinent(null); },
        },
        ...(placeContinent
          ? [{ label: placeContinent, back: () => setPlaceMenuLevel('continent') }]
          : []),
      ]
    : [
        {
          label: '中国',
          back: () => { setPlaceMenuLevel('country'); setPlaceProvince(null); setPlaceCity(null); },
        },
        ...(placeProvince
          ? [
              {
                label: placeProvince.replace(/(省|市|自治区|特别行政区)$/, ''),
                back: () => { setPlaceMenuLevel('province'); setPlaceCity(null); },
              },
            ]
          : []),
        ...(placeCity
          ? [{ label: placeCity.replace(/(市|地区|自治州|盟)$/, ''), back: () => setPlaceMenuLevel('city') }]
          : []),
      ];
  const placeLevelHint: Record<PlaceMenuLevel, string> = {
    country: '先选国家范围，再逐级选择省、市、区县。',
    province: `共 ${domesticProvinces.length} 个省级行政区，含中国香港、中国澳门、中国台湾。`,
    city: placeProvince ? `${placeProvince} · 选择地级行政区。` : '选择地级行政区。',
    district: cityOption ? `${cityOption.fullName} · 选择区县，或直接选全市。` : '选择区县。',
    continent: '按大洲选择国家与地区。',
    overseas: placeContinent ? `${placeContinent} · 选择国家与地区。` : '选择国家与地区。',
  };
  const renderPlaceMenu = () => (
    <div className="space-y-1.5" aria-label="选择家乡：按国家省市区县逐级选择">
      <div className="flex flex-wrap items-center gap-1 text-[10px] text-[#8c8070]">
        {placeCrumbs.map((crumb, i) => (
          <span key={`${crumb.label}-${i}`} className="inline-flex items-center gap-1">
            {i > 0 && <span className="text-[#c3b9a8]">/</span>}
            <button
              type="button"
              onClick={crumb.back}
              className="hover:text-[#8c2d19] cursor-pointer"
            >
              {crumb.label}
            </button>
          </span>
        ))}
      </div>
      <div className="max-h-[min(46dvh,260px)] overflow-y-auto rounded-md border border-[#e3dac9] bg-white p-1.5">
        {placeMenuLevel === 'country' && (
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              className={menuBtnClass(!placeIsOverseas)}
              onClick={() => {
                setPlaceIsOverseas(false);
                setPlaceProvince(null);
                setPlaceCity(null);
                setPlaceMenuLevel('province');
              }}
            >
              中国
            </button>
            <button
              type="button"
              className={menuBtnClass(placeIsOverseas)}
              onClick={() => {
                setPlaceIsOverseas(true);
                setPlaceContinent(null);
                setPlaceMenuLevel('continent');
              }}
            >
              其他国家与地区
            </button>
          </div>
        )}
        {placeMenuLevel === 'province' && (
          <div className="grid grid-cols-3 gap-1">
            {domesticProvinces.map((p) => (
              <button
                key={p}
                type="button"
                className={menuBtnClass(placeProvince === p)}
                onClick={() => { setPlaceProvince(p); setPlaceCity(null); setPlaceMenuLevel('city'); }}
              >
                {p.replace(/(省|市|自治区|特别行政区)$/, '')}
              </button>
            ))}
          </div>
        )}
        {placeMenuLevel === 'city' && (
          <div className="grid grid-cols-3 gap-1">
            {provinceCities.map((p) => (
              <button
                key={p.id}
                type="button"
                className={menuBtnClass(placeCity === cityKeyOf(p))}
                onClick={() => { setPlaceCity(cityKeyOf(p)); setPlaceMenuLevel('district'); }}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
        {placeMenuLevel === 'district' && (
          <div className="grid grid-cols-3 gap-1">
            {cityOption && (
              <button
                type="button"
                className={menuBtnClass(hometownCity === cityOption.id)}
                onClick={() => choosePlace(cityOption.id)}
              >
                {cityOption.name}（全市）
              </button>
            )}
            {cityDistricts.map((p) => (
              <button
                key={p.id}
                type="button"
                className={menuBtnClass(hometownCity === p.id)}
                onClick={() => choosePlace(p.id)}
              >
                {p.fullName}
              </button>
            ))}
          </div>
        )}
        {placeMenuLevel === 'continent' && (
          <div className="grid grid-cols-2 gap-1">
            {overseasContinents.map((g) => (
              <button
                key={g}
                type="button"
                className={menuBtnClass(placeContinent === g)}
                onClick={() => { setPlaceContinent(g); setPlaceMenuLevel('overseas'); }}
              >
                {g}
              </button>
            ))}
          </div>
        )}
        {placeMenuLevel === 'overseas' && (
          <div className="grid grid-cols-3 gap-1">
            {overseasCountries.map((c) => (
              <button
                key={c.id}
                type="button"
                className={menuBtnClass(hometownCity === c.id)}
                onClick={() => choosePlace(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="text-[10px] leading-snug text-[#8c8070]">{placeLevelHint[placeMenuLevel]}</p>
    </div>
  );
  const hasTownFilter = Boolean(townQuery.trim());

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <div className="h-full overflow-y-auto bg-[#f7f4ee]">
      {toast && (
        <div
          role="status"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[90] px-4 py-2.5 rounded-lg bg-[#1f1b16] text-[#fcfaf6] text-xs shadow-lg flex items-center gap-2"
        >
          <Check className="w-4 h-4" />
          {toast}
        </div>
      )}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-3 lg:space-y-6 pb-28 lg:pb-16">
        <header className="relative flex items-center justify-between gap-2 pb-3 lg:block lg:space-y-1.5 lg:pb-5 border-b border-[#dfd7c8]">
          <div className="flex items-center gap-2 min-w-0 w-full">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-semibold text-[#1f1b16] font-editorial truncate">
              我的家乡在古代
            </h1>
            {/* 家乡展开按钮：靠右对齐、缩小；点选只换家乡不计打卡 */}
            <div className="relative ml-auto shrink-0">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                aria-expanded={pickerOpen}
                aria-label="展开家乡选择"
                className="min-h-[26px] px-1.5 inline-flex items-center gap-0.5 rounded border border-[#cfc4b0] bg-[#fcfaf6] text-[10px] font-medium text-[#8c2d19] cursor-pointer"
              >
                <MapPin className="w-3 h-3" />
                <span className="max-w-[5em] truncate">
                  {hometownKind === 'shuyang'
                    ? hometownName.replace(/(街道|镇|乡)$/, '')
                    : homeCity
                      ? posterPlaceLabel(homeCity)
                      : hometownCity}
                </span>
                <span className="text-[#7c7163]">{pickerOpen ? '▴' : '▾'}</span>
              </button>
              {/* 家乡弹窗：挂在按钮下方、右对齐，5 列小按钮，不挤压正文 */}
              {pickerOpen && (
                <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-[min(92vw,360px)] rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] p-2.5 shadow-xl space-y-2">
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-[#cfc4b0] bg-white">
                    {hometownKind === 'shuyang' ? (
                      <>
                        <Search className="w-3.5 h-3.5 text-[#8c8070] shrink-0" />
                        <input
                          type="text"
                          value={townQuery}
                          onChange={(e) => setTownQuery(e.target.value)}
                          aria-label="搜索家乡"
                          placeholder="输入镇街名，如「沭城」「颜集」"
                          className="w-full min-w-0 bg-transparent text-[12px] outline-none text-[#1f1b16] placeholder:text-[#9c907f]"
                        />
                      </>
                    ) : (
                      <span className="w-full min-w-0 text-[12px] text-[#574e44] truncate">
                        已选 · {homeCity ? posterPlaceLabel(homeCity) : hometownCity}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setHometownKind((v) => (v === 'shuyang' ? 'external' : 'shuyang'));
                        setTownQuery('');
                        clearLegacy();
                      }}
                      aria-label="来自其他"
                      title={hometownKind === 'shuyang' ? '切换其他国家与地区' : '返回沭阳镇街'}
                      className={`shrink-0 min-h-[24px] px-1.5 rounded border text-[10px] font-medium cursor-pointer ${
                        hometownKind === 'external'
                          ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
                          : 'border-[#cfc4b0] bg-[#f7f4ee] text-[#8c2d19]'
                      }`}
                    >
                      {hometownKind === 'shuyang' ? '来自其他' : '回沭阳'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickerOpen(false)}
                      aria-label="收起家乡选择"
                      className="narration-inline-btn w-5 h-5 shrink-0 rounded inline-flex items-center justify-center text-[#7c7163] hover:text-[#8c2d19] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {hometownKind === 'external' ? (
                    <>
                      {renderPlaceMenu()}
                      <p className="text-[10px] leading-snug text-[#8c8070]">
                        逐级独立选择，可点顶部路径回退；收录全国 {CHINA_HOMETOWN_PLACES.length} 个市与区县（宿迁下不列沭阳）与全球 {OVERSEAS_PLACES.length} 个国家与地区。区县距离按所属市中心估算并标注近似，不伪造更精确定位。
                      </p>
                    </>
                  ) : (
                    <>
                      {locTownId && locTownId !== selectedId && (
                        <button
                          type="button"
                          onClick={() => selectTownship(locTownId, { closePicker: true })}
                          className="w-full min-h-[30px] rounded border border-[#2d5e43] bg-[#eef5f0] text-[11px] font-medium text-[#20503a] cursor-pointer"
                        >
                          一键切到定位地 · {allProfiles.find((p) => p.townshipId === locTownId)?.name ?? '当前镇街'}
                        </button>
                      )}
                      {hasTownFilter ? (
                        <div className="grid grid-cols-5 gap-1">{renderTownButtons(filteredProfiles)}</div>
                      ) : (
                        <>
                          <p className="text-[10px] font-medium text-[#8c8070]">常用镇街</p>
                          <div className="grid grid-cols-5 gap-1">{renderTownButtons(commonProfiles)}</div>
                          <p className="text-[10px] font-medium text-[#8c8070] pt-0.5">其余镇街</p>
                          <div className="grid grid-cols-5 gap-1">{renderTownButtons(remainingProfiles)}</div>
                        </>
                      )}
                      {/* 1949 年后撤并乡镇：旧名可作家乡；沿革资料仍按承接镇街展示 */}
                      <details className="pt-1 border-t border-[#ebe3d5]">
                        <summary className="cursor-pointer select-none text-[10px] font-medium text-[#8c2d19]">
                          曾撤并的乡镇 · 1949 年后（{ABOLISHED_TOWNSHIPS_POST1949.length}）
                        </summary>
                        <div className="grid grid-cols-5 gap-1 mt-1">
                          {ABOLISHED_TOWNSHIPS_POST1949.map((old) => {
                            const active = legacyHometown?.name === old.name;
                            const names = old.successors
                              .map((id) => allProfiles.find((p) => p.townshipId === id)?.name ?? id)
                              .join('、');
                            return (
                              <button
                                key={`${old.name}-${old.year}`}
                                type="button"
                                title={`设为故乡：${old.name}（${old.year} 年${abolishedKindLabel(old.kind)}，${legacyRelationLabel(old)} ${old.successorLabel ?? names}）`}
                                onClick={() => {
                                  if (old.successors.length === 1) {
                                    selectTownship(old.successors[0], {
                                      keepLegacy: true,
                                      closePicker: true,
                                    });
                                    setLegacySuccessorChoice(old.successors[0]);
                                    setLegacyHometown(old);
                                  } else {
                                    // 一对多：不替用户选承接者，弹窗强选一处今地；
                                    // 选定前不写入 legacyHometown，避免中间态错位。
                                    setPickerOpen(false);
                                    setLegacySplitFor(old);
                                  }
                                }}
                                className={`min-h-[30px] px-0.5 rounded border text-[9px] font-medium text-center cursor-pointer ${
                                  active
                                    ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#732312]'
                                    : 'bg-[#fcfaf6] text-[#574e44] border-[#dfd7c8] hover:border-[#b5935b]'
                                }`}
                              >
                                {old.name}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-1 text-[10px] leading-snug text-[#8c8070]">
                      旧建制可直接设为故乡：名片显示旧名；单一承接者自动定位，一对多请选一处今地查看沿革。沿革为今地资料，非旧乡独立建制史。
                    </p>
                  </details>
                </>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className="hidden sm:block text-xs text-[#7c7163] shrink-0">全县 30 个镇街 · 逐镇定制</p>
          <p className="hidden lg:block text-sm text-[#574e44]">循历代建置，考一乡之源流。</p>
        </header>

        <div className="grid grid-cols-1 gap-3 items-start">
          {/* Left Configuration Column */}
          <div className="space-y-3">
            {/* 县域打卡图：置顶常驻；已打卡填绿，点选只换家乡不计打卡 */}
            <div ref={checkinMapRef} className="rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] p-2.5 scroll-mt-2">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-[#574e44]">县域打卡图</span>
              </div>
              <div
                className="relative w-full min-h-[190px] sm:min-h-[240px]"
                style={{ aspectRatio: COUNTY_ASPECT }}
                aria-label="沭阳县域镇街打卡地图"
              >
                <CheckInMapSvg
                  checkedIds={checkedInIds}
                  exploredIds={exploredIds}
                  selectedId={selectedId}
                  onSelect={(id) => selectTownship(id, { closePicker: true })}
                />
              </div>
              {/* 图例 + 足迹进度 + 定位按钮同一行；色块与地图填充同源、列宽固定对齐 */}
              <div className="flex items-center gap-2.5 mt-1.5">
                <span className="text-[10px] shrink-0 inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#256644]" />已打卡</span>
                <span className="text-[10px] shrink-0 inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#7fae8c]" />已考据</span>
                <span className="text-[10px] shrink-0 inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#e8e2d6]" />未打卡</span>
                <span className="text-[10px] shrink-0 font-data tabular-nums text-[#20503a] ml-auto">足迹 {checkedInIds.length}/{allProfiles.length} · 考据 {exploredIds.length}/{allProfiles.length}</span>
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={checkInState.status === 'locating'}
                  aria-label="定位打卡"
                  title="定位打卡（可选，不定位也可生成名片）"
                  className="narration-inline-btn w-6 h-6 shrink-0 rounded border border-[#b5935b] bg-[#f7efe6] text-[#8c2d19] inline-flex items-center justify-center cursor-pointer disabled:opacity-60"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                </button>
              </div>
              {checkInState.msg && (
                <p className={`mt-1 text-[10px] leading-snug ${checkInState.status === 'fail' ? 'text-[#a1402c]' : 'text-[#20503a]'}`}>
                  {checkInState.msg}
                </p>
              )}
              {allCheckedIn && (
                <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-1 rounded-md bg-[#e2efe6] border border-[#2d5e43] text-[11px] font-semibold text-[#20503a]">
                  <Award className="w-3.5 h-3.5" /> 沭阳通 · 达成
                </div>
              )}
              {/* 镇街介绍：点选家乡后展示该镇街历代沿革全部内容 */}
              <div className="mt-2 pt-2 border-t border-[#ebe3d5] space-y-1.5">
                <p className="text-[12px] font-semibold text-[#1f1b16] font-editorial">
                  {legacyActive && legacyName
                    ? `${townPosterName(legacyName)} · ${LEGACY_TOWN_SUBTITLE}`
                    : `${townPosterName(town.name)} · ${posterSubtitle}`}
                </p>
                <p className="text-[10px] leading-snug text-[#8c8070]">
                  {legacyActive && legacyHometown && legacyName
                    ? `${legacyName} · ${legacyHometown.year} 年${abolishedKindLabel(legacyHometown.kind)} · ${legacyRelationLabel(legacyHometown)}${successorLabel}；以下沿革据今${town.name}，非旧乡独立建制史`
                    : `法定建制：${town.name}`}
                </p>
                {legacyActive && legacyHometown && legacyHometown.successors.length > 1 && (
                  <div className="pt-1.5 border-t border-[#ebe3d5]">
                    <p className="text-[11px] font-semibold text-[#1f1b16] font-editorial">今分属 · 点选查看沿革</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {legacyHometown.successors.map((id) => {
                        const successor = allProfiles.find((p) => p.townshipId === id);
                        if (!successor) return null;
                        const active = id === legacySuccessorChoice;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              selectTownship(id, { keepLegacy: true });
                              setLegacySuccessorChoice(id);
                            }}
                            title={`查看 ${successor.name} 的沿革`}
                            className={`min-h-[26px] px-1.5 rounded border text-[10px] font-medium cursor-pointer ${
                              active
                                ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#732312]'
                                : 'bg-[#fcfaf6] text-[#574e44] border-[#dfd7c8] hover:border-[#b5935b]'
                            }`}
                          >
                            {successor.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <dl className="space-y-1 text-[11px] leading-snug text-[#574e44]">
                  {([
                    ['春秋战国', town.chunqiu],
                    ['秦汉隶属', town.han],
                    ['南北朝', town.nanbeichao],
                    ['明清', town.mingqing],
                    ['故土风物', town.story],
                    ['地标风物', town.landmarkNote],
                  ] as [string, string][]).map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[4.5rem_1fr] gap-1.5">
                      <dt className="font-medium text-[#8c2d19]">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="pt-1.5 mt-1.5 border-t border-[#ebe3d5]">
                  <p className="text-[11px] font-semibold text-[#1f1b16] font-editorial">旧乡新属 · 1949 年后撤并</p>
                  <dl className="mt-1 space-y-1 text-[11px] leading-snug text-[#574e44]">
                    {mergedHere.length ? (
                      mergedHere.map((old) => (
                        <div key={`${old.name}-${old.year}`} className="grid grid-cols-[4.5rem_1fr] gap-1.5">
                          <dt className="font-medium text-[#8c2d19]">{old.name}</dt>
                          <dd>{old.year} 年{abolishedKindLabel(old.kind)} · {old.note}</dd>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-[#8c8070]">本镇街未收录 1949 年后撤并的乡镇级建制。</p>
                    )}
                  </dl>
                </div>
                <p className="text-[10px] leading-snug text-[#8c8070]">
                  镇街边界依据 2021 年区划调整后的公开行政界线绘制，仅供游览参考
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 生成确认后的海报预览弹窗：确认才下载，可返回修改 */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1f1b16]/60 backdrop-blur-[2px] p-4"
          onClick={() => setPreviewUrl(null)}
          role="dialog"
          aria-modal="true"
          aria-label="名片海报预览"
        >
          <div
            className="bg-[#fcfaf6] rounded-2xl shadow-2xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#dfd7c8] shrink-0">
              <div>
                <p className="text-sm font-semibold text-[#1f1b16] font-editorial">名片海报预览</p>
                <p className="text-[11px] text-[#7c7163]">{hometownName} · 宣纸古籍风</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
                aria-label="关闭预览"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3 flex items-start justify-center">
              <img
                src={previewUrl}
                alt={`${hometownName}${copy.alt}名片海报预览`}
                className="w-full max-w-[360px] h-auto rounded-md border border-[#dfd7c8]"
              />
            </div>
            <div className="flex items-center gap-2.5 px-4 py-3 border-t border-[#dfd7c8] shrink-0">
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="min-h-[44px] px-3 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-sm font-medium text-[#574e44] transition-colors cursor-pointer"
              >
                返回修改
              </button>
              {/* 任务完成后给一条回到沙盘的捷径，避免停在名片页丢失沉浸上下文 */}
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(null);
                  onLocateTownOnMap({
                    layer: 'territory',
                    adminAreaMode: 'townships',
                    townshipId: town.townshipId,
                  });
                }}
                aria-label="回沙盘"
                title="回到沙盘查看当前镇街"
                className="min-h-[44px] px-2.5 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-xs font-medium text-[#8c2d19] transition-colors cursor-pointer whitespace-nowrap"
              >
                回沙盘
              </button>
              <button
                type="button"
                onClick={handleConfirmDownload}
                className="flex-1 min-h-[44px] px-4 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                <span>{downloaded ? '已下载' : '下载'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 双非沭阳拦截：定位与家乡都不在沭阳时给出可执行建议，不生成海报 */}
      {blockedPosterOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#1f1b16]/55 px-4">
          <div className="w-full max-w-[360px] rounded-xl border border-[#dfd7c8] bg-[#fcfaf6] p-4 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1f1b16] font-editorial">暂不能生成寻根名片</h2>
              <button
                type="button"
                onClick={() => setBlockedPosterOpen(false)}
                aria-label="关闭提示"
                className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-md text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[12px] leading-snug text-[#574e44]">
              定位与家乡都在沭阳之外，金句会缺少可追溯的沭阳一端。可以把家乡改回沭阳镇街，也可以跳过这次定位，用当前镇街作默认锚点继续生成。
            </p>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setBlockedPosterOpen(false);
                  setHometownKind('shuyang');
                  setTownQuery('');
                  clearLegacy();
                  setPickerOpen(true);
                }}
                className="w-full min-h-[42px] rounded-lg border border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6] text-xs font-medium transition-colors hover:bg-[#732312] cursor-pointer"
              >
                选沭阳镇街作家乡
              </button>
              <button
                type="button"
                onClick={() => {
                  setBlockedPosterOpen(false);
                  setLocCoord(null);
                  setLocPlace(null);
                  setLocTownId(null);
                  setPendingPreview(true);
                }}
                className="w-full min-h-[42px] rounded-lg border border-[#cfc4b0] bg-white text-[#574e44] text-xs font-medium transition-colors hover:bg-[#f3ede2] cursor-pointer"
              >
                跳过定位，用沭阳默认名片继续
              </button>
              <button
                type="button"
                onClick={() => setBlockedPosterOpen(false)}
                className="w-full min-h-[42px] rounded-lg border border-[#cfc4b0] bg-white text-[#574e44] text-xs font-medium transition-colors hover:bg-[#f3ede2] cursor-pointer"
              >
                知道了，返回修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 一对多旧名细分面板：点旧名即弹，强制选一处今地，选定前不落地旧名 */}
      {legacySplitFor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1f1b16]/60 backdrop-blur-[2px] px-4">
          <div className="w-full max-w-[400px] rounded-xl border border-[#dfd7c8] bg-[#fcfaf6] p-4 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#1f1b16] font-editorial">
                  细分今地 · {legacySplitFor.name}
                </h2>
                <p className="mt-1 text-[11px] leading-snug text-[#8c8070]">
                  {legacySplitFor.name}（{legacySplitFor.year} 年{abolishedKindLabel(legacySplitFor.kind)}）{legacyRelationLabel(legacySplitFor)} {legacySplitFor.successors.length} 处镇街。请选一处查看沿革；名片大字仍用旧名「{townPosterName(legacySplitFor.name)}」。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLegacySplitFor(null)}
                aria-label="取消细分"
                className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-md text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {legacySplitFor.successors.map((id) => {
                const successor = allProfiles.find((p) => p.townshipId === id);
                if (!successor) return null;
                const hint = successor.subtitle.split(' · ')[0];
                return (
                  <button
                    key={id}
                    type="button"
                    title={`查看 ${successor.name} 的沿革`}
                    onClick={() => {
                      selectTownship(id, { keepLegacy: true });
                      setLegacySuccessorChoice(id);
                      setLegacyHometown(legacySplitFor);
                      setLegacySplitFor(null);
                      setPickerOpen(false);
                    }}
                    className="w-full min-h-[46px] px-3 rounded-lg border border-[#dfd7c8] bg-white text-left hover:border-[#8c2d19] transition-colors cursor-pointer"
                  >
                    <span className="block text-[12px] font-medium text-[#1f1b16]">{successor.name}</span>
                    <span className="block text-[10px] text-[#8c8070] mt-0.5">{hint}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 底部锁定浮动行：左侧署名（清空压缩为内联 ✕），右侧生成按钮（图标+短文案） */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#dfd7c8] bg-[#fcfaf6]/95 backdrop-blur px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-6xl mx-auto flex items-center gap-2">
          <label htmlFor="roots-signature" className="text-[11px] font-medium text-[#574e44] whitespace-nowrap shrink-0">
            我是：
          </label>
          <div className="relative min-w-0 flex-1">
            <input
              id="roots-signature"
              type="text"
              maxLength={16}
              value={effectiveSignature}
              onChange={(e) => setSignature(e.target.value)}
              aria-label="署名，按定位与家乡自动生成"
              className="w-full min-h-[38px] pl-2 pr-8 rounded-md bg-white border border-[#cfc4b0] text-xs text-[#1f1b16] focus:outline-none focus:border-[#8c2d19]"
            />
            {effectiveSignature && (
              <button
                type="button"
                onClick={() => setSignature('')}
                title="清空署名"
                aria-label="清空署名"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded inline-flex items-center justify-center text-[#8c8070] hover:text-[#8c2d19] hover:bg-[#f3ede2] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={randomizeSignature}
            title="换一个署名"
            aria-label="随机署名"
            className="narration-inline-btn w-9 h-9 shrink-0 rounded-md border border-[#cfc4b0] bg-[#fcfaf6] text-[#8c2d19] inline-flex items-center justify-center cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSubmitPoster}
            aria-label="生成名片"
            className="shrink-0 min-h-[38px] px-3 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            生成
          </button>
        </div>
      </div>

    </div>
  );
};
