/* 空间坐标 ↔ 历史词条 双向索引（旁路，不改动 cultureKB.ts 自动生成源）。
   设计原则：地名到镇街的映射不可靠，故用显式词典 + 置信度，允许空值与县域级，
   不把「沭阳全境」「流域」「外省籍贯」硬塞进某个 geo id。 */
import {
  CULTURE_ERAS,
  CULTURE_FIGURES,
  CULTURE_HERITAGE,
  CultureEra,
  CultureFigure,
  CultureHeritage,
} from './cultureKB';
import { SHUYANG_30_TOWNSHIP_SEEDS } from './shuyangTownshipsGeoJson';

export type GeoRole =
  | 'core'
  | 'related'
  | 'native'
  | 'official_post'
  | 'ancestral'
  | 'legendary'
  | 'county_wide'
  | 'river_basin'
  | 'historical_only'
  | 'outside'
  | 'unknown';

export type MatchKind = 'exact' | 'normalized' | 'gazetteer' | 'fuzzy' | 'none';

export interface GeoLink {
  townshipIds: string[];
  geoRole: GeoRole;
  match: MatchKind;
  confidence: number;
}

type IndexEntry = GeoLink & { id: string; label: string };

/** 显式别名词典：只收可人工核对的精确/归一化映射 */
const TOWNSHIP_ALIASES: Record<string, string> = {
  沭城: 'geo_sub_shucheng',
  沭城街道: 'geo_sub_shucheng',
  章集: 'geo_sub_zhangji',
  章集街道: 'geo_sub_zhangji',
  八庙街: 'geo_sub_zhangji',
  颜集: 'geo_town_yanji',
  颜集镇: 'geo_town_yanji',
  扎下: 'geo_town_zhaxia',
  扎下镇: 'geo_town_zhaxia',
  新河: 'geo_town_xinhe',
  新河镇: 'geo_town_xinhe',
  庙头: 'geo_town_miaotou',
  庙头镇: 'geo_town_miaotou',
  耿圩: 'geo_town_gengxu',
  耿圩镇: 'geo_town_gengxu',
  塘沟: 'geo_town_tanggou',
  塘沟镇: 'geo_town_tanggou',
  钱集: 'geo_town_qianji',
  钱集镇: 'geo_town_qianji',
  马厂: 'geo_town_machang',
  马厂镇: 'geo_town_machang',
  青伊湖: 'geo_town_qingyihu',
  青伊湖镇: 'geo_town_qingyihu',
  桑墟: 'geo_town_sangxu',
  桑墟镇: 'geo_town_sangxu',
  茆圩: 'geo_town_sangxu',
  茆圩乡: 'geo_town_sangxu',
  韩山: 'geo_town_hanshan',
  韩山镇: 'geo_town_hanshan',
  潼阳: 'geo_town_tongyang',
  潼阳镇: 'geo_town_tongyang',
  阴平镇: 'geo_town_tongyang',
  阴平: 'geo_town_tongyang',
  贤官: 'geo_town_xianguan',
  贤官镇: 'geo_town_xianguan',
  万匹: 'geo_town_xianguan',
  万匹乡: 'geo_town_xianguan',
  龙庙: 'geo_town_longmiao',
  龙庙镇: 'geo_town_longmiao',
  十字: 'geo_sub_shizi',
  十字街道: 'geo_sub_shizi',
  十字社区: 'geo_sub_shizi',
  南湖: 'geo_sub_nanhu',
  南湖街道: 'geo_sub_nanhu',
  南湖公园: 'geo_sub_nanhu',
  沭阳中学: 'geo_sub_shucheng',
};

/** 无法定点或需另立的地名，显式排除，避免误挂 */
const OUTSIDE_HINTS = ['浙江', '钱塘', '安徽', '盱眙', '下相', '东海郡'];
const COUNTY_WIDE_HINTS = ['全境', '城区', '北郊', '周边乡镇', '县域'];
const RIVER_HINTS = ['流域', '沿岸', '新沂河', '沭河', '柴米河', '古硕项湖'];

function linkFromArea(area: string, role: GeoRole): GeoLink {
  // 先解析显式镇街别名：命中即优先，避免「古称下相」这类括注把本地人物误判为外省
  const hits = new Set<string>();
  let match: MatchKind = 'none';
  for (const [alias, id] of Object.entries(TOWNSHIP_ALIASES)) {
    if (area.includes(alias)) {
      hits.add(id);
      match = area === alias ? 'exact' : 'normalized';
    }
  }
  if (hits.size) {
    return { townshipIds: [...hits], geoRole: role, match, confidence: match === 'exact' ? 1 : 0.86 };
  }
  if (OUTSIDE_HINTS.some((h) => area.includes(h))) {
    return { townshipIds: [], geoRole: 'outside', match: 'none', confidence: 1 };
  }
  if (RIVER_HINTS.some((h) => area.includes(h))) {
    return { townshipIds: [], geoRole: 'river_basin', match: 'none', confidence: 0.9 };
  }
  if (COUNTY_WIDE_HINTS.some((h) => area.includes(h))) {
    return { townshipIds: [], geoRole: 'county_wide', match: 'none', confidence: 0.9 };
  }
  return { townshipIds: [], geoRole: 'unknown', match: 'none', confidence: 0 };
}

/** 遗迹 → 镇街：coreArea 显式映射；多镇条目保留全部命中 */
export const HERITAGE_GEO_INDEX: Record<string, GeoLink> = Object.fromEntries(
  CULTURE_HERITAGE.map((h: CultureHeritage) => [h.id, linkFromArea(h.coreArea, 'core')]),
);

/** 人物 → 镇街：nativePlace 语义混杂，先按口诀分类再映射，只作弱关联 */
function figureLink(f: CultureFigure): GeoLink {
  const place = f.nativePlace;
  // 仕宦落点：虽为外省籍贯，但任期驻沭城，按「任职地」弱关联，不与籍贯混同
  if (place.includes('出任沭阳') || place.includes('任沭阳知县')) {
    return {
      townshipIds: ['geo_sub_shucheng'],
      geoRole: 'official_post',
      match: 'normalized',
      confidence: 0.78,
    };
  }
  if (place.includes('主政') || place.includes('出任') || place.includes('知县')) {
    const zone = linkFromArea(place, 'official_post');
    return zone.geoRole === 'unknown' ? { townshipIds: [], geoRole: 'official_post', match: 'none', confidence: 0.7 } : zone;
  }
  if (place.includes('原籍') && place.includes('迁居')) {
    return { townshipIds: [], geoRole: 'ancestral', match: 'gazetteer', confidence: 0.6 };
  }
  if (place.includes('相传') || place.includes('传说')) {
    return linkFromArea(place, 'legendary');
  }
  return linkFromArea(place, 'native');
}

export const FIGURE_GEO_INDEX: Record<string, GeoLink> = Object.fromEntries(
  CULTURE_FIGURES.map((f: CultureFigure) => [f.id, figureLink(f)]),
);

/** 年代 → 镇街：从 modernLocation 取值；多为县域级，不强挂 */
export const ERA_GEO_INDEX: Record<string, GeoLink> = Object.fromEntries(
  CULTURE_ERAS.map((e: CultureEra) => [e.eraId, linkFromArea(e.modernLocation, 'historical_only')]),
);

/** 反向查询：某镇街关联的全部词条（含置信度，便于 UI 决定是否展示） */
export interface RelatedEntry {
  id: string;
  label: string;
  kind: 'heritage' | 'figure' | 'era';
  link: GeoLink;
}

export function getRelatedForTownship(townshipId: string): RelatedEntry[] {
  const out: RelatedEntry[] = [];
  CULTURE_HERITAGE.forEach((h) => {
    const link = HERITAGE_GEO_INDEX[h.id];
    if (link?.townshipIds.includes(townshipId)) out.push({ id: h.id, label: h.title, kind: 'heritage', link });
  });
  CULTURE_FIGURES.forEach((f) => {
    const link = FIGURE_GEO_INDEX[f.id];
    if (link?.townshipIds.includes(townshipId)) out.push({ id: f.id, label: f.name, kind: 'figure', link });
  });
  CULTURE_ERAS.forEach((e) => {
    const link = ERA_GEO_INDEX[e.eraId];
    if (link?.townshipIds.includes(townshipId)) out.push({ id: e.eraId, label: e.name, kind: 'era', link });
  });
  return out;
}

/** 正向查询：某词条映射到哪些镇街 */
export function getTownshipsForEntry(id: string): GeoLink | undefined {
  return HERITAGE_GEO_INDEX[id] ?? FIGURE_GEO_INDEX[id] ?? ERA_GEO_INDEX[id];
}

export const ALL_TOWNSHIPS: IndexEntry[] = SHUYANG_30_TOWNSHIP_SEEDS.map((s) => ({
  id: s.id,
  label: s.name,
  townshipIds: [s.id],
  geoRole: 'core',
  match: 'exact',
  confidence: 1,
}));

/** 索引自检：镇街 id 必须存在于 30 镇街种子；角色与匹配置信度必须自洽 */
export function auditGeoIndex(): string[] {
  const problems: string[] = [];
  const valid = new Set(SHUYANG_30_TOWNSHIP_SEEDS.map((s) => s.id));
  const indexes: Array<[string, Record<string, GeoLink>]> = [
    ['heritage', HERITAGE_GEO_INDEX],
    ['figure', FIGURE_GEO_INDEX],
    ['era', ERA_GEO_INDEX],
  ];
  for (const [kind, index] of indexes) {
    for (const [id, link] of Object.entries(index)) {
      for (const tid of link.townshipIds) {
        if (!valid.has(tid)) problems.push(`${kind}:${id} 引用了未知镇街 ${tid}`);
      }
      if (link.confidence < 0 || link.confidence > 1) problems.push(`${kind}:${id} 置信度越界`);
      if (link.townshipIds.length && link.match === 'none') problems.push(`${kind}:${id} 有镇街却标 none`);
      if (!link.townshipIds.length && link.match === 'exact') problems.push(`${kind}:${id} 无镇街却标 exact`);
    }
  }
  return problems;
}
