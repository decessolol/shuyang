/* 知识库 → 地图的克制型关联层。
   原则：复用已有水系/船城/驿道几何，不重绘第二个点；只在现有图层上挂最小锚点与跳转。 */
import {
  CULTURE_DEBATES_EVENTS,
  CULTURE_GEO_FEATURES,
  CultureDebateEvent,
} from './cultureKB';
import {
  getRelatedForTownship,
  getTownshipsForEntry,
  RelatedEntry,
} from './geoIndex';
import { HISTORIC_ROUTES } from './shuyangData';
import { SHUYANG_30_TOWNSHIP_SEEDS } from './shuyangTownshipsGeoJson';

export type KnowledgeAnchorLayer = 'hydrology' | 'boatcity' | 'route';

export interface KnowledgeAnchor {
  id: string;
  label: string;
  shortLabel: string;
  townshipId: string;
  coord: [number, number];
  /** 挂靠的既有图层；不新增同题材几何 */
  layer: KnowledgeAnchorLayer;
}

const townshipCenter = (townshipId: string): [number, number] => {
  const seed = SHUYANG_30_TOWNSHIP_SEEDS.find((s) => s.id === townshipId);
  return seed ? [seed.center[0], seed.center[1]] : [0, 0];
};

const officialRouteLabel: [number, number] =
  HISTORIC_ROUTES.find((r) => r.id === 'SY-Route-01')?.labelAt ?? [118.79, 34.18];

/** 6 条地理要素的最小地图锚点：五条挂既有图层，官驿直接复用既有路线标签 */
export const KNOWLEDGE_GEO_ANCHORS: KnowledgeAnchor[] = [
  {
    id: 'SY-G-01',
    label: '硕项湖与桑墟湖、青伊湖水系群',
    shortLabel: '古湖群',
    townshipId: 'geo_town_qingyihu',
    coord: townshipCenter('geo_town_qingyihu'),
    layer: 'hydrology',
  },
  {
    id: 'SY-G-02',
    label: '新沂河、老沭河与柴米河水网',
    shortLabel: '治水网',
    townshipId: 'geo_sub_zhangji',
    coord: townshipCenter('geo_sub_zhangji'),
    layer: 'hydrology',
  },
  {
    id: 'SY-G-03',
    label: '沭阳船形砖城与迎恩桥、城内十字街',
    shortLabel: '船城主轴',
    townshipId: 'geo_sub_shucheng',
    coord: townshipCenter('geo_sub_shucheng'),
    layer: 'boatcity',
  },
  {
    id: 'SY-G-04',
    label: '海淮官驿、马陵古道与东西水陆商道',
    shortLabel: '官驿商道',
    townshipId: 'geo_sub_shucheng',
    coord: officialRouteLabel,
    layer: 'route',
  },
  {
    id: 'SY-G-05',
    label: '古“潼水”脉络与潼阳、阴平北部地理走廊',
    shortLabel: '古潼水走廊',
    townshipId: 'geo_town_tongyang',
    coord: townshipCenter('geo_town_tongyang'),
    layer: 'hydrology',
  },
  {
    id: 'SY-G-06',
    label: '“五湖十八荡”湖荡洼地与明清古桥驿铺网络',
    shortLabel: '五湖十八荡',
    townshipId: 'geo_town_sangxu',
    coord: townshipCenter('geo_town_sangxu'),
    layer: 'hydrology',
  },
];

/** 地理要素 → 镇街：只用知识库 modernTownships 中可精确落到 30 镇街的部分 */
export const KNOWLEDGE_GEO_TOWNHIPS: Record<string, string[]> = Object.fromEntries(
  CULTURE_GEO_FEATURES.map((g) => {
    const ids = KNOWLEDGE_GEO_ANCHORS.filter((a) => a.id === g.id).map((a) => a.townshipId);
    const extras: Record<string, string[]> = {
      'SY-G-01': ['geo_town_sangxu'],
      'SY-G-02': ['geo_sub_shucheng'],
      'SY-G-04': ['geo_town_tongyang'],
      'SY-G-05': ['geo_town_miaotou', 'geo_town_hanshan'],
      'SY-G-06': ['geo_town_qingyihu', 'geo_sub_shucheng'],
    };
    const extra = extras[g.id] ?? [];
    return [g.id, [...new Set([...ids, ...extra])]];
  }),
);

const targetTownships = (targetId: string): string[] => {
  const geo = KNOWLEDGE_GEO_TOWNHIPS[targetId];
  if (geo) return geo;
  return getTownshipsForEntry(targetId)?.townshipIds ?? [];
};

/** 考据层：由 debate 的 edges 反查已索引镇街；县域级/外省事件不强挂坐标 */
export function getDebatesForTownship(townshipId: string): CultureDebateEvent[] {
  return CULTURE_DEBATES_EVENTS.filter((event) =>
    event.edges.some((edge) => targetTownships(edge.target).includes(townshipId)),
  );
}

export interface TownshipKnowledgeSummary {
  figures: RelatedEntry[];
  heritage: RelatedEntry[];
  eras: RelatedEntry[];
  debates: CultureDebateEvent[];
  total: number;
}

export function getTownshipKnowledgeSummary(townshipId: string): TownshipKnowledgeSummary {
  const related = getRelatedForTownship(townshipId);
  const figures = related.filter((r) => r.kind === 'figure');
  const heritage = related.filter((r) => r.kind === 'heritage');
  const eras = related.filter((r) => r.kind === 'era');
  const debates = getDebatesForTownship(townshipId);
  return {
    figures,
    heritage,
    eras,
    debates,
    total: figures.length + heritage.length + eras.length + debates.length,
  };
}
