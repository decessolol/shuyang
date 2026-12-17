/**
 * 寻根海报「正南向北 38° 端正俯瞰 · 无框 3D 宣纸浮雕舆图」渲染引擎
 *
 * 设计原则：
 * 1. 无框融入宣纸：去除矩形外框与方格底，以柔和漫射阴影使 3D 地形浮雕自然卧于宣纸之上；
 * 2. 正南向北 38° 端正俯瞰：对称近大远小透视 + 38° 纵深倾角 + 立体多步挤出侧壁；
 * 3. 本地模式极简聚焦：全县合并为整块同源浮雕（去 29 镇碎边），仅绘母亲河「古沭河」单脉（R1），当前家乡镇二次拔高浮起并立 3D 朱砂针；
 * 4. 外地模式四级尺度自适应：江苏省域 / 中国全图（含南海十段线规范附图） / 亚洲版图 / 世界大洲版图 + 3D 高空抛物飞线与地面影弧。
 */

import {
  CHINA_BOUNDARY_RINGS,
  CHINA_SOUTH_SEA_ISLANDS,
  CHINA_TEN_DASH_SEGMENTS,
  JIANGSU_BOUNDARY_RINGS,
  JIANGSU_LAKE_RINGS,
  JIANGSU_YANGTZE_PATH,
  WORLD_LAND_RINGS,
  type GeoPoint,
  type GeoRing,
} from '../data/posterGeoBoundaries';
import { SHUYANG_RIVERS } from '../data/shuyangData';
import {
  BUILTIN_TOWNSHIPS_GEOJSON,
  UNIFIED_COUNTY_OUTER_RINGS,
  type TownshipGeoJsonFeature,
} from '../data/shuyangTownshipsGeoJson';

export type RemoteMapScale = 'province' | 'country' | 'asia' | 'world';

interface Camera38Config {
  centerLng: number;
  centerLat: number;
  spanLng: number;
  spanLat: number;
  viewCenterX: number;
  viewCenterY: number;
  viewWidth: number;
  viewHeight: number;
  /** 是否按球面经度 ±180° 环绕归中（世界跨洲图开启） */
  wrapWorld?: boolean;
  /** 透视近大远小强度（默认 0.22，正南近端放大、正北远端柔和收敛） */
  perspectiveStrength?: number;
  /** 38° 俯仰纵深系数（默认 sin(38°) ≈ 0.616，按画幅略调至 0.66 保证纵向充实） */
  pitchScale?: number;
}

type Project3dFn = (lng: number, lat: number, elevation?: number) => [number, number];

function createCamera38Projector(cfg: Camera38Config): Project3dFn {
  const cosLat = Math.max(0.28, Math.cos((cfg.centerLat * Math.PI) / 180));
  const pitchScale = cfg.pitchScale ?? 0.66;
  const perspK = cfg.perspectiveStrength ?? 0.22;

  const geoW = Math.max(0.01, cfg.spanLng * cosLat);
  const geoH = Math.max(0.01, cfg.spanLat * pitchScale);
  const unitScale = Math.min(cfg.viewWidth / geoW, cfg.viewHeight / geoH);
  const halfSpanLat = Math.max(0.005, cfg.spanLat / 2);

  return (lng: number, lat: number, elevation = 0): [number, number] => {
    let dLng = lng - cfg.centerLng;
    if (cfg.wrapWorld) {
      while (dLng > 180) dLng -= 360;
      while (dLng < -180) dLng += 360;
    }
    const dLat = cfg.centerLat - lat; // 南正（更近）、北负（更远）
    const ny = Math.max(-1.4, Math.min(1.4, dLat / halfSpanLat));
    const persp = 1 / (1 - ny * perspK * 0.52);

    const x = cfg.viewCenterX + dLng * cosLat * unitScale * persp;
    const y = cfg.viewCenterY + dLat * pitchScale * unitScale * persp - elevation * persp;
    return [x, y];
  };
}

function getRingsBounds(rings: GeoRing[]) {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const ring of rings) {
    for (const [lng, lat] of ring) {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  }
  return { minLng, maxLng, minLat, maxLat };
}

function getFeatureRings(feature: TownshipGeoJsonFeature): GeoRing[] {
  const g = feature.geometry;
  return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
}

/** 将多边形环按指定海拔投影成路径（支持世界图跨日界线过滤单段巨跳） */
function traceRingsAtElevation(
  ctx: CanvasRenderingContext2D,
  rings: GeoRing[],
  project: Project3dFn,
  elevation: number,
  wrapWorld = false,
  centerLng = 0,
) {
  ctx.beginPath();
  for (const ring of rings) {
    if (ring.length < 3) continue;
    // 若在世界图中某环横跨 180° 接缝（绕中点经度跳变 > 170°），按单段拆分防止拉出横贯全图的错线
    if (wrapWorld) {
      let hasJump = false;
      let prevWrapped = 0;
      for (let i = 0; i < ring.length; i++) {
        let d = ring[i][0] - centerLng;
        while (d > 180) d -= 360;
        while (d < -180) d += 360;
        if (i > 0 && Math.abs(d - prevWrapped) > 165) {
          hasJump = true;
          break;
        }
        prevWrapped = d;
      }
      if (hasJump) continue;
    }
    ring.forEach(([lng, lat], idx) => {
      const [x, y] = project(lng, lat, elevation);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  }
}

interface Extrude3dStyle {
  baseZ: number;
  thickness: number;
  shadowOffsetY?: number;
  shadowAlpha?: number;
  sideBottomColor: string;
  sideTopColor: string;
  topGradStart: string;
  topGradEnd: string;
  topStroke: string;
  topStrokeWidth: number;
  rimHighlight?: string;
  wrapWorld?: boolean;
  centerLng?: number;
}

/** 3D 宣纸浮雕立体挤出：柔和漫射底影 + 平滑多层渐变侧壁 + 顶面宣纸光照与南缘高光 */
function drawExtruded3dSlab(
  ctx: CanvasRenderingContext2D,
  rings: GeoRing[],
  project: Project3dFn,
  boxTopY: number,
  boxBottomY: number,
  style: Extrude3dStyle,
) {
  const {
    baseZ,
    thickness,
    shadowOffsetY = 5,
    shadowAlpha = 0.13,
    sideBottomColor,
    sideTopColor,
    topGradStart,
    topGradEnd,
    topStroke,
    topStrokeWidth,
    rimHighlight,
    wrapWorld = false,
    centerLng = 0,
  } = style;

  ctx.save();

  // 1. 柔和漫射落影（两层柔化投影，使浮雕“自然卧在宣纸上”而非生硬贴片）
  if (shadowAlpha > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(74, 54, 32, ${shadowAlpha.toFixed(3)})`;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = shadowOffsetY;
    traceRingsAtElevation(ctx, rings, project, baseZ, wrapWorld, centerLng);
    ctx.fillStyle = `rgba(92, 72, 48, ${(shadowAlpha * 0.65).toFixed(3)})`;
    ctx.fill('evenodd');
    ctx.restore();
  }

  // 2. 平滑多层侧壁挤出（由底向上渐变过渡，形成真实立体厚壁）
  const steps = Math.max(4, Math.min(12, Math.round(thickness)));
  for (let i = 0; i < steps; i++) {
    const t = i / Math.max(1, steps - 1);
    const z = baseZ + t * thickness;
    traceRingsAtElevation(ctx, rings, project, z, wrapWorld, centerLng);
    ctx.fillStyle = i < steps * 0.55 ? sideBottomColor : sideTopColor;
    ctx.fill('evenodd');
  }

  // 3. 顶面渐变与雅致外轮廓
  const topZ = baseZ + thickness;
  const topGrad = ctx.createLinearGradient(0, boxTopY, 0, boxBottomY);
  topGrad.addColorStop(0, topGradStart);
  topGrad.addColorStop(1, topGradEnd);
  traceRingsAtElevation(ctx, rings, project, topZ, wrapWorld, centerLng);
  ctx.fillStyle = topGrad;
  ctx.fill('evenodd');

  if (rimHighlight) {
    ctx.save();
    ctx.strokeStyle = rimHighlight;
    ctx.lineWidth = Math.max(1, topStrokeWidth + 0.5);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = topStroke;
  ctx.lineWidth = topStrokeWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

/** 3D 垂直朱砂地标针（用于本地家乡镇中心或外地起点/终点锚点） */
function draw3dPin(
  ctx: CanvasRenderingContext2D,
  project: Project3dFn,
  lng: number,
  lat: number,
  baseZ: number,
  accent: string,
  stemHeight = 14,
  headRadius = 4.2,
  isPrimary = true,
) {
  const [bx, by] = project(lng, lat, baseZ);
  const [tx, ty] = project(lng, lat, baseZ + stemHeight);

  ctx.save();
  // 台面椭圆光晕（符合 38° 俯视椭圆比例）
  ctx.beginPath();
  ctx.ellipse(bx, by, isPrimary ? 9.5 : 7.5, isPrimary ? 5.6 : 4.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = isPrimary ? 'rgba(140, 45, 25, 0.16)' : 'rgba(140, 45, 25, 0.12)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = isPrimary ? 0.58 : 0.42;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 台面落脚点
  ctx.beginPath();
  ctx.ellipse(bx, by, 3.2, 2.0, 0, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  if (stemHeight > 0) {
    // 细金/朱砂垂直针杆
    ctx.strokeStyle = accent;
    ctx.lineWidth = isPrimary ? 1.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // 悬空朱砂珠顶 + 微高光
    ctx.beginPath();
    ctx.arc(tx, ty, headRadius, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.9)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tx - headRadius * 0.3, ty - headRadius * 0.3, headRadius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 248, 236, 0.72)';
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 1. 本地模式：正南向北 38° 端正俯瞰「无框 3D 沭阳宣纸浮雕」
 * - 无外矩形框，漫射暖影自然融入宣纸
 * - 去掉其他 29 镇街杂碎界线，全县合为整块温润同源浮雕
 * - R1 极简水脉：仅保留母亲河「古沭河」一条清雅水墨弧线
 * - 当前家乡镇二次拔高浮起并立 3D 朱砂地标针
 */
export function drawLocalShuyang3dMap(
  ctx: CanvasRenderingContext2D,
  selectedTownId: string,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  accent: string,
  checkedIds: string[] = [],
  hereId?:string,
) {
  const b = getRingsBounds(UNIFIED_COUNTY_OUTER_RINGS);
  const centerLng = (b.minLng + b.maxLng) / 2;
  const centerLat = (b.minLat + b.maxLat) / 2;
  const spanLng = (b.maxLng - b.minLng) * 1.08;
  const spanLat = (b.maxLat - b.minLat) * 1.12;

  const project = createCamera38Projector({
    centerLng,
    centerLat,
    spanLng,
    spanLat,
    viewCenterX: boxX + boxW / 2,
    viewCenterY: boxY + boxH * 0.53,
    viewWidth: boxW * 0.9,
    viewHeight: boxH * 0.84,
    perspectiveStrength: 0.24,
    pitchScale: 0.65,
  });

  ctx.save();

  // 极轻的中心气晕托底（无矩形边，纯水墨宣纸呼吸感）
  const aura = ctx.createRadialGradient(
    boxX + boxW / 2,
    boxY + boxH * 0.54,
    24,
    boxX + boxW / 2,
    boxY + boxH * 0.54,
    boxW * 0.48,
  );
  aura.addColorStop(0, 'rgba(155, 126, 82, 0.085)');
  aura.addColorStop(0.65, 'rgba(155, 126, 82, 0.025)');
  aura.addColorStop(1, 'rgba(155, 126, 82, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(boxX, boxY, boxW, boxH);

  // 整块沭阳县域同源 3D 薄玉浮雕（绝无 29 个其他镇的碎界线）
  const countyThickness = 7.5;
  drawExtruded3dSlab(ctx, UNIFIED_COUNTY_OUTER_RINGS, project, boxY, boxY + boxH, {
    baseZ: 0,
    thickness: countyThickness,
    shadowOffsetY: 5,
    shadowAlpha: 0.14,
    sideBottomColor: '#9e845d',
    sideTopColor: '#bea57c',
    topGradStart: '#fdf9f0',
    topGradEnd: '#f1e4cb',
    topStroke: 'rgba(138, 110, 68, 0.58)',
    topStrokeWidth: 1.1,
    rimHighlight: 'rgba(255, 252, 245, 0.72)',
  });

  // 已打卡镇街：仅在顶面用柔和青绿水彩晕染，不画硬边线
  const checkedSet = new Set(checkedIds);
  if (checkedSet.size > 0) {
    ctx.save();
    traceRingsAtElevation(ctx, UNIFIED_COUNTY_OUTER_RINGS, project, countyThickness);
    ctx.clip('evenodd');
    BUILTIN_TOWNSHIPS_GEOJSON.features.forEach((f) => {
      if (f.properties.id === selectedTownId || !checkedSet.has(f.properties.id)) return;
      traceRingsAtElevation(ctx, getFeatureRings(f), project, countyThickness);
      ctx.fillStyle = 'rgba(45, 94, 67, 0.18)';
      ctx.fill();
    });
    ctx.restore();
  }

  // R1 极简母亲河：仅绘「古沭河（老沭河）」单条水脉，青黛工笔水墨 + 两端渐隐
  for(const motherRiver of SHUYANG_RIVERS.filter(r=>r.epoch==='modern_1950' && r.endYear>=2026 && r.width>=4)){
    ctx.save();
    traceRingsAtElevation(ctx, UNIFIED_COUNTY_OUTER_RINGS, project, countyThickness);
    ctx.clip('evenodd');

    const pts = motherRiver.path.map(([lng, lat]) => project(lng, lat, countyThickness + 0.3));
    const first = pts[0];
    const last = pts[pts.length - 1];

    // 淡青水晕底衬
    const riverHaloGrad = ctx.createLinearGradient(first[0], first[1], last[0], last[1]);
    riverHaloGrad.addColorStop(0, 'rgba(58, 108, 128, 0.04)');
    riverHaloGrad.addColorStop(0.2, 'rgba(58, 108, 128, 0.15)');
    riverHaloGrad.addColorStop(0.8, 'rgba(58, 108, 128, 0.15)');
    riverHaloGrad.addColorStop(1, 'rgba(58, 108, 128, 0.04)');
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.strokeStyle = riverHaloGrad;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 青黛主水丝
    const riverCoreGrad = ctx.createLinearGradient(first[0], first[1], last[0], last[1]);
    riverCoreGrad.addColorStop(0, 'rgba(48, 98, 120, 0.14)');
    riverCoreGrad.addColorStop(0.18, 'rgba(48, 98, 120, 0.56)');
    riverCoreGrad.addColorStop(0.82, 'rgba(48, 98, 120, 0.54)');
    riverCoreGrad.addColorStop(1, 'rgba(48, 98, 120, 0.14)');
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.strokeStyle = riverCoreGrad;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.restore();
  }

  // 当前家乡镇：在县域台面之上二次拔高浮起 7px + 3D 朱砂地标针（仅主镇域厚壁拔高，极微飞地碎片不竖细柱）
  const selFeature = BUILTIN_TOWNSHIPS_GEOJSON.features.find(
    (f) => f.properties.id === selectedTownId,
  );
  if (selFeature) {
    const rawRings = getFeatureRings(selFeature);
    const ringArea = (ring: GeoRing) => {
      let a = 0;
      for (let i = 0; i < ring.length; i++) {
        const [x1, y1] = ring[i];
        const [x2, y2] = ring[(i + 1) % ring.length];
        a += x1 * y2 - x2 * y1;
      }
      return Math.abs(a / 2);
    };
    const maxArea = Math.max(...rawRings.map(ringArea), 0);
    const mainRings = rawRings.filter((r) => ringArea(r) >= maxArea * 0.04);
    const selRings = mainRings.length > 0 ? mainRings : rawRings;

    const townLift = 4.5;
    drawExtruded3dSlab(ctx, selRings, project, boxY, boxY + boxH, {
      baseZ: countyThickness,
      thickness: townLift,
      shadowOffsetY: 3,
      shadowAlpha: 0.2,
      sideBottomColor: '#6f1d10',
      sideTopColor: '#9b2e1c',
      topGradStart: '#d8765d',
      topGradEnd: '#b3432b',
      topStroke: accent,
      topStrokeWidth: 1.4,
      rimHighlight: 'rgba(255, 232, 220, 0.65)',
    });

    const [tLng, tLat] = selFeature.properties.center;
    draw3dPin(ctx, project, tLng, tLat, countyThickness + townLift, accent, 12, 3.9, true);
  }

  const here=hereId && BUILTIN_TOWNSHIPS_GEOJSON.features.find(f=>f.properties.id===hereId);
  if(here)draw3dPin(ctx,project,here.properties.center[0],here.properties.center[1],countyThickness+5,'#11665c',11,4,true);
  // 无框古典四方位极淡气韵字（自然散落在四极，无方框）
  ctx.fillStyle = 'rgba(118, 94, 60, 0.48)';
  ctx.font = '500 10.5px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('北', boxX + boxW / 2, boxY + 12);
  ctx.fillText('南', boxX + boxW / 2, boxY + boxH - 8);
  ctx.fillText('西', boxX + 12, boxY + boxH * 0.52);
  ctx.save();ctx.font='10px sans-serif';ctx.textAlign='left';ctx.fillText('© OpenStreetMap 贡献者 · ODbL',boxX+3,boxY+boxH-3);
  ctx.restore();
  ctx.fillText('東', boxX + boxW - 12, boxY + boxH * 0.52);

  ctx.restore();
}

/** 根据出发地信息自动判定外地 3D 版图尺度：江苏省 / 中国全图 / 亚洲 / 世界大洲 */
export function resolveRemoteMapScale(params: {
  fromCoord: GeoPoint;
  fromProvince?: string;
  fromRegion?: string;
  isOverseas?: boolean;
  distanceKm?: number | null;
}): RemoteMapScale {
  const { fromCoord, fromProvince, fromRegion, isOverseas, distanceKm } = params;
  const [lng, lat] = fromCoord;

  // 1. 明确境外：区分亚洲 vs 跨洲
  if (isOverseas) {
    if (fromRegion === '亚洲') return 'asia';
    if (!fromRegion && lng >= 26 && lng <= 152 && lat >= -12 && lat <= 56) return 'asia';
    return 'world';
  }

  // 2. 明确省份：江苏省内 -> 省级；国内其他省/直辖市/港澳台 -> 国家级
  if (fromProvince) {
    if (fromProvince.includes('江苏')) return 'province';
    return 'country';
  }

  // 3. 仅有 GPS 坐标（如游子县外 GPS 离线反查仅得城市或省名/境外）：按地理边界精判
  const inJiangsuRough =
    lng >= 116.3 && lng <= 122.0 && lat >= 30.7 && lat <= 35.2 && (distanceKm ?? 0) <= 390;
  // 排除安徽/山东/上海/浙江近邻误落江苏矩形的常见情况：粗略按经纬度区分
  if (inJiangsuRough) {
    const isShanghaiOrZhejiang = lng > 120.85 && lat < 31.55;
    const isShandong = lat > 34.65 && lng < 119.1;
    const isAnhui = lng < 118.4 && lat < 33.4;
    if (!isShanghaiOrZhejiang && !isShandong && !isAnhui) return 'province';
  }

  const inChinaRough = lng >= 73.5 && lng <= 135.2 && lat >= 18.0 && lat <= 53.6;
  if (inChinaRough) return 'country';

  const inAsiaRough = lng >= 26 && lng <= 152 && lat >= -12 && lat <= 56;
  if (inAsiaRough) return 'asia';

  return 'world';
}

export function remoteScaleCaption(scale: RemoteMapScale): string {
  switch (scale) {
    case 'province':
      return '江苏省域舆图';
    case 'country':
      return '神州疆域舆图';
    case 'asia':
      return '亚细亚舆图';
    case 'world':
      return '寰宇大洲舆图';
  }
}

/** 球面大圆插值（供跨洲/世界尺度绘制真实万里航线） */
function sampleGeoArc(from: GeoPoint, to: GeoPoint, steps: number, useGreatCircle: boolean): GeoPoint[] {
  if (!useGreatCircle) {
    const out: GeoPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      out.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
    }
    return out;
  }
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const [lon1, lat1] = [toRad(from[0]), toRad(from[1])];
  const [lon2, lat2] = [toRad(to[0]), toRad(to[1])];
  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);
  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);
  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const out: GeoPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (sinOmega < 1e-4) {
      out.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
      continue;
    }
    const a = Math.sin((1 - t) * omega) / sinOmega;
    const b = Math.sin(t * omega) / sinOmega;
    const x = a * x1 + b * x2;
    const y = a * y1 + b * y2;
    const z = a * z1 + b * z2;
    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lon = toDeg(Math.atan2(y, x));
    out.push([lon, lat]);
  }
  return out;
}

/** 规范绘制中国全图右下角「南海诸岛与十段线」古籍微图框（底部留足标题区不压十段线） */
function drawSouthChinaSeaInset(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.fillStyle = 'rgba(250, 243, 228, 0.86)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(154, 126, 82, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.strokeRect(x, y, w, h);

  const mapH = h - 14;
  const minLng = 106.8;
  const maxLng = 123.6;
  const minLat = 2.4;
  const maxLat = 25.0;
  const proj = ([lng, lat]: GeoPoint): [number, number] => [
    x + ((lng - minLng) / (maxLng - minLng)) * w,
    y + 2 + ((maxLat - lat) / (maxLat - minLat)) * (mapH - 4),
  ];

  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 1, w - 2, mapH - 1);
  ctx.clip();
  ctx.fillStyle = '#e5d4b4';
  ctx.strokeStyle = 'rgba(138, 110, 68, 0.65)';
  ctx.lineWidth = 0.6;
  for (const ring of CHINA_BOUNDARY_RINGS) {
    ctx.beginPath();
    ring.forEach((p, idx) => {
      const [px, py] = proj(p);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 十段线（清晰朱赭短段）
  ctx.strokeStyle = 'rgba(140, 45, 25, 0.75)';
  ctx.lineWidth = 1.05;
  ctx.lineCap = 'round';
  for (const [p1, p2] of CHINA_TEN_DASH_SEGMENTS) {
    const [x1, y1] = proj(p1);
    const [x2, y2] = proj(p2);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // 南海诸岛微点
  ctx.fillStyle = 'rgba(138, 110, 68, 0.72)';
  for (const pt of CHINA_SOUTH_SEA_ISLANDS) {
    const [px, py] = proj(pt);
    ctx.beginPath();
    ctx.arc(px, py, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(116, 92, 58, 0.82)';
  ctx.font = '500 8.5px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('南海诸岛', x + w / 2, y + h - 4);
  ctx.restore();
}

/** 地图裁切四缘宣纸柔和羽化（消除亚洲/大洲版图边沿的直尺硬切感） */
function featherMapEdges(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  feather = 22,
) {
  ctx.save();
  const paperRgb = '246, 236, 217';
  const topG = ctx.createLinearGradient(0, y, 0, y + feather);
  topG.addColorStop(0, `rgba(${paperRgb}, 0.96)`);
  topG.addColorStop(1, `rgba(${paperRgb}, 0)`);
  ctx.fillStyle = topG;
  ctx.fillRect(x, y, w, feather);

  const botG = ctx.createLinearGradient(0, y + h - feather, 0, y + h);
  botG.addColorStop(0, `rgba(${paperRgb}, 0)`);
  botG.addColorStop(1, `rgba(${paperRgb}, 0.96)`);
  ctx.fillStyle = botG;
  ctx.fillRect(x, y + h - feather, w, feather);

  const leftG = ctx.createLinearGradient(x, 0, x + feather, 0);
  leftG.addColorStop(0, `rgba(${paperRgb}, 0.96)`);
  leftG.addColorStop(1, `rgba(${paperRgb}, 0)`);
  ctx.fillStyle = leftG;
  ctx.fillRect(x, y, feather, h);

  const rightG = ctx.createLinearGradient(x + w - feather, 0, x + w, 0);
  rightG.addColorStop(0, `rgba(${paperRgb}, 0)`);
  rightG.addColorStop(1, `rgba(${paperRgb}, 0.96)`);
  ctx.fillStyle = rightG;
  ctx.fillRect(x + w - feather, y, feather, h);
  ctx.restore();
}

export interface Remote3dMapOptions {
  fromCoord: GeoPoint;
  toCoord: GeoPoint;
  fromLabel: string;
  toLabel: string;
  distanceText: string;
  scale: RemoteMapScale;
  accent: string;
  textColor: string;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
}

export interface Remote3dMapResult {
  /** 高空距离牌文字左起 x 与基线 y（方便调用方按同一字体绘制或做统一样式控制） */
  dtx: number;
  distanceY: number;
}

/**
 * 2. 外地模式（游子 / 访客）：四级地理尺度自适应「无框 38° 俯瞰 3D 版图 + 高空抛物飞线」
 */
export function drawRemoteScale3dMap(
  ctx: CanvasRenderingContext2D,
  opts: Remote3dMapOptions,
): Remote3dMapResult {
  const {
    fromCoord,
    toCoord,
    fromLabel,
    toLabel,
    distanceText,
    scale,
    accent,
    textColor,
    boxX,
    boxY,
    boxW,
    boxH,
  } = opts;

  ctx.save();

  // 无硬框：柔和宣纸中心气晕，让 3D 省/国/洲版图自然融入页面
  const aura = ctx.createRadialGradient(
    boxX + boxW / 2,
    boxY + boxH * 0.54,
    24,
    boxX + boxW / 2,
    boxY + boxH * 0.54,
    boxW * 0.5,
  );
  aura.addColorStop(0, 'rgba(155, 126, 82, 0.08)');
  aura.addColorStop(0.68, 'rgba(155, 126, 82, 0.022)');
  aura.addColorStop(1, 'rgba(155, 126, 82, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(boxX, boxY, boxW, boxH);

  let project: Project3dFn;
  let baseThickness = 10;
  let wrapWorld = false;
  let centerLng = 118.78;

  if (scale === 'province') {
    // 江苏省域 3D 俯瞰：完整呈现江苏轮廓 + 太湖/洪泽湖/长江 + 苏北拔高浮起的沭阳县轮廓
    const b = getRingsBounds(JIANGSU_BOUNDARY_RINGS);
    centerLng = (b.minLng + b.maxLng) / 2;
    const centerLat = (b.minLat + b.maxLat) / 2;
    project = createCamera38Projector({
      centerLng,
      centerLat,
      spanLng: (b.maxLng - b.minLng) * 1.18,
      spanLat: (b.maxLat - b.minLat) * 1.16,
      viewCenterX: boxX + boxW * 0.5,
      viewCenterY: boxY + boxH * 0.55,
      viewWidth: boxW * 0.86,
      viewHeight: boxH * 0.84,
      perspectiveStrength: 0.22,
      pitchScale: 0.68,
    });
    baseThickness = 6.5;

    drawExtruded3dSlab(ctx, JIANGSU_BOUNDARY_RINGS, project, boxY, boxY + boxH, {
      baseZ: 0,
      thickness: baseThickness,
      shadowOffsetY: 4.5,
      shadowAlpha: 0.14,
      sideBottomColor: '#9e845d',
      sideTopColor: '#bfa67d',
      topGradStart: '#fdf9f0',
      topGradEnd: '#f1e4cc',
      topStroke: 'rgba(138, 110, 68, 0.6)',
      topStrokeWidth: 1.1,
      rimHighlight: 'rgba(255, 252, 245, 0.72)',
    });

    // 淡染洪泽湖、太湖与长江江苏段
    ctx.save();
    traceRingsAtElevation(ctx, JIANGSU_BOUNDARY_RINGS, project, baseThickness);
    ctx.clip('evenodd');
    traceRingsAtElevation(ctx, JIANGSU_LAKE_RINGS, project, baseThickness + 0.2);
    ctx.fillStyle = 'rgba(62, 112, 132, 0.20)';
    ctx.fill();
    ctx.beginPath();
    JIANGSU_YANGTZE_PATH.forEach(([lng, lat], idx) => {
      const [px, py] = project(lng, lat, baseThickness + 0.2);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = 'rgba(58, 108, 128, 0.36)';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // 苏北拔高浮起沭阳县完整 3D 轮廓
    drawExtruded3dSlab(ctx, UNIFIED_COUNTY_OUTER_RINGS, project, boxY, boxY + boxH, {
      baseZ: baseThickness,
      thickness: 3.5,
      shadowOffsetY: 2.5,
      shadowAlpha: 0.16,
      sideBottomColor: '#762112',
      sideTopColor: '#9e311d',
      topGradStart: '#da7b62',
      topGradEnd: '#b4442b',
      topStroke: accent,
      topStrokeWidth: 1.15,
    });
  } else if (scale === 'country') {
    // 中国标准全图 3D 俯瞰 + 江苏省微亮托底 + 右下角规范南海诸岛十段线微图框
    const b = getRingsBounds(CHINA_BOUNDARY_RINGS);
    centerLng = (b.minLng + b.maxLng) / 2 + 1.2;
    const centerLat = (b.minLat + b.maxLat) / 2;
    project = createCamera38Projector({
      centerLng,
      centerLat,
      spanLng: (b.maxLng - b.minLng) * 1.12,
      spanLat: (b.maxLat - b.minLat) * 1.16,
      viewCenterX: boxX + boxW * 0.48,
      viewCenterY: boxY + boxH * 0.56,
      viewWidth: boxW * 0.9,
      viewHeight: boxH * 0.84,
      perspectiveStrength: 0.2,
      pitchScale: 0.68,
    });
    baseThickness = 5.5;

    drawExtruded3dSlab(ctx, CHINA_BOUNDARY_RINGS, project, boxY, boxY + boxH, {
      baseZ: 0,
      thickness: baseThickness,
      shadowOffsetY: 4,
      shadowAlpha: 0.13,
      sideBottomColor: '#9f855f',
      sideTopColor: '#c0a77f',
      topGradStart: '#fdf9f0',
      topGradEnd: '#f1e4cb',
      topStroke: 'rgba(138, 110, 68, 0.58)',
      topStrokeWidth: 1.0,
      rimHighlight: 'rgba(255, 252, 245, 0.68)',
    });

    // 江苏省在全中国版图上柔和亮起，凸显故土所系
    drawExtruded3dSlab(ctx, JIANGSU_BOUNDARY_RINGS, project, boxY, boxY + boxH, {
      baseZ: baseThickness,
      thickness: 2.2,
      shadowOffsetY: 1.5,
      shadowAlpha: 0.13,
      sideBottomColor: '#8d3622',
      sideTopColor: '#ae4731',
      topGradStart: '#e49d85',
      topGradEnd: '#c86a4f',
      topStroke: accent,
      topStrokeWidth: 0.9,
    });

    // 规范南海诸岛十段线小附图（右下角，加高留出标题底栏）
    drawSouthChinaSeaInset(ctx, boxX + boxW - 58, boxY + boxH - 74, 52, 70);
  } else if (scale === 'asia') {
    // 亚洲版图 3D 俯瞰：聚焦东亚/东南亚/南亚与西伯利亚南缘，突出中国轮廓，四缘宣纸羽化无硬切边
    const asiaRings = WORLD_LAND_RINGS.filter((ring) => {
      const rb = getRingsBounds([ring]);
      return rb.maxLng >= 22 && rb.minLng <= 156 && rb.maxLat >= -14 && rb.minLat <= 64;
    });
    const midLng = Math.max(84, Math.min(124, (fromCoord[0] + toCoord[0]) / 2));
    const midLat = Math.max(18, Math.min(36, (fromCoord[1] + toCoord[1]) / 2));
    const spanLng = Math.max(70, Math.abs(fromCoord[0] - toCoord[0]) * 1.9 + 26);
    const spanLat = Math.max(48, Math.abs(fromCoord[1] - toCoord[1]) * 2.1 + 20);
    centerLng = midLng;

    project = createCamera38Projector({
      centerLng,
      centerLat: midLat,
      spanLng,
      spanLat,
      viewCenterX: boxX + boxW * 0.5,
      viewCenterY: boxY + boxH * 0.56,
      viewWidth: boxW * 0.9,
      viewHeight: boxH * 0.84,
      perspectiveStrength: 0.18,
      pitchScale: 0.68,
    });
    baseThickness = 4.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.clip();

    drawExtruded3dSlab(ctx, asiaRings, project, boxY, boxY + boxH, {
      baseZ: 0,
      thickness: baseThickness,
      shadowOffsetY: 3.5,
      shadowAlpha: 0.11,
      sideBottomColor: '#aa9370',
      sideTopColor: '#c9b594',
      topGradStart: '#faf3e4',
      topGradEnd: '#eee0c5',
      topStroke: 'rgba(142, 118, 82, 0.45)',
      topStrokeWidth: 0.85,
    });

    // 中国标准版图微微拔高突出
    drawExtruded3dSlab(ctx, CHINA_BOUNDARY_RINGS, project, boxY, boxY + boxH, {
      baseZ: baseThickness,
      thickness: 2.0,
      shadowOffsetY: 1.5,
      shadowAlpha: 0.13,
      sideBottomColor: '#8d653e',
      sideTopColor: '#b48a5b',
      topGradStart: '#f6dfbf',
      topGradEnd: '#e6c192',
      topStroke: 'rgba(140, 45, 25, 0.58)',
      topStrokeWidth: 0.95,
    });
    featherMapEdges(ctx, boxX, boxY, boxW, boxH, 24);
    ctx.restore();
  } else {
    // 跨洲/世界大洲 3D 俯瞰：
    // - 美洲出发（lng < -30）采用太平洋中心 centerLng=150°E（反面 30°W 穿大西洋纯海面，五大洲 100% 完整零劈裂！）
    // - 欧/非/大洋洲出发采用欧亚中心 centerLng=15°E（反面 165°W 穿太平洋纯海面，五大洲 100% 完整零劈裂！）
    wrapWorld = true;
    const isAmericas = fromCoord[0] < -30;
    centerLng = isAmericas ? 150 : 15;

    const spanLng = isAmericas ? 315 : 300;
    const centerLat = isAmericas ? 18 : 16;

    project = createCamera38Projector({
      centerLng,
      centerLat,
      spanLng,
      spanLat: 130,
      viewCenterX: boxX + boxW * 0.5,
      viewCenterY: boxY + boxH * 0.58,
      viewWidth: boxW * 0.94,
      viewHeight: boxH * 0.82,
      wrapWorld: true,
      perspectiveStrength: 0.14,
      pitchScale: 0.74,
    });
    baseThickness = 3.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.clip();

    drawExtruded3dSlab(ctx, WORLD_LAND_RINGS, project, boxY, boxY + boxH, {
      baseZ: 0,
      thickness: baseThickness,
      shadowOffsetY: 3,
      shadowAlpha: 0.1,
      sideBottomColor: '#ae9775',
      sideTopColor: '#cbb898',
      topGradStart: '#faf3e4',
      topGradEnd: '#ede0c6',
      topStroke: 'rgba(142, 118, 82, 0.42)',
      topStrokeWidth: 0.8,
      wrapWorld: true,
      centerLng,
    });

    // 中国轮廓淡暖金微突出
    drawExtruded3dSlab(ctx, CHINA_BOUNDARY_RINGS, project, boxY, boxY + boxH, {
      baseZ: baseThickness,
      thickness: 1.8,
      shadowOffsetY: 1.5,
      shadowAlpha: 0.12,
      sideBottomColor: '#8d653e',
      sideTopColor: '#b48a5b',
      topGradStart: '#f4d9b5',
      topGradEnd: '#e2ba89',
      topStroke: 'rgba(140, 45, 25, 0.55)',
      topStrokeWidth: 0.85,
      wrapWorld: true,
      centerLng,
    });
    featherMapEdges(ctx, boxX, boxY, boxW, boxH, 16);
    ctx.restore();
  }

  // ===== 3. 3D 高空抛物飞线 + 台面地面影弧 =====
  const surfaceZ =
    scale === 'province'
      ? baseThickness + 3.5
      : scale === 'country'
        ? baseThickness + 2.2
        : scale === 'asia'
          ? baseThickness + 2.0
          : baseThickness + 1.8;

  const [fromScreenX, fromScreenY] = project(fromCoord[0], fromCoord[1], baseThickness);
  const [toScreenX, toScreenY] = project(toCoord[0], toCoord[1], surfaceZ);
  const screenSpan = Math.hypot(toScreenX - fromScreenX, toScreenY - fromScreenY);

  let groundPts: [number, number][];
  let flyPts: [number, number][];

  if (scale === 'world') {
    // 跨洲世界图：使用投影空间单一圆润高拱二次贝塞尔弧线，避免北极高纬大圆投影形成平顶硬拐角
    const steps = 48;
    const midX = (fromScreenX + toScreenX) / 2;
    const midY = (fromScreenY + toScreenY) / 2;
    const groundCtrlX = midX;
    const groundCtrlY = midY - Math.max(14, Math.min(34, screenSpan * 0.11));
    const flyCtrlX = midX;
    const flyCtrlY = Math.max(boxY + 12, midY - Math.max(58, Math.min(108, screenSpan * 0.36)));

    groundPts = [];
    flyPts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      groundPts.push([
        omt * omt * fromScreenX + 2 * omt * t * groundCtrlX + t * t * toScreenX,
        omt * omt * fromScreenY + 2 * omt * t * groundCtrlY + t * t * toScreenY,
      ]);
      flyPts.push([
        omt * omt * fromScreenX + 2 * omt * t * flyCtrlX + t * t * toScreenX,
        omt * omt * fromScreenY + 2 * omt * t * flyCtrlY + t * t * toScreenY,
      ]);
    }
  } else {
    const arcSamples = sampleGeoArc(fromCoord, toCoord, 48, false);
    const arcPeak = Math.max(30, Math.min(68, screenSpan * 0.24));
    groundPts = arcSamples.map(([lng, lat]) => project(lng, lat, baseThickness + 0.4));
    flyPts = arcSamples.map(([lng, lat], idx) => {
      const t = idx / (arcSamples.length - 1);
      const groundZ = baseThickness + (surfaceZ - baseThickness) * t;
      const z = groundZ + arcPeak * 4 * t * (1 - t);
      return project(lng, lat, z);
    });
  }

  // 地面投影影弧（极淡暖灰，贴在 3D 地形表面）
  ctx.save();
  ctx.beginPath();
  groundPts.forEach(([gx, gy], idx) => (idx === 0 ? ctx.moveTo(gx, gy) : ctx.lineTo(gx, gy)));
  ctx.strokeStyle = 'rgba(92, 68, 44, 0.15)';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 飞线柔和光晕
  ctx.beginPath();
  flyPts.forEach(([fx, fy], idx) => (idx === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
  ctx.strokeStyle = 'rgba(140, 45, 25, 0.14)';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 飞线主朱砂虚实线
  ctx.beginPath();
  flyPts.forEach(([fx, fy], idx) => (idx === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ===== 4. 起点与终点 3D 地标针 =====
  draw3dPin(ctx, project, fromCoord[0], fromCoord[1], baseThickness, '#6d4c2f', 8, 3.3, false);
  draw3dPin(ctx, project, toCoord[0], toCoord[1], surfaceZ, accent, 12, 3.9, true);

  // ===== 5. 智能防重叠标注（出发地 / 沭阳家乡 / 高空距离牌）=====
  const midPt = flyPts[Math.floor(flyPts.length / 2)];
  const [fTopX, fTopY] = project(fromCoord[0], fromCoord[1], baseThickness + 9);
  const [tTopX, tTopY] = project(toCoord[0], toCoord[1], surfaceZ + 14);

  // 高空距离牌底衬（无硬方框，柔和宣纸云底 + 细金底线；沿飞线弧顶向外侧留足安全间距，绝不压城市名或红镇）
  const closePoints = screenSpan < 140;
  ctx.save();
  ctx.font = '600 15.5px "Noto Sans SC", sans-serif';
  const dtw = ctx.measureText(distanceText).width;
  const distOffsetX = closePoints ? (fTopX <= tTopX ? 28 : -28) : (scale === 'province' ? 24 : 0);
  const distCenterX = Math.max(
    boxX + 16 + dtw / 2,
    Math.min(boxX + boxW - 16 - dtw / 2, midPt[0] + distOffsetX),
  );
  const distY = Math.max(boxY + 24, midPt[1] - (closePoints ? 22 : 16));
  const dtx = distCenterX - dtw / 2;
  ctx.fillStyle = 'rgba(252, 246, 234, 0.90)';
  if(distanceText){
  ctx.fillRect(dtx - 8, distY - 15, dtw + 16, 22);
  ctx.strokeStyle = 'rgba(181, 147, 91, 0.58)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(dtx - 6, distY + 7);
  ctx.lineTo(dtx + dtw + 6, distY + 7);
  ctx.stroke();
  }
  ctx.restore();

  // 智能方向避让绘制地名（兼顾近距纵排如北京↔沭阳与斜排如苏州↔沭阳，绝不与距离牌重叠）
  const fromLeftOfTo = fTopX <= tTopX;
  const closeHoriz = Math.abs(fTopX - tTopX) < 120;

  const drawLabelTag = (
    label: string,
    ax: number,
    ay: number,
    align: CanvasTextAlign,
    color: string,
    font: string,
  ) => {
    ctx.save();
    ctx.font = font;
    const tw = ctx.measureText(label).width;
    let lx = ax;
    if (align === 'right') lx = Math.max(boxX + tw + 8, Math.min(boxX + boxW - 8, ax));
    else if (align === 'left') lx = Math.max(boxX + 8, Math.min(boxX + boxW - tw - 8, ax));
    else lx = Math.max(boxX + tw / 2 + 8, Math.min(boxX + boxW - tw / 2 - 8, ax));
    const ly = Math.max(boxY + 20, Math.min(boxY + boxH - 12, ay));

    // 极轻宣纸描边光环确保任何海岸线/地形上字迹锐利可读
    ctx.textAlign = align;
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(250, 243, 228, 0.92)';
    ctx.lineJoin = 'round';
    ctx.strokeText(label, lx, ly);
    ctx.fillStyle = color;
    ctx.fillText(label, lx, ly);
    ctx.restore();
  };

  // 出发城市标注：若近距且靠北（如北京），置于针左侧避开上方弧顶距离牌
  const fromAlign: CanvasTextAlign = closeHoriz ? (fromLeftOfTo ? 'right' : 'left') : 'center';
  const fromLblX = fromAlign === 'right' ? fTopX - 12 : fromAlign === 'left' ? fTopX + 12 : fTopX;
  const fromLblY = closeHoriz ? (fTopY < tTopY ? fTopY + 5 : fTopY + 14) : (fTopY > tTopY ? fTopY + 20 : fTopY - 10);
  drawLabelTag(fromLabel, fromLblX, fromLblY, fromAlign, '#5a3d24', '600 22px "Noto Sans SC", sans-serif');

  // 沭阳家乡标注
  const toAlign: CanvasTextAlign = closeHoriz ? (fromLeftOfTo ? 'left' : 'right') : 'center';
  const toLblX = toAlign === 'left' ? tTopX + 12 : toAlign === 'right' ? tTopX - 12 : tTopX;
  const toLblY = closeHoriz ? (tTopY > fTopY ? tTopY + 16 : tTopY - 8) : (tTopY <= fTopY ? tTopY - 12 : tTopY + 22);
  drawLabelTag(toLabel, toLblX, toLblY, toAlign, textColor, '600 22px "Noto Serif SC", serif');

  ctx.restore();
  return { dtx, distanceY: distY + 1 };
}
