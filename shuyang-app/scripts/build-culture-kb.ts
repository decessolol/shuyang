/* 由 public/data/shuyang_history_culture_kb.json（v2.5.1）生成：
   1) src/data/cultureKB.ts —— 5 大主模块（建制 18 / 人物 13 / 遗产 28 / 地理 6 / 考据 6）+ 全 10 模块节点反查表，保持首屏轻量；
   2) src/data/cultureKBExtended.ts —— 船城专题 / 28 处地标与配图 / 3 实测校验 / 9 志书原文 / 15 刊误，供懒加载视图与沙盘可选图层按需加载。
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

const existingEraMap: Record<string, any> = Object.fromEntries(
  CULTURE_ERAS.map((e: any) => [e.eraId, e]),
);
const existingFigureMap: Record<string, any> = Object.fromEntries(
  CULTURE_FIGURES.map((f: any) => [f.id, f]),
);
const existingHeritageMap: Record<string, any> = Object.fromEntries(
  CULTURE_HERITAGE.map((h: any) => [h.id, h]),
);

const DEFAULT_TAG_AXES = {
  era_tag: [] as string[],
  space_tag: [] as string[],
  theme_tag: [] as string[],
  evidence_tag: [] as string[],
  lens_tag: [] as string[],
};

const normalizeTagAxes = (tags: any) => ({
  era_tag: Array.isArray(tags?.era_tag) ? tags.era_tag : [],
  space_tag: Array.isArray(tags?.space_tag) ? tags.space_tag : [],
  theme_tag: Array.isArray(tags?.theme_tag) ? tags.theme_tag : [],
  evidence_tag: Array.isArray(tags?.evidence_tag) ? tags.evidence_tag : [],
  lens_tag: Array.isArray(tags?.lens_tag) ? tags.lens_tag : [],
});

const toKbMediaUrl = (filePath: string) => {
  if (!filePath) return '';
  if (filePath.startsWith('/kb-media/') || filePath.startsWith('http')) return filePath;
  const cleaned = filePath.replace(/^\/+/, '');
  return `/kb-media/${cleaned}`;
};

const normalizeMedia = (media: any) => {
  if (!media || !Array.isArray(media.items)) return undefined;
  return {
    count: typeof media.count === 'number' ? media.count : media.items.length,
    dir: media.dir ?? undefined,
    rights: media.rights ?? undefined,
    items: media.items.map((item: any) => ({
      file: item.file,
      url: toKbMediaUrl(item.file),
      role: item.role ?? '',
      verified: item.verified ?? '',
      sourcePage: item.source_page ?? '',
      originalUrl: item.original_url ?? '',
      note: item.note ?? undefined,
    })),
  };
};

// 新增时期的地图默认映射（既有 SY-01..17 沿用原映射）
const NEW_ERA_MAP_DEFAULTS: Record<
  string,
  {
    superior: string;
    capitalSiteId: string;
    color: string;
    summary: string;
    activeSites: string[];
    migrationPath: [number, number][];
  }
> = {
  'SY-00': {
    superior: '夏商徐州 / 周青州 / 春秋鲁南 / 战国楚境',
    capitalSiteId: 'site_zhongcheng',
    color: '#7a5c3a',
    summary:
      '7000年前万北等新石器先民繁衍，春秋鲁成公九年（前582）建中城邑、鲁哀公三年（前492）筑小营城。',
    activeSites: ['site_zhongcheng'],
    migrationPath: [],
  },
};

const flatTagsFromAxes = (tags: any): string[] => {
  const axes = normalizeTagAxes(tags);
  return [...new Set([...axes.theme_tag, ...axes.space_tag.slice(0, 2)])];
};

const eras = kb.timeline_divisions.map((n: any) => {
  const prev = existingEraMap[n.id];
  const fallback = NEW_ERA_MAP_DEFAULTS[n.id] ?? {
    superior: n.affiliation ?? '',
    capitalSiteId: '',
    color: '#8c2d19',
    summary: (n.notes ?? '').slice(0, 60),
    activeSites: [],
    migrationPath: [],
  };
  return {
    eraId: n.id,
    name: n.dynasty,
    yearRange: n.year_display,
    startYear: n.start_year,
    endYear: n.end_year ?? prev?.endYear ?? 2026,
    ancientNames: n.ancient_names ?? [],
    modernLocation: n.modern_location ?? '',
    affiliation: n.affiliation ?? '',
    notes: n.notes ?? '',
    relatedFigureIds: n.related_figure_ids ?? [],
    relatedHeritageIds: n.related_heritage_ids ?? [],
    // 地图映射字段（优先保留原有校准值）
    superior: prev?.superior ?? fallback.superior,
    capitalSiteId: prev?.capitalSiteId ?? fallback.capitalSiteId,
    color: prev?.color ?? fallback.color,
    summary: prev?.summary ?? fallback.summary,
    activeSites: prev?.activeSites ?? fallback.activeSites,
    migrationPath: prev?.migrationPath ?? fallback.migrationPath,
    // 本体与关系
    nodeType: n.node_type ?? 'EraDivision',
    tagAxes: normalizeTagAxes(n.tags),
    edges: n.edges ?? [],
    modernTownships: n.modern_townships ?? [],
  };
});

// 本地 2021 区划今地口径覆盖（保留上游 JSON 原文不动，确保前端与 verify-ancient-addresses 统一用现行 30 镇街名）
const FIGURE_NATIVE_PLACE_2021: Record<string, string> = {
  'SY-P-05': '原籍安徽盱眙，迁居清代海州沭阳县北丁集（今沭阳县耿圩镇（原北丁集乡））',
};
const HERITAGE_CORE_AREA_2021: Record<string, string> = {
  'SY-C-14': '沭城街道、潼阳镇（原阴平乡）、桑墟镇（原茆圩乡厚邱村）、庙头镇',
};

const figures = kb.historical_figures.map((n: any) => {
  const prev = existingFigureMap[n.id];
  return {
    id: n.id,
    eraIds: n.era_ids ?? [],
    influenceRank: n.influence_rank,
    influenceTier: n.influence_tier ?? '',
    name: n.name,
    courtesyName: n.courtesy_name ?? null,
    era: n.era ?? '',
    birthDeath: n.birth_death ?? '',
    category: n.category ?? '',
    nativePlace: FIGURE_NATIVE_PLACE_2021[n.id] ?? n.native_place ?? '',
    keyAchievements: n.key_achievements ?? [],
    culturalLegacy: n.cultural_legacy ?? '',
    relatedHeritageIds: n.related_heritage_ids ?? [],
    tags: prev?.tags?.length ? prev.tags : flatTagsFromAxes(n.tags),
    nodeType: n.node_type ?? 'HistoricalFigure',
    tagAxes: normalizeTagAxes(n.tags),
    edges: n.edges ?? [],
  };
});

const heritage = kb.cultural_heritage.map((n: any) => {
  const prev = existingHeritageMap[n.id];
  const relatedFigureIds =
    n.related_figure_ids ??
    (n.edges ?? [])
      .filter((e: any) => e.relation === 'ASSOCIATED_WITH_PERSON')
      .map((e: any) => e.target);
  const media = normalizeMedia(n.media);
  return {
    id: n.id,
    originEraId: n.origin_era_id ?? '',
    title: n.title,
    category: n.category ?? '',
    heritageLevel: n.heritage_level ?? '',
    originPeriod: n.origin_period ?? '',
    coreArea: HERITAGE_CORE_AREA_2021[n.id] ?? n.core_area ?? '',
    description: n.description ?? '',
    representativeWorks: n.representative_works ?? [],
    relatedFigureIds,
    tags: prev?.tags?.length ? prev.tags : flatTagsFromAxes(n.tags),
    nodeType: n.node_type ?? 'HeritageOrSite',
    tagAxes: normalizeTagAxes(n.tags),
    edges: n.edges ?? [],
    ...(n.geo_ref ? { geoRef: n.geo_ref } : {}),
    ...(media ? { media } : {}),
  };
});

const geoFeatures = kb.geo_features.map((g: any) => ({
  id: g.id,
  nodeType: g.node_type ?? 'GeoFeature',
  name: g.name,
  geoRole: g.geo_role ?? '',
  modernTownships: g.modern_townships ?? [],
  summary: g.summary ?? '',
  tagAxes: normalizeTagAxes(g.tags),
  edges: g.edges ?? [],
}));

const debatesEvents = kb.debates_and_events.map((e: any) => ({
  id: e.id,
  nodeType: e.node_type ?? 'HistoricalEventOrDebate',
  title: e.title,
  kind: e.kind ?? '',
  summary: e.summary ?? '',
  tagAxes: normalizeTagAxes(e.tags),
  edges: e.edges ?? [],
}));

// ===== 扩展 5 模块（输出至 src/data/cultureKBExtended.ts，不拖慢首屏） =====
const cw = kb.city_wall_ship_city;
const cityWall = {
  id: 'CITY-WALL-SHIP-CITY',
  nodeType: cw.node_type ?? 'HistoricalArchitectureTopic',
  subject: cw.subject ?? '沭阳县城（别称：船城）',
  verificationStatus: cw.verification_status ?? '',
  citationRecommendation: cw.citation_recommendation ?? '',
  notesForUse: cw.notes_for_use ?? [],
  primaryQuotation: cw.primary_quotation ?? null,
  supplementaryQuotation: cw.supplementary_quotation ?? null,
  structuredData: cw.structured_data ?? {},
  chronology: cw.chronology ?? [],
  textualCriticism: cw.textual_criticism ?? {},
  annals1997CrossReference: cw.annals_1997_cross_reference ?? null,
  modernReconstruction: cw.modern_reconstruction ?? null,
  geoCaveat: cw.geo_caveat ?? '',
  tagAxes: normalizeTagAxes(cw.tags),
  edges: cw.edges ?? [],
};

const landmarks = (kb.landmark_geodata ?? []).map((l: any) => ({
  id: l.id,
  nodeType: l.node_type ?? 'LandmarkGeoNode',
  name: l.name,
  aliases: l.aliases ?? [],
  category: l.category ?? '',
  existenceStatus: l.existence_status ?? '',
  heritageLevel: l.heritage_level ?? '',
  locationText: l.location_text ?? '',
  geo: {
    crs: l.geo?.crs ?? 'WGS84',
    wgs84: l.geo?.wgs84 ?? [0, 0],
    gcj02: l.geo?.gcj02 ?? [0, 0],
    positionalUncertaintyM:
      l.geo?.positional_uncertainty_m ?? l.geo?.accuracy_m ?? 0,
    accuracyGrade: l.geo?.accuracy_grade ?? '',
    method: l.geo?.method ?? '',
    verification: l.geo?.verification ?? '',
  },
  linkedKbNodes: l.linked_kb_nodes ?? [],
  summary: l.summary ?? '',
  geoUsageNote: l.geo_usage_note ?? '',
  media: normalizeMedia(l.media) ?? { count: 0, items: [] },
  tagAxes: normalizeTagAxes(l.tags),
  edges: l.edges ?? [],
}));

const measurements = (kb.measurement_log ?? []).map((m: any) => {
  const assets = m.assets
    ? {
        ...m.assets,
        ...(m.assets.elevation_svg
          ? { elevationSvgUrl: toKbMediaUrl(m.assets.elevation_svg) }
          : {}),
        ...(m.assets.elevation_png
          ? { elevationPngUrl: toKbMediaUrl(m.assets.elevation_png) }
          : {}),
        ...(m.assets.photo_gallery
          ? { photoGalleryUrl: toKbMediaUrl(m.assets.photo_gallery) }
          : {}),
      }
    : undefined;
  return {
    id: m.id,
    nodeType: m.node_type ?? 'MeasurementRecord',
    subject: m.subject ?? '',
    scope: m.scope ?? '',
    recordedAt: m.recorded_at ?? '',
    method: m.method ?? '',
    dualHeightCaliber: m.dual_height_caliber ?? undefined,
    designValues: m.design_values ?? undefined,
    elevationsFromElevationDrawingM: m.elevations_from_elevation_drawing_m ?? undefined,
    estimatedValues: m.estimated_values ?? undefined,
    structureRead: m.structure_read ?? undefined,
    constructionFacts: m.construction_facts ?? undefined,
    checks: m.checks ?? undefined,
    corrections: m.corrections ?? undefined,
    conclusion: m.conclusion ?? undefined,
    blockedBy: m.blocked_by ?? undefined,
    sources: m.sources ?? undefined,
    assets,
    usageNote: m.usage_note ?? undefined,
    tagAxes: normalizeTagAxes(m.tags),
    edges: m.edges ?? [],
  };
});

const primarySources = (kb.primary_source_excerpts ?? []).map((p: any) => ({
  id: p.id,
  source: p.source ?? '',
  volume: p.volume ?? '',
  printedPage: String(p.printed_page ?? ''),
  ocrPage: p.ocr_page ?? null,
  quote: p.quote ?? '',
  usedFor: p.used_for ?? [],
  note: p.note ?? '',
}));

const errata = (kb.errata_log ?? []).map((e: any) => ({
  errataId: e.errata_id,
  targetNode: e.target_node ?? '',
  category: e.category ?? '',
  issue: e.issue ?? '',
  correction: e.correction ?? '',
}));

const usageRules: string[] = (kb.metadata?.usage_rules ?? []).map((r: string) =>
  r.replace('accuracy_m', 'positional_uncertainty_m'),
);

// 全 10 模块关系边 target → 可读名称反查表
const nodeIndex: Record<string, { module: string; name: string }> = {};
eras.forEach((e: any) => {
  nodeIndex[e.eraId] = { module: 'era', name: e.name };
});
figures.forEach((p: any) => {
  nodeIndex[p.id] = { module: 'figure', name: p.name };
});
heritage.forEach((h: any) => {
  nodeIndex[h.id] = { module: 'heritage', name: h.title };
});
geoFeatures.forEach((g: any) => {
  nodeIndex[g.id] = { module: 'geo', name: g.name };
});
debatesEvents.forEach((e: any) => {
  nodeIndex[e.id] = { module: 'event', name: e.title };
});
nodeIndex['CITY-WALL-SHIP-CITY'] = { module: 'citywall', name: cityWall.subject };
landmarks.forEach((l: any) => {
  nodeIndex[l.id] = { module: 'landmark', name: l.name };
});
measurements.forEach((m: any) => {
  nodeIndex[m.id] = { module: 'measurement', name: m.subject };
});
primarySources.forEach((p: any) => {
  nodeIndex[p.id] = { module: 'source', name: `${p.id} · ${p.volume} p.${p.printedPage}` };
});
errata.forEach((e: any) => {
  nodeIndex[e.errataId] = { module: 'errata', name: `${e.errataId} · ${e.category}` };
});

const J = (x: unknown) => JSON.stringify(x, null, 2);

const CORE_HEAD = `/* 自动生成：源自 public/data/shuyang_history_culture_kb.json（v${kb.metadata.version}），由 scripts/build-culture-kb.ts 生成。
   核心 5 模块：${eras.length} 期建制沿革 / ${figures.length} 位人物 / ${heritage.length} 项遗产 / ${geoFeatures.length} 地理水陆节点 / ${debatesEvents.length} 考据进程节点。
   扩展 5 模块（船城专题、${landmarks.length} 处地标、${measurements.length} 条实测校验、${primarySources.length} 条县志原文、${errata.length} 条刊误）见 src/data/cultureKBExtended.ts。
   地图字段（superior/capitalSiteId/color/summary/activeSites/migrationPath）与扁平 tags 为本地兼容映射。 */

export const KB_VERSION = ${J(kb.metadata.version)} as const;
export const KB_DATASET_NAME = ${J(kb.metadata.dataset_name)} as const;

export type KbRelation =
  | 'BELONGS_TO_ERA'
  | 'LOCATED_IN_SPACE'
  | 'CONNECTED_BY_ROUTE'
  | 'CAUSED_OR_SHIFTED_BY'
  | 'ASSOCIATED_WITH_PERSON'
  | 'ASSOCIATED_WITH_SITE'
  | 'BORN_IN'
  | 'GEO_LOCATED_AT'
  | 'RELATED_TO'
  | 'REPRESENTS'
  | 'NEAR'
  | 'MEASURES'
  | 'VALIDATES'
  | 'CORRECTS'
  | 'HAS_MEASUREMENT'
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

export type KbNodeModule =
  | 'era'
  | 'figure'
  | 'heritage'
  | 'geo'
  | 'event'
  | 'citywall'
  | 'landmark'
  | 'measurement'
  | 'source'
  | 'errata';

export interface KbNodeMeta {
  module: KbNodeModule;
  name: string;
}

export interface CultureMediaItem {
  file: string;
  url: string;
  role: string;
  verified: string;
  sourcePage: string;
  originalUrl: string;
  note?: string;
}

export interface CultureMediaBundle {
  count: number;
  dir?: string;
  rights?: string;
  items: CultureMediaItem[];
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
  // 本体与关系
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
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
  geoRef?: string;
  media?: CultureMediaBundle;
}
`;

const GEO_IFACE = `
/** 地理与水陆节点：水系群 / 河网 / 城池街巷 / 驿道商道 / 古潼水 / 五湖十八荡 */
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

const coreContent = [
  CORE_HEAD,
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

const extendedContent = `/* 自动生成：源自 public/data/shuyang_history_culture_kb.json（v${kb.metadata.version}），由 scripts/build-culture-kb.ts 生成。
   独立拆包：仅由懒加载页签（GazetteerView）及沙盘可选地标图层按需引入，避免拖慢首屏加载。 */
import type { CultureMediaBundle, KbEdge, KbTagAxes } from './cultureKB';

export interface CultureLandmarkGeo {
  crs: string;
  wgs84: [number, number];
  gcj02: [number, number];
  positionalUncertaintyM: number;
  accuracyGrade: string;
  method: string;
  verification: string;
}

export interface CultureLandmark {
  id: string;
  nodeType: string;
  name: string;
  aliases: string[];
  category: string;
  existenceStatus: string;
  heritageLevel: string;
  locationText: string;
  geo: CultureLandmarkGeo;
  linkedKbNodes: string[];
  summary: string;
  geoUsageNote: string;
  media: CultureMediaBundle;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

export interface CultureMeasurementCheck {
  item: string;
  value: string;
  reference: string;
  verdict: string;
}

export interface CultureMeasurementCorrection {
  target: string;
  old_wgs84: [number, number];
  new_wgs84: [number, number];
  displacement_km: number;
  cause: string;
  new_accuracy_m: number;
}

export interface CultureMeasurement {
  id: string;
  nodeType: string;
  subject: string;
  scope: string;
  recordedAt: string;
  method: string;
  dualHeightCaliber?: Record<string, string | number>;
  designValues?: Record<string, unknown>;
  elevationsFromElevationDrawingM?: Record<string, unknown>;
  estimatedValues?: Record<string, unknown>;
  structureRead?: string | Record<string, unknown>;
  constructionFacts?: Record<string, unknown>;
  checks?: CultureMeasurementCheck[];
  corrections?: CultureMeasurementCorrection[];
  conclusion?: string;
  blockedBy?: string;
  sources?: Array<string | Record<string, unknown>>;
  assets?: {
    elevation_svg?: string;
    elevation_png?: string;
    photo_gallery?: string;
    photo_count?: number;
    elevationSvgUrl?: string;
    elevationPngUrl?: string;
    photoGalleryUrl?: string;
  };
  usageNote?: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

export interface CulturePrimarySource {
  id: string;
  source: string;
  volume: string;
  printedPage: string;
  ocrPage: number | null;
  quote: string;
  usedFor: string[];
  note: string;
}

export interface CultureErrata {
  errataId: string;
  targetNode: string;
  category: string;
  issue: string;
  correction: string;
}

export interface CultureCityWall {
  id: string;
  nodeType: string;
  subject: string;
  verificationStatus: string;
  citationRecommendation: string;
  notesForUse: string[];
  primaryQuotation: Record<string, unknown> | null;
  supplementaryQuotation: Record<string, unknown> | null;
  structuredData: Record<string, any>;
  chronology: Array<{ date: string; event: string; source_id?: string; significance?: string; [key: string]: unknown }>;
  textualCriticism: Array<Record<string, unknown>>;
  annals1997CrossReference: Record<string, unknown> | null;
  modernReconstruction: { landmark_id: string; measurement_id: string; note: string } | null;
  geoCaveat: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

export const KB_USAGE_RULES: string[] = ${J(usageRules)};

export const CULTURE_CITY_WALL: CultureCityWall = ${J(cityWall)};

export const CULTURE_LANDMARKS: CultureLandmark[] = ${J(landmarks)};

export const CULTURE_MEASUREMENTS: CultureMeasurement[] = ${J(measurements)};

export const CULTURE_PRIMARY_SOURCES: CulturePrimarySource[] = ${J(primarySources)};

export const CULTURE_ERRATA: CultureErrata[] = ${J(errata)};
`;

writeFileSync(resolve(process.cwd(), 'src/data/cultureKB.ts'), coreContent, 'utf8');
writeFileSync(resolve(process.cwd(), 'src/data/cultureKBExtended.ts'), extendedContent, 'utf8');

console.log(
  `generated cultureKB.ts + cultureKBExtended.ts (v${kb.metadata.version}): ` +
    `eras=${eras.length} figures=${figures.length} heritage=${heritage.length} ` +
    `geo=${geoFeatures.length} events=${debatesEvents.length} ` +
    `landmarks=${landmarks.length} measurements=${measurements.length} ` +
    `sources=${primarySources.length} errata=${errata.length} index=${Object.keys(nodeIndex).length}`,
);
