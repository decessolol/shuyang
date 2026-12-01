/* 由 public/data/shuyang_history_culture_kb.json（v2.1.0）生成 src/data/cultureKB.ts。
   保留既有地图映射字段（superior/capitalSiteId/color/summary/activeSites/migrationPath）与扁平 tags，
   附加 nodeType / tagAxes（五维）/ edges / modernTownships，并新增 geo_features、debates_and_events 两模块。
   幂等：可重复运行。用法：npx tsx scripts/build-culture-kb.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CULTURE_ERAS,
  CULTURE_FIGURES,
  CULTURE_HERITAGE,
} from '../src/data/cultureKB.ts';

const kb = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/shuyang_history_culture_kb.json'), 'utf8'),
);

const byId = (arr: any[]) => Object.fromEntries(arr.map((x) => [x.id, x]));
const eraMap = byId(kb.timeline_divisions);
const figMap = byId(kb.historical_figures);
const heritageMap = byId(kb.cultural_heritage);

const pickNode = (n: any) => ({
  nodeType: n?.node_type ?? '',
  tagAxes: n?.tags ?? {
    era_tag: [],
    space_tag: [],
    theme_tag: [],
    evidence_tag: [],
    lens_tag: [],
  },
  edges: n?.edges ?? [],
});

const eras = CULTURE_ERAS.map((e: any) => ({
  ...e,
  ...pickNode(eraMap[e.eraId]),
  modernTownships: eraMap[e.eraId]?.modern_townships ?? [],
}));
const figures = CULTURE_FIGURES.map((p: any) => ({ ...p, ...pickNode(figMap[p.id]) }));
const heritage = CULTURE_HERITAGE.map((h: any) => ({ ...h, ...pickNode(heritageMap[h.id]) }));

const geoFeatures = kb.geo_features.map((g: any) => ({
  id: g.id,
  nodeType: g.node_type,
  name: g.name,
  geoRole: g.geo_role,
  modernTownships: g.modern_townships ?? [],
  summary: g.summary,
  tagAxes: g.tags,
  edges: g.edges,
}));

const debatesEvents = kb.debates_and_events.map((e: any) => ({
  id: e.id,
  nodeType: e.node_type,
  title: e.title,
  kind: e.kind,
  summary: e.summary,
  tagAxes: e.tags,
  edges: e.edges,
}));

// 关系边 target → 可读名称，供 UI 展示 edges 时反查
const nodeIndex: Record<string, { module: string; name: string }> = {};
CULTURE_ERAS.forEach((e: any) => {
  nodeIndex[e.eraId] = { module: 'era', name: e.name };
});
CULTURE_FIGURES.forEach((p: any) => {
  nodeIndex[p.id] = { module: 'figure', name: p.name };
});
CULTURE_HERITAGE.forEach((h: any) => {
  nodeIndex[h.id] = { module: 'heritage', name: h.title };
});
geoFeatures.forEach((g: any) => {
  nodeIndex[g.id] = { module: 'geo', name: g.name };
});
debatesEvents.forEach((e: any) => {
  nodeIndex[e.id] = { module: 'event', name: e.title };
});

const HEAD = `/* 自动生成：源自 public/data/shuyang_history_culture_kb.json（v2.1.0），由 scripts/build-culture-kb.ts 生成。
   17 期建制沿革 / 7 位人物 / 14 项遗产 + 4 地理水陆节点 + 4 考据进程节点。
   统一本体：nodeType + 五维 tagAxes + 结构化 edges；建制条目带 modernTownships。
   地图字段（superior/capitalSiteId/color/summary/activeSites/migrationPath）与扁平 tags 为本地兼容映射。 */

export type KbRelation =
  | 'BELONGS_TO_ERA'
  | 'LOCATED_IN_SPACE'
  | 'CONNECTED_BY_ROUTE'
  | 'CAUSED_OR_SHIFTED_BY'
  | 'ASSOCIATED_WITH_PERSON'
  | 'DEBATED_IN';

export interface KbEdge {
  relation: KbRelation;
  target: string;
}

/** 五维正交标签：朝代 / 空间 / 历史功能 / 考据状态 / 用户视角 */
export interface KbTagAxes {
  era_tag: string[];
  space_tag: string[];
  theme_tag: string[];
  evidence_tag: string[];
  lens_tag: string[];
}

export interface KbNodeMeta {
  module: 'era' | 'figure' | 'heritage' | 'geo' | 'event';
  name: string;
}
`;

const ERA_IFACE = `
export interface CultureEra {
  eraId: string;
  name: string;
  yearRange: string;
  startYear: number;
  endYear: number;
  ancientNames: string[];
  modernLocation: string;
  affiliation: string;
  notes: string;
  relatedFigureIds: string[];
  relatedHeritageIds: string[];
  // 地图映射字段
  superior: string;
  capitalSiteId: string;
  color: string;
  summary: string;
  activeSites: string[];
  migrationPath: [number, number][];
  // v2.1.0 本体与关系
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
  modernTownships: string[];
}
`;

const FIGURE_IFACE = `
export interface CultureFigure {
  id: string;
  eraIds: string[];
  influenceRank: number;
  influenceTier: string;
  name: string;
  courtesyName: string | null;
  era: string;
  birthDeath: string;
  category: string;
  nativePlace: string;
  keyAchievements: string[];
  culturalLegacy: string;
  relatedHeritageIds: string[];
  tags: string[];
  // v2.1.0 本体与关系
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}
`;

const HERITAGE_IFACE = `
export interface CultureHeritage {
  id: string;
  originEraId: string;
  title: string;
  category: string;
  heritageLevel: string;
  originPeriod: string;
  coreArea: string;
  description: string;
  representativeWorks: string[];
  relatedFigureIds: string[];
  tags: string[];
  // v2.1.0 本体与关系
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}
`;

const GEO_IFACE = `
/** 地理与水陆节点：水系群 / 河网 / 城池街巷 / 驿道商道 */
export interface CultureGeoFeature {
  id: string;
  nodeType: string;
  name: string;
  geoRole: string;
  modernTownships: string[];
  summary: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}
`;

const EVENT_IFACE = `
/** 考据争议与历史进程节点 */
export interface CultureDebateEvent {
  id: string;
  nodeType: string;
  title: string;
  kind: string;
  summary: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}
`;

const J = (x: unknown) => JSON.stringify(x, null, 2);

const content = [
  HEAD,
  ERA_IFACE,
  `\nexport const CULTURE_ERAS: CultureEra[] = ${J(eras)};\n`,
  FIGURE_IFACE,
  `\nexport const CULTURE_FIGURES: CultureFigure[] = ${J(figures)};\n`,
  HERITAGE_IFACE,
  `\nexport const CULTURE_HERITAGE: CultureHeritage[] = ${J(heritage)};\n`,
  GEO_IFACE,
  `\nexport const CULTURE_GEO_FEATURES: CultureGeoFeature[] = ${J(geoFeatures)};\n`,
  EVENT_IFACE,
  `\nexport const CULTURE_DEBATES_EVENTS: CultureDebateEvent[] = ${J(debatesEvents)};\n`,
  `/** 关系边 target 反查表：id → { module, name } */\nexport const KB_NODE_INDEX: Record<string, KbNodeMeta> = ${J(nodeIndex)};\n`,
].join('\n');

writeFileSync(resolve(process.cwd(), 'src/data/cultureKB.ts'), content, 'utf8');
console.log(
  `generated cultureKB.ts: eras=${eras.length} figures=${figures.length} heritage=${heritage.length} geo=${geoFeatures.length} events=${debatesEvents.length} index=${Object.keys(nodeIndex).length}`,
);
