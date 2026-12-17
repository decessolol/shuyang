import { CULTURE_ERAS } from './cultureKB';

export type MapLayerMode =
  | 'evolution'
  | 'boatcity'
  | 'prosperity'
  | 'theater'
  | 'songjiang'
  | 'territory';

export type BaseMapStyle = 'vector' | 'swipe' | 'realmap';

/** 实景底图服务商：默认高德（国内免代理直连），可选 Google Map Tiles API */
export type RealMapProvider = 'amap' | 'google';

/** Google 2D Map Tiles 底图样式：街道 / 卫星 / 地形 */
export type GoogleMapType = 'roadmap' | 'satellite' | 'terrain';

export type AdminAreaMode = 'none' | 'boundaries' | 'townships';

export type CommercialEraId = 'ming' | 'qing' | 'republic' | 'modern';

export type GazetteerTargetTab = 'admin' | 'data' | 'figures' | 'monuments' | 'culture' | 'bajing';

export interface GazetteerJumpTarget {
  tab: GazetteerTargetTab;
  itemId: string;
  label?: string;
}

export interface MapOverlayToggles {
  hydrologyAndRoads: boolean;
  culturalLandmarks: boolean;
  historicRoutes: boolean;
  /** 知识库地理锚点：复用既有水系/船城/驿道几何，挂最小跳转点 */
  knowledgeLinks: boolean;
}

export interface MapJumpIntent {
  layer: MapLayerMode;
  /** 沿革沙盘朝代跳转：由县志建置沿革表传入，切到对应朝代期 */
  eraId?: string;
  siteId?: string;
  townshipId?: string;
  storylineId?: string;
  storyActIndex?: number;
  baseMap?: BaseMapStyle;
  adminAreaMode?: AdminAreaMode;
}

export interface BoatCityPeriodToggles {
  wall1512: boolean;
  wall1616: boolean;
  wall1766: boolean;
  moatAndModernStreets: boolean;
  modernOverlayCompare: boolean;
}

export type SiteCategory =
  | 'capital'
  | 'ancient-capital'
  | 'gate'
  | 'wall-relic'
  | 'landmark'
  | 'route-node'
  | 'subdistrict'
  | 'cultural';

export interface CitationItem {
  type: 'official' | 'pro' | 'dissent' | 'early' | 'gazetteer';
  tag: string;
  book: string;
  quote: string;
  note: string;
  pageRef?: string;
}

export interface HistoricalSite {
  id: string;
  name: string;
  shortName: string;
  category: SiteCategory;
  coord: [number, number]; // GCJ-02 [lng, lat]
  precision: 'exact' | 'approximate';
  radius: number; // meters, 0 if exact
  eraLabel: string;
  modernRef: string;
  intro: string;
  anecdote?: string;
  gazetteerLink?: GazetteerJumpTarget;
  citations: CitationItem[];
  arts: string;
}

export interface CommercialEraMeta {
  id: CommercialEraId;
  label: string;
  shortLabel: string;
  period: string;
  summary: string;
}

export interface CommercialZoneEraRecord {
  intensity: number; // 0 - 100
  trades: string[];
  headline: string;
  record: string;
  source: string;
}

export interface CommercialZone {
  id: string;
  name: string;
  shortName: string;
  coord: [number, number]; // GCJ-02 [lng, lat]
  radiusMeters: number;
  modernAnchor: string;
  /** 拟真形态：长轴相对正北的夹角（度，顺时针），近似街道走向；缺省为圆 */
  axisDeg?: number;
  /** 长轴/短轴 比例，>1 表示沿街带状；缺省 1 */
  elongation?: number;
  eras: Record<CommercialEraId, CommercialZoneEraRecord>;
}

export type WallDocSourceId =
  | 'gazetteer_1997'
  | 'qing_republic_gazetteer'
  | 'fangyu_jiyao'
  | 'heritage_2023';

export interface WallDocumentSource {
  id: WallDocSourceId;
  name: string;
  shortName: string;
  era: string;
  authorityNote: string;
}

export interface WallDocExcerpt {
  timelineKey: string; // Normalized key used to auto-detect conflicts
  dateLabel: string;
  dimensionLabel?: string;
  text: string;
  highlightToken?: string;
}

export interface WallComparisonRow {
  id: string;
  topic: string;
  phaseLabel: string;
  conflictExplanation: string;
  records: Record<WallDocSourceId, WallDocExcerpt>;
}

export interface GazetteerMonument {
  id: string;
  name: string;
  era: string;
  locationNote: string;
  siteId: string;
  summary: string;
  anecdote: string;
  primaryQuotes: { book: string; quote: string }[];
  scholarlyNote: string;
}

export interface HistoricalEra {
  eraId: string;
  name: string;
  yearRange: string;
  startYear?: number;
  endYear?: number;
  superior: string;
  capitalSiteId: string;
  color: string;
  summary: string;
  activeSites: string[];
  migrationPath: [number, number][];
}

export interface DebateItem {
  id: string;
  order: string;
  school: 'shuyang' | 'qufu';
  tag: string;
  stance: 'official' | 'pro' | 'dissent' | 'baseline';
  book: string;
  year: string;
  /** true = 古籍原文引用；false = 方志体例或官方口径纪要 */
  isVerbatimQuote: boolean;
  quote: string;
  desc: string;
}

/* 中城之辩两派核心提炼（曲阜内城说 / 沭阳厚丘说） */
export interface ZhongchengSchool {
  id: 'qufu' | 'shuyang';
  name: string;
  alias: string;
  source: string;
  claim: string;
  note: string;
}

export interface ZhongchengBrief {
  intro: string;
  schools: ZhongchengSchool[];
  focuses: { title: string; detail: string }[];
  essence: string;
}

export const ZHONGCHENG_BRIEF: ZhongchengBrief = {
  intro:
    '《春秋》成公九年（前582）、定公六年两书「城中城」。这三字究竟指鲁都曲阜内城，还是今沭阳西北古建陵（厚丘）邑，历代经学家与方志编纂者聚讼千年，至今未成定论。',
  schools: [
    {
      id: 'shuyang',
      name: '沭阳说',
      alias: '厚丘 / 建陵一派',
      source: '杜预注 →《后汉书》注 → 顾祖禹 → 历代沭阳志',
      claim:
        '以「中城」为鲁南境实邑，今沭阳西北建陵故城即其地，视作边境城防记事。',
      note: '重汉晋去古未远之注疏与地方志相承。',
    },
    {
      id: 'qufu',
      name: '曲阜说',
      alias: '鲁都内城一派',
      source: '《谷梁传》及范甯注 → 江永 → 竹添光鸿／杨伯峻',
      claim:
        '以「中城」为鲁都曲阜的内城，据《谷梁传》「非外民也」立论，视为借修城讥刺鲁君失政、三桓坐大。',
      note: '重经传义例与鲁国疆域考，曲阜宫城考古被引为旁证。',
    },
  ],
  focuses: [
    {
      title: '领土归属之疑',
      detail: '厚丘（沭阳）距鲁都遥远，春秋时是否属鲁？江永以「鲁地当不能至此」逐层排除。',
    },
    {
      title: '文本逻辑之疑',
      detail: '边远小城何以两见《春秋》？曲阜说据此认为所记应是鲁都内政，方具警示之义。',
    },
  ],
  essence:
    '两派分歧，表面是地名归属，根部是治学路径之别：一派信汉晋去古未远之注疏与方志相承，一派主以经传义例与鲁国疆域立论。聚讼千年，并无公认定论；本舆图并列两说，不作裁断。',
};

export interface WallEvent {
  year: string;
  reign: string;
  leader: string;
  title: string;
  detail: string;
}

export interface WallDiscrepancy {
  item: string;
  monograph: string;
  gazetteer: string;
  resolution: string;
}

export interface SongJiangStage {
  step: number;
  siteId: string;
  time: string;
  place: string;
  title: string;
  detail: string;
  source: string;
}

export interface AdminRecord {
  period: string;
  detail: string;
  highlight?: boolean;
}

export interface PopulationRecord {
  period: string;
  yearLabel: string;
  valueWan: number;
  displayValue: string;
  note: string;
}

export interface HistoricalFigure {
  id: string;
  name: string;
  lifespan: string;
  eraGroup: 'ancient' | 'modern' | 'revolutionary';
  role: string;
  origin: string;
  summary: string;
  sourceNote: string;
  mapSiteId?: string;
  mapLayer?: MapLayerMode;
}

export interface TownRootProfile {
  id: string;
  name: string;
  subtitle: string;
  focusSiteId: string;
  layerMode: MapLayerMode;
  chunqiu: string;
  han: string;
  nanbeichao: string;
  mingqing: string;
  story: string;
  landmarkNote: string;
}

export type WaterEpoch = 'ancient' | 'yellow_river_1128' | 'modern_1950';

/** 水系年代统一边界口径：1128 黄河夺淮、1950 导沭整沂工程启动。
 *  民国期（SY-15）终于 1949，仍属夺淮期，不得误归今水系。
 *  所有年代判断一律走此表，禁止在组件里散落 1128/1121/1948/1949/1950 魔数。 */
export const WATER_PHASE_BOUNDARIES = {
  yellowRiverStart: 1128,
  modernStart: 1950,
  currentYear: 2026,
} as const;

/** 按时期结束年推导水系阶段（统一口径） */
export function phaseFromEraEnd(endYear: number): WaterEpoch {
  if (endYear < WATER_PHASE_BOUNDARIES.yellowRiverStart) return 'ancient';
  if (endYear < WATER_PHASE_BOUNDARIES.modernStart) return 'yellow_river_1128';
  return 'modern_1950';
}

/** 手动切换视图时的年份上限，用于河道 startYear 过滤（避免恒等于 2026 使过滤失效） */
export const WATER_PHASE_YEAR_LIMIT: Record<WaterEpoch, number> = {
  ancient: WATER_PHASE_BOUNDARIES.yellowRiverStart,
  yellow_river_1128: WATER_PHASE_BOUNDARIES.modernStart,
  modern_1950: WATER_PHASE_BOUNDARIES.currentYear,
};

export type RiverEndCapKind =
  | 'true-source'
  | 'branch-tap'
  | 'confluence'
  | 'lake-mouth'
  | 'border-continue'
  | 'weir-end';

export interface RiverFeature {
  id: string;
  name: string;
  role: string;
  /** 源头：名称 + 坐标（path 首点）。取县志/方志可考者；县境截取段须注明真源在境外 */
  source: { name: string; coord: [number, number]; note: string };
  /** 尾闾：名称 + 坐标（path 末点），说明最终汇入何处 */
  mouth: { name: string; coord: [number, number]; note: string };
  /** 起点 / 终点渲染语义，区分真源、干流接驳、入湖没水与跨境续延，彻底消除断头感 */
  startCap?: RiverEndCapKind;
  endCap?: RiverEndCapKind;
  startContinueLabel?: string;
  endContinueLabel?: string;
  /** 流向考据：一句话说明源→尾闾的走向依据；无恒定流向者须注明 */
  flowNote: string;
  /** 是否呈现单向流动光带；季节性/浸灌水道为 false，避免误导 */
  flowDirectional: boolean;
  width: number;
  dashed?: boolean;
  epoch?: WaterEpoch;
  startYear?: number;
  kind?: 'natural' | 'canal-1950' | 'branch';
  persistsToday?: boolean;
  labelAt: [number, number];
  path: [number, number][];
}

export interface RoadFeature {
  id: string;
  name: string;
  kind: 'highway' | 'national' | 'railway' | 'urban-main' | 'urban-old';
  labelAt: [number, number];
  path: [number, number][];
}

// 陆路古驿道：字段沿用资料源（snake_case），coord / note / path 为地图渲染与考据补充
export interface RouteWaypoint {
  node_name: string;
  modern_location: string;
  role: string;
  coord: [number, number];
  note?: string;
  viaGate?: string;
  approachCoord?: [number, number];
}

export interface RouteExitArrow {
  routeId: string;
  at: [number, number];
  to: [number, number];
  label: string;
}

export interface WaterLandInterface {
  name: string;
  coord: [number, number];
  role: string;
}

export type WaterViewKey = 'ancient' | 'yellow_river_1128' | 'modern_1950' | 'compare';

// 水系交叉注记：区分「汇流」「涵洞立交」「跨代叠压」，避免把不同年代河道误读成同一水网
export interface WaterCrossingMark {
  id: string;
  at: [number, number];
  kind: 'confluence' | 'underpass' | 'epoch-overlap';
  label: string;
  note: string;
  views: WaterViewKey[];
}

export interface HistoricRoute {
  id: string;
  route_name: string;
  historical_function: string;
  epochLabel?: string;
  kind: 'official' | 'commerce' | 'commute' | 'military';
  waypoints: RouteWaypoint[];
  path: [number, number][];
  labelAt: [number, number];
  sourceNote?: string;
  dashed?: boolean;
  solidRange?: [number, number];
}

export interface LakeIslandFeature {
  id: string;
  name: string;
  subLabel?: string;
  labelAt: [number, number];
  polygon: [number, number][];
}

export interface LakeFeature {
  id: string;
  name: string;
  subLabel?: string;
  ancient?: boolean;
  lakeEvolution?: 'ancient_pair' | 'post_1128' | 'permanent';
  labelAt: [number, number];
  polygon: [number, number][];
  /** 古大湖水域内历史有名湖心岛（如硕项湖中「太平巷」岛，即今沂涛镇） */
  islands?: LakeIslandFeature[];
}

export interface SubdistrictPolygonFeature {
  siteId: string;
  name: string;
  labelAt: [number, number];
  fillColor: string;
  polygon: [number, number][];
}

export interface MingQingGeomorphicPoint {
  id: string;
  name: string;
  kind: 'hill' | 'water-gate' | 'wetland';
  coord: [number, number];
  note: string;
}

/* ==================== 1. 历史沿革时期（17 期，源自沭阳历史文化知识库 v1.0.0） ==================== */
// 由知识库 17 期派生，字段与 HistoricalEra 兼容；地图映射字段（治所/迁徙/配色）已在 cultureKB 中定义。
export const SHUYANG_ERAS: HistoricalEra[] = CULTURE_ERAS.map((era) => ({
  eraId: era.eraId,
  name: era.name,
  yearRange: era.yearRange,
  startYear: era.startYear,
  endYear: era.endYear,
  superior: era.superior,
  capitalSiteId: era.capitalSiteId,
  color: era.color,
  summary: era.summary,
  activeSites: era.activeSites,
  migrationPath: era.migrationPath,
}));

/* ==================== 2. 高德现存坐标对齐水系、湖泊形态与交通干道 ==================== */
export const LAKE_POLYGONS: LakeFeature[] = [
  {
    id: 'lake_luoma',
    name: '骆马湖',
    subLabel: '约375 km² · 沂河调蓄枢纽',
    lakeEvolution: 'post_1128',
    labelAt: [118.15, 34.15],
    polygon: [
      [117.9967, 34.2653],
      [118.0562, 34.2167],
      [118.0625, 34.1814],
      [118.1023, 34.1406],
      [118.1150, 34.2216],
      [118.1294, 34.2159],
      [118.1367, 34.1844],
      [118.1599, 34.1947],
      [118.1803, 34.2081],
      [118.1848, 34.1709],
      [118.1985, 34.1484],
      [118.2298, 34.1269],
      [118.2896, 34.1144],
      [118.2980, 34.1120],
      [118.3209, 34.1169],
      [118.2984, 34.1027],
      [118.2626, 34.0543],
      [118.2674, 34.0151],
      [118.2433, 33.9995],
      [118.2156, 33.9961],
      [118.2006, 34.0103],
      [118.1274, 34.0372],
      [118.1206, 34.0489],
      [118.1163, 34.0812],
      [118.1104, 34.0703],
      [118.1185, 34.1045],
      [118.0580, 34.1644],
      [118.0306, 34.2317],
      [117.9817, 34.2632],
    ],
  },
  {
    // 青伊湖故址（拟真港汊重绘）：覆盖今青伊湖镇（含原青伊湖农场）与高墟镇北中部洼地；
    // 西缘在 [118.878,34.352] 与桑墟湖毗邻并在 [118.925,34.310] 承接古浸灌水脉，
    // 东缘延伸至 119.064–119.076 与硕项湖西北岸隔窄苇滩相接，消除旧版 2–4 km 过宽割裂缝。
    id: 'lake_qingyi',
    name: '青伊湖（古 · 桑墟湖浸灌而成）',
    subLabel: '在硕项湖西北、与之相接 · 今青伊湖镇—高墟镇一带 · 夺淮后淤垦',
    ancient: true,
    lakeEvolution: 'ancient_pair',
    labelAt: [118.982, 34.338],
    polygon: [
      [118.896, 34.394],
      [118.912, 34.406],
      [118.932, 34.415],
      [118.955, 34.414],
      [118.978, 34.405],
      [118.998, 34.411],
      [119.020, 34.406],
      [119.041, 34.395],
      [119.056, 34.382],
      [119.066, 34.366],
      [119.060, 34.352],
      [119.072, 34.338],
      [119.075, 34.321],
      [119.066, 34.306],
      [119.062, 34.289],
      [119.056, 34.273],
      [119.046, 34.259],
      [119.031, 34.248],
      [119.014, 34.246],
      [118.996, 34.254],
      [118.983, 34.265],
      [118.972, 34.261],
      [118.958, 34.272],
      [118.947, 34.286],
      [118.936, 34.298],
      [118.925, 34.310],
      [118.911, 34.315],
      [118.897, 34.322],
      [118.886, 34.331],
      [118.882, 34.342],
      [118.878, 34.352],
      [118.884, 34.364],
      [118.880, 34.375],
      [118.888, 34.386],
    ],
  },
  {
    // 桑墟湖故址（拟真港汊重绘）：按嘉庆《海州直隶州志》「青伊湖由桑墟湖浸灌而成」及「东连青伊湖、西连茆圩」，
    // 西缘抵原茆圩乡（118.693,34.297），东缘北接青伊湖西缘（118.878,34.352）、东南出水湾精准咬合古水脉起点（118.880,34.312），
    // 横亘茆圩—桑墟—青伊湖之间，塑造平原浅湖特有的湾澳与半岛港汊轮廓。
    id: 'lake_sangxu',
    name: '桑墟湖（古 · 青伊湖之源）',
    subLabel: '东连青伊湖、西连茆圩 · 夺淮后淤垦',
    ancient: true,
    lakeEvolution: 'ancient_pair',
    labelAt: [118.786, 34.320],
    polygon: [
      [118.693, 34.297],
      [118.697, 34.311],
      [118.705, 34.324],
      [118.716, 34.334],
      [118.729, 34.342],
      [118.742, 34.339],
      [118.756, 34.349],
      [118.774, 34.354],
      [118.792, 34.352],
      [118.809, 34.358],
      [118.828, 34.359],
      [118.846, 34.355],
      [118.862, 34.356],
      [118.878, 34.352],
      [118.882, 34.340],
      [118.876, 34.329],
      [118.881, 34.320],
      [118.880, 34.312],
      [118.870, 34.306],
      [118.856, 34.302],
      [118.842, 34.305],
      [118.827, 34.298],
      [118.810, 34.293],
      [118.793, 34.290],
      [118.776, 34.293],
      [118.758, 34.286],
      [118.740, 34.283],
      [118.723, 34.285],
      [118.709, 34.288],
      [118.699, 34.291],
    ],
  },
  {
    // 硕项湖故址（拟真港汊重绘）：方志载「东西四十里，南北八十里」，沭阳、海州、安东三分其界；
    // 西北岸（119.064–119.078）紧邻青伊湖东岸仅隔狭长苇滩湖峡相通，西岸入湖湾精准在（119.09241,34.20551）承接古沭河东流；
    // 南翼顺势延展至 34.035°N（南北跨度约 41 km，契合「南北八十里」），环抱湖心岛「太平巷」（今沂涛镇，119.115°E, 34.064°N）。
    id: 'lake_shuoxiang',
    name: '硕项湖（古）',
    subLabel: '东西四十里、南北八十里 · 湖中太平巷岛即今沂涛镇',
    ancient: true,
    lakeEvolution: 'ancient_pair',
    labelAt: [119.172, 34.248],
    polygon: [
      [119.075, 34.374],
      [119.088, 34.390],
      [119.106, 34.403],
      [119.128, 34.410],
      [119.152, 34.413],
      [119.174, 34.405],
      [119.193, 34.391],
      [119.208, 34.374],
      [119.224, 34.356],
      [119.236, 34.336],
      [119.252, 34.314],
      [119.266, 34.291],
      [119.277, 34.267],
      [119.273, 34.242],
      [119.266, 34.216],
      [119.256, 34.188],
      [119.245, 34.160],
      [119.233, 34.132],
      [119.222, 34.104],
      [119.206, 34.078],
      [119.188, 34.055],
      [119.164, 34.041],
      [119.136, 34.035],
      [119.108, 34.037],
      [119.084, 34.048],
      [119.072, 34.066],
      [119.076, 34.088],
      [119.088, 34.112],
      [119.094, 34.138],
      [119.088, 34.165],
      [119.084, 34.188],
      [119.09241, 34.20551],
      [119.080, 34.222],
      [119.070, 34.240],
      [119.064, 34.258],
      [119.062, 34.276],
      [119.070, 34.292],
      [119.071, 34.309],
      [119.078, 34.324],
      [119.076, 34.340],
      [119.068, 34.355],
      [119.070, 34.366],
    ],
    islands: [
      {
        id: 'island_taipingxiang',
        name: '太平巷',
        subLabel: '硕项湖湖心岛 · 今沂涛镇',
        labelAt: [119.116, 34.064],
        polygon: [
          [119.101, 34.067],
          [119.106, 34.073],
          [119.115, 34.075],
          [119.124, 34.073],
          [119.131, 34.067],
          [119.132, 34.060],
          [119.126, 34.054],
          [119.116, 34.052],
          [119.106, 34.055],
          [119.100, 34.061],
        ],
      },
    ],
  },
  {
    id: 'lake_hongze',
    name: '洪泽湖',
    subLabel: '淮河下游大型湖泊 · 淮沭新河源头',
    lakeEvolution: 'permanent',
    labelAt: [118.55, 33.35],
    polygon: [
      [118.21962, 33.37777],
      [118.23177, 33.33897],
      [118.24004, 33.30074],
      [118.25511, 33.26264],
      [118.28229, 33.23693],
      [118.31968, 33.23368],
      [118.34825, 33.24673],
      [118.39188, 33.23437],
      [118.42415, 33.22823],
      [118.41604, 33.26197],
      [118.38137, 33.27591],
      [118.41583, 33.30541],
      [118.43444, 33.32594],
      [118.47224, 33.31359],
      [118.49660, 33.34414],
      [118.52967, 33.35781],
      [118.56409, 33.35270],
      [118.59141, 33.33240],
      [118.63260, 33.33184],
      [118.66313, 33.34567],
      [118.63655, 33.35139],
      [118.61083, 33.36774],
      [118.57273, 33.38455],
      [118.55007, 33.41708],
      [118.54020, 33.43903],
      [118.51940, 33.44636],
      [118.51000, 33.47094],
      [118.50212, 33.50173],
      [118.48033, 33.53126],
      [118.47934, 33.56614],
      [118.48471, 33.60529],
      [118.51896, 33.62434],
      [118.56527, 33.63027],
      [118.58938, 33.62398],
      [118.59635, 33.60348],
      [118.57918, 33.59526],
      [118.60797, 33.58492],
      [118.58039, 33.55337],
      [118.61957, 33.56858],
      [118.63841, 33.54959],
      [118.63759, 33.52617],
      [118.61927, 33.50435],
      [118.63169, 33.47612],
      [118.63262, 33.45471],
      [118.66344, 33.47136],
      [118.69096, 33.44577],
      [118.73435, 33.44735],
      [118.77681, 33.44563],
      [118.80731, 33.41970],
      [118.81801, 33.38549],
      [118.84338, 33.35602],
      // 东岸延伸至二河闸口（118.8848,33.341），使淮沭新河起点与湖面相接，不留断带
      [118.87120, 33.34860],
      [118.88480, 33.34100],
      [118.86800, 33.32000],
      [118.84121, 33.30349],
      [118.83431, 33.28887],
      [118.83137, 33.25805],
      [118.81151, 33.22388],
      [118.78462, 33.20200],
      [118.77600, 33.16566],
      [118.76391, 33.13351],
      [118.73303, 33.10980],
      [118.74453, 33.08321],
      [118.71564, 33.06533],
      [118.68746, 33.07522],
      [118.66474, 33.08326],
      [118.65753, 33.11490],
      [118.66999, 33.14869],
      [118.66899, 33.18195],
      [118.63058, 33.17670],
      [118.59437, 33.19073],
      [118.57992, 33.20763],
      [118.61651, 33.22427],
      [118.64186, 33.23762],
      [118.60669, 33.23216],
      [118.57590, 33.22339],
      [118.54717, 33.20492],
      [118.52979, 33.17239],
      [118.51170, 33.17168],
      [118.47913, 33.17203],
      [118.44109, 33.15676],
      [118.42112, 33.13755],
      [118.38355, 33.15201],
      [118.34293, 33.15946],
      [118.30551, 33.17999],
      [118.27024, 33.19135],
      [118.23922, 33.21135],
      [118.20243, 33.21807],
      [118.21848, 33.24669],
      [118.21428, 33.28182],
      [118.21176, 33.33044],
      [118.21173, 33.36687],
    ],
  },
];

export const SHUYANG_RIVERS: RiverFeature[] = [
  {
    id: 'river_yihe',
    name: '古沂水（沂河）',
    role: '古称沂水，发源于山东沂源鲁山，南流经临沂、郯城入骆马湖，为四至西界水系主干',
    source: { name: '山东沂源鲁山', coord: [118.18785, 36.17493], note: '古称沂水，源出山东沂源县鲁山南麓；path 首点即真源，为全图唯一完整呈现源头者' },
    mouth: { name: '骆马湖', coord: [118.1803, 34.2081], note: '南流经临沂、郯城后汇入骆马湖，历史上无独立入海尾闾' },
    startCap: 'true-source',
    endCap: 'lake-mouth',
    flowNote: '自鲁山向南纵贯，经沂源、临沂、郯城至骆马湖；整体北→南，与 path 顺序一致',
    flowDirectional: true,
    width: 4.5,
    epoch: 'ancient',
    kind: 'natural',
    labelAt: [118.145, 34.325],
    path: [
      [118.18785, 36.17493],
      [118.26629, 36.10508],
      [118.30396, 36.07199],
      [118.36514, 36.01826],
      [118.42111, 35.98149],
      [118.46144, 35.93925],
      [118.53364, 35.89595],
      [118.56532, 35.85214],
      [118.60976, 35.80818],
      [118.59063, 35.76429],
      [118.60205, 35.72695],
      [118.61067, 35.67729],
      [118.56198, 35.63926],
      [118.53214, 35.59677],
      [118.53414, 35.55270],
      [118.53438, 35.51314],
      [118.51727, 35.47147],
      [118.48675, 35.43004],
      [118.48595, 35.38526],
      [118.47652, 35.33572],
      [118.45679, 35.30907],
      [118.47226, 35.24636],
      [118.46158, 35.22192],
      [118.41259, 35.16430],
      [118.39449, 35.14279],
      [118.36864, 35.07050],
      [118.38074, 35.03564],
      [118.39791, 34.99589],
      [118.42061, 34.95442],
      [118.40578, 34.91471],
      [118.39269, 34.87024],
      [118.34264, 34.82342],
      [118.31391, 34.79938],
      [118.30134, 34.74052],
      [118.27845, 34.69391],
      [118.23469, 34.65177],
      [118.18359, 34.61976],
      [118.13801, 34.57232],
      [118.11084, 34.53047],
      [118.09070, 34.48288],
      [118.07949, 34.44072],
      [118.09267, 34.40373],
      [118.12957, 34.36936],
      [118.15253, 34.31166],
      [118.18153, 34.26609],
      [118.18030, 34.20810],
    ],
  },
  {
    id: 'river_shuhe',
    name: '古沭河（老沭河 / 母亲河）',
    role: '沭阳母亲河，因县治处于沭河北岸而得名；1054年沈括疏浚沭水筑百渠九堰，东入硕项湖与青伊湖洼地',
    source: { name: '山东沂山（沭水源）', coord: [118.54708, 34.81041], note: '沭水真源在山东沂山（临朐南境）；本 path 首点为马陵山北段截取点，上游续延至山东境内' },
    mouth: { name: '硕项湖·青伊湖洼地', coord: [119.09241, 34.20551], note: '古沭河东流至县境东北，没入硕项湖与青伊湖洼地' },
    startCap: 'border-continue',
    endCap: 'lake-mouth',
    startContinueLabel: '来自山东沂山',
    flowNote: '自马陵山谷南下，经郯城西侧入沭阳悦来、颜集、县城，东入硕项湖洼地；上游续延至山东沂山',
    flowDirectional: true,
    width: 3.5,
    epoch: 'ancient',
    kind: 'natural',
    labelAt: [118.6314, 34.15351],
    // 上游（马陵山—郯城南）已清除 6 处 >75° 锯齿折返异常点并补顺弧度；县境内及穿城实测点位严格不变
    path: [
      [118.54708, 34.81041],
      [118.53200, 34.78400],
      [118.50800, 34.75600],
      [118.49600, 34.72200],
      [118.47200, 34.68200],
      [118.44800, 34.64600],
      [118.42200, 34.61800],
      [118.39600, 34.58400],
      [118.37400, 34.54200],
      [118.36400, 34.49800],
      [118.35900, 34.45800],
      [118.35200, 34.41200],
      [118.35800, 34.36600],
      [118.35400, 34.32000],
      [118.36100, 34.28200],
      [118.36400, 34.23800],
      [118.38200, 34.19800],
      [118.39300, 34.17000],
      [118.41557, 34.14278],
      [118.46388, 34.12594],
      [118.52101, 34.11895],
      [118.55800, 34.12450],
      [118.59200, 34.13200],
      [118.62200, 34.14400],
      [118.63140, 34.15351],
      [118.68500, 34.14900],
      [118.73984, 34.14481],
      [118.75110, 34.14319],
      [118.76394, 34.13977],
      [118.76665, 34.13887],
      [118.76874, 34.13698],
      [118.77006, 34.13618],
      [118.77402, 34.13340],
      [118.77674, 34.13198],
      [118.77860, 34.13135],
      [118.78083, 34.13008],
      [118.78240, 34.12740],
      [118.78340, 34.12550],
      [118.78560, 34.12430],
      [118.78880, 34.12460],
      [118.79560, 34.12710],
      [118.80250, 34.12930],
      [118.80937, 34.13088],
      [118.83702, 34.13807],
      [118.86500, 34.14400],
      [118.90433, 34.15718],
      [118.94433, 34.16784],
      [118.98500, 34.17600],
      [119.03908, 34.18951],
      [119.09241, 34.20551],
    ],
  },
  {
    id: 'river_baiqu_jiuyan',
    name: '百渠九堰（沈括治水古渠）',
    role: '北宋至和元年（1054）沈括疏浚老沭河所筑百渠九堰，今章集街道八庙街即第八堰生祠所在',
    source: { name: '老沭河故道分水口（东关外古渡）', coord: [118.7956, 34.1271], note: '北宋至和元年沈括疏浚老沭河时所凿渠首，直接自县城东南老沭河干流分水，无断头' },
    mouth: { name: '八庙街第九堰', coord: [118.958, 34.091], note: '渠堰体系东端，今章集八庙街存第八堰生祠' },
    startCap: 'branch-tap',
    endCap: 'weir-end',
    flowNote: '自东关外老沭河故道向东南分引，渠首无缝接干流、末段达八庙堰群；方向为西→东',
    flowDirectional: true,
    width: 1.9,
    dashed: true,
    epoch: 'ancient',
    startYear: 1054,
    kind: 'branch',
    labelAt: [118.890, 34.100],
    path: [
      [118.79560, 34.12710],
      [118.81400, 34.11700],
      [118.83800, 34.10750],
      [118.87000, 34.10100],
      [118.90500, 34.09650],
      [118.93600, 34.09320],
      [118.95800, 34.09100],
    ],
  },
  {
    id: 'river_qingyi_link',
    name: '桑墟—青伊湖古水脉',
    role: '桑墟湖浸灌而成青伊湖之自然水道，横亘桑墟—青伊湖之间（东连青伊湖、西连茆圩）',
    source: {
      name: '桑墟湖故址东缘',
      coord: [118.880, 34.312],
      note: '桑墟湖东侧出水口。按原茆圩乡(118.693,34.297)、桑墟镇(118.822,34.310)、青伊湖镇(118.898,34.319)实测位置校正；桑墟湖东南岸已精准贴合此口无断缝',
    },
    mouth: {
      name: '青伊湖古湖西缘',
      coord: [118.925, 34.310],
      note: '向东汇入青伊湖古湖水体西缘；青伊湖由桑墟湖浸灌而成，此段即两湖间连通水道',
    },
    startCap: 'lake-mouth',
    endCap: 'lake-mouth',
    flowNote: '季节性浸灌水道，随水位涨落双向漫流，无恒定单向流向；故不呈现单向流动光带',
    flowDirectional: false,
    width: 2.1,
    dashed: true,
    epoch: 'ancient',
    kind: 'branch',
    labelAt: [118.903, 34.311],
    path: [
      [118.880, 34.312],
      [118.895, 34.313],
      [118.910, 34.311],
      [118.925, 34.310],
    ],
  },
  {
    id: 'river_chaimihe',
    name: '柴米河（内河生态水脉）',
    role: '传统内河毛细血管，清乾隆二十五年疏浚；1958年后于沭阳闸下穿淮沭新河（上闸下涵），东经汤涧、李恒入灌南',
    source: { name: '沭阳闸西（柴米地涵引水段）', coord: [118.7160, 34.0615], note: '清乾隆二十五年疏浚，1958年后在沭阳闸（118.7262,34.0635）与淮沭新河立体交叉（上闸下涵），东穿城区东南汇入故道' },
    mouth: { name: '灌南方向（县界外）', coord: [119.29807, 34.16512], note: '东流经汤涧、李恒出县境入灌南；末点续延至灌南境内' },
    startCap: 'border-continue',
    endCap: 'border-continue',
    startContinueLabel: '上承柴米西段',
    endContinueLabel: '东入灌南',
    flowNote: '自沭阳闸西经柴米地涵穿淮沭新河，向东北偏东经南湖、梦溪、七雄南、李恒入灌南；整体西→东',
    flowDirectional: true,
    width: 2.2,
    dashed: true,
    epoch: 'yellow_river_1128',
    startYear: 1760,
    kind: 'branch',
    persistsToday: true,
    labelAt: [119.02, 34.108],
    path: [
      [118.71600, 34.06150],
      [118.72620, 34.06350],
      [118.74800, 34.07800],
      [118.77400, 34.09500],
      [118.80205, 34.10620],
      [118.84200, 34.10200],
      [118.88500, 34.10400],
      [118.92800, 34.10800],
      [118.96500, 34.11100],
      [119.00500, 34.12100],
      [119.04200, 34.13400],
      [119.07800, 34.14300],
      [119.11200, 34.14700],
      [119.14703, 34.14844],
      [119.19800, 34.15500],
      [119.25000, 34.16200],
      [119.29807, 34.16512],
    ],
  },
  {
    id: 'river_beiliutang',
    name: '北六塘河（县境内段 · 古南界水标）',
    // 考据：北六塘河干流全长 58.8 公里（一说 62.5 公里），西起淮阴钱集闸，东至灌南入灌河；
    // 其中沭阳境内约 39 公里——自淮阴钱集闸方向由刘集西南入境，经胡集南与淮沭新河地涵立交，
    // 沿钱集、塘沟南缘东行至沂涛新沟出境入灌南。现细化为 13 个平滑控制点（约 41 km），两端配跨境渐隐续延标。
    role: '康熙《沭阳县志》四至「南以北六塘河为界」；境内段串联刘集、胡集、钱集、塘沟与沂涛南境',
    source: { name: '淮阴钱集闸方向（刘集西南入境）', coord: [118.6600, 33.9550], note: '干流西起淮阴钱集闸，于刘集西南淮沭边境入境；本图仅示沭阳境内段并配西向来水续延标' },
    mouth: { name: '县东南沂涛新沟（入灌南方向）', coord: [119.0800, 33.9855], note: '东端沿沭涟边境至沂涛新沟出境入灌南，配东向出境续延标' },
    startCap: 'border-continue',
    endCap: 'border-continue',
    startContinueLabel: '源自淮阴钱集闸',
    endContinueLabel: '东出沂涛·入灌南',
    flowNote: '流经淮沭边境、穿张圩、沿沭阳—涟水边境东去；境内段约 39 公里，干流全长 58.8 公里，止于灌南入灌河',
    flowDirectional: true,
    width: 2.5,
    epoch: 'ancient',
    kind: 'natural',
    persistsToday: true,
    labelAt: [118.858, 33.936],
    path: [
      [118.6600, 33.9550],
      [118.6980, 33.9600],
      [118.7380, 33.9642],
      [118.7700, 33.9668],
      [118.7898, 33.9677],
      [118.8220, 33.9695],
      [118.8620, 33.9615],
      [118.9020, 33.9495],
      [118.9380, 33.9405],
      [118.9720, 33.9360],
      [119.0060, 33.9425],
      [119.0420, 33.9580],
      [119.0800, 33.9855],
    ],
  },
  {
    id: 'river_xinyihe',
    name: '新沂河（1950 导沭整沂大动脉）',
    role: '1950年导沭整沂开挖之人工入海大动脉，自骆马湖嶂山节制闸劈开苏北平原东入黄海',
    source: { name: '骆马湖嶂山节制闸', coord: [118.3197, 34.113], note: '1950年导沭整沂开挖，零公里起点在嶂山节制闸' },
    mouth: { name: '燕尾港·黄海', coord: [119.7516, 34.5094], note: '东穿苏北平原，于燕尾港入黄海' },
    startCap: 'lake-mouth',
    endCap: 'border-continue',
    endContinueLabel: '东入燕尾港·黄海',
    flowNote: '自嶂山闸向东偏北，经新沂河大桥、七雄、吴集至燕尾港入海；整体西→东',
    flowDirectional: true,
    width: 4.4,
    epoch: 'modern_1950',
    startYear: 1950,
    kind: 'canal-1950',
    labelAt: [118.90, 34.152],
    // 控制点：嶂山闸(118.3197,34.1130)、新沂河大桥(118.7598,34.1459)、
    // 七雄街道(118.9022,34.1538)、吴集(119.0444,34.2052)、燕尾港(119.7516,34.5094)
    path: [
      [118.3197, 34.1130],
      [118.4100, 34.1240],
      [118.5000, 34.1380],
      [118.5790, 34.1500],
      [118.6700, 34.1450],
      [118.7180, 34.1455],
      [118.7598, 34.1459],
      [118.8500, 34.1500],
      [118.9022, 34.1538],
      [118.9700, 34.1700],
      [119.0444, 34.2052],
      [119.1400, 34.2400],
      [119.2600, 34.3050],
      [119.4000, 34.3750],
      [119.5500, 34.4400],
      [119.7516, 34.5094],
    ],
  },
  {
    id: 'river_huaishu',
    name: '淮沭新河',
    role: '1958—1960年开挖，南起洪泽湖二河闸，经淮阴闸北上泗阳，于沭阳西关汇入新沂河，实现引淮济沭',
    source: { name: '洪泽湖二河闸', coord: [118.8848, 33.341], note: '二河闸位于洪泽湖东岸大堤（腾讯地图实测 118.8848,33.341），为洪泽湖出水口；湖面东岸已延至闸口，河湖相接无断带' },
    mouth: { name: '新沂河（沭阳西关）', coord: [118.7598, 34.1459], note: '北上经淮阴闸、泗阳，于沭阳西关汇入新沂河' },
    startCap: 'lake-mouth',
    endCap: 'confluence',
    flowNote: '自洪泽湖二河闸北上，经淮阴、泗阳至沭阳西关入新沂河；整体南→北，与 path 顺序一致',
    flowDirectional: true,
    width: 3.0,
    epoch: 'modern_1950',
    startYear: 1958,
    kind: 'canal-1950',
    labelAt: [118.742, 34.038],
    // 控制点：二河闸(118.8848,33.3410)、淮阴闸(118.9294,33.5876)、
    // 六塘地涵交点(118.7898,33.9677)、新集大桥(118.7807,33.9835)、沭阳闸(118.7262,34.0635)
    path: [
      [118.8848, 33.3410],
      [118.9294, 33.5876],
      [118.8860, 33.8000],
      [118.7898, 33.9677],
      [118.7807, 33.9835],
      [118.7500, 34.0200],
      [118.7262, 34.0635],
      [118.7350, 34.1100],
      [118.7598, 34.1459],
    ],
  },
  {
    id: 'river_shuxin',
    name: '沭新河',
    role: '1958年开挖，为淮沭新河下游段；自沭阳城西北新沂河左岸渠首起，东北流经华冲、桑墟，穿蔷薇河枢纽入东海，至连云港洪门汇入蔷薇河',
    source: { name: '新沂河左岸渠首（城西北）', coord: [118.718, 34.1455], note: '1958年开挖，自沭阳城西北新沂河左岸渠首精准引水，与新沂河干流无缝接驳' },
    mouth: { name: '蔷薇河·连云港洪门', coord: [118.97, 34.55], note: '东北流经华冲、桑墟，穿蔷薇河枢纽，至连云港洪门汇入蔷薇河' },
    startCap: 'branch-tap',
    endCap: 'border-continue',
    endContinueLabel: '东北入蔷薇河',
    flowNote: '自新沂河城西北渠首向东北，经华冲、桑墟、平明入蔷薇河；整体南→北偏东',
    flowDirectional: true,
    width: 2.6,
    epoch: 'modern_1950',
    startYear: 1958,
    kind: 'canal-1950',
    labelAt: [118.85, 34.33],
    // 控制点：新沂河左岸渠首(118.7180,34.1455)、华冲(118.8724,34.2665)、蔷薇河/沭新北船闸(118.8288,34.3663)、平明(118.9174,34.4980)
    path: [
      [118.7180, 34.1455],
      [118.7800, 34.1900],
      [118.8400, 34.2300],
      [118.8724, 34.2665],
      [118.8500, 34.3100],
      [118.8288, 34.3663],
      [118.8600, 34.4200],
      [118.9174, 34.4980],
      [118.9700, 34.5500],
    ],
  },
];

// 水系交叉注记：汇流 / 涵洞立交 / 跨代叠压，避免把不同时期河道误读成同一水网
export const WATER_CROSSING_MARKS: WaterCrossingMark[] = [
  {
    id: 'water_cross_huaishu_into_xinyi',
    at: [118.7598, 34.1459],
    kind: 'confluence',
    label: '淮沭新河入新沂河',
    note: '现代水系汇入口；淮沭新河 1958—1960 开挖、1973 全线通水后于沭阳城西汇入新沂河。',
    views: ['modern_1950', 'compare'],
  },
  {
    id: 'water_cross_beiliutang_huaishu',
    at: [118.7898, 33.9677],
    kind: 'underpass',
    label: '六塘河地下涵洞',
    note: '淮沭新河于胡集南横切北六塘河，靠地下涵洞与上游钱集闸分排；两河交叉但不汇流。',
    views: ['modern_1950', 'compare'],
  },
  {
    id: 'water_cross_chaimi_huaishu',
    at: [118.7262, 34.0635],
    kind: 'underpass',
    label: '沭阳闸 · 柴米地涵',
    note: '淮沭新河与柴米河上闸下涵、各行其道；地图上立体相交但不混流。',
    views: ['modern_1950', 'compare'],
  },
  {
    id: 'water_overlap_shuhe_xinyi_1',
    at: [118.45110, 34.13039],
    kind: 'epoch-overlap',
    label: '古沭河 × 新沂河（跨代叠压）',
    note: '1128 前古沭河与 1950 后新沂河在同一坐标叠压，仅作位置对照，不表示两代河道同时通流。',
    views: ['compare'],
  },
  {
    id: 'water_overlap_shuhe_xinyi_2',
    at: [118.62541, 34.14745],
    kind: 'epoch-overlap',
    label: '古沭河 × 新沂河（跨代叠压）',
    note: '1128 前古沭河与 1950 后新沂河在同一坐标叠压，仅作位置对照，不表示两代河道同时通流。',
    views: ['compare'],
  },
  {
    id: 'water_overlap_shuhe_xinyi_3',
    at: [118.72954, 34.14560],
    kind: 'epoch-overlap',
    label: '古沭河 × 新沂河（跨代叠压）',
    note: '1128 前古沭河与 1950 后新沂河在同一坐标叠压，仅作位置对照，不表示两代河道同时通流。',
    views: ['compare'],
  },
  {
    id: 'water_overlap_shuhe_xinyi_4',
    at: [118.89204, 34.15306],
    kind: 'epoch-overlap',
    label: '古沭河 × 新沂河（跨代叠压）',
    note: '1128 前古沭河与 1950 后新沂河在同一坐标叠压，仅作位置对照，不表示两代河道同时通流。',
    views: ['compare'],
  },
  {
    id: 'water_overlap_shuhe_xinyi_5',
    at: [118.98097, 34.17519],
    kind: 'epoch-overlap',
    label: '古沭河 × 新沂河（跨代叠压）',
    note: '1128 前古沭河与 1950 后新沂河在同一坐标叠压，仅作位置对照，不表示两代河道同时通流。',
    views: ['compare'],
  },
  {
    id: 'water_overlap_shuhe_huaishu',
    at: [118.75687, 34.14165],
    kind: 'epoch-overlap',
    label: '古沭河 × 淮沭新河（跨代叠压）',
    note: '古沭河为 1128 前故道，淮沭新河为 1958 后人工河；同点出现仅为跨年代叠压对照。',
    views: ['compare'],
  },
  {
    id: 'water_overlap_qingyi_xinyi',
    at: [118.903, 34.311],
    kind: 'epoch-overlap',
    label: '桑墟—青伊湖古水脉（古浸灌故道）',
    note: '桑墟湖浸灌青伊湖的自然水道，夺淮后淤垦；新沂河为 1950 后人工排洪河，在其南侧十余公里处东流入海，二者非同一水道、并不相交。此标注仅示古水道位置。',
    views: ['compare'],
  },
];

// 专题要素只保留历史交通干道（铁路、省道），现代高速/国道 G2、G205 不再绘制
export const REGIONAL_ROADS: RoadFeature[] = [
  {
    id: 'road_xinchang',
    name: '新长铁路',
    kind: 'railway',
    labelAt: [118.615, 34.095],
    path: [
      [118.89556, 33.88220],
      [118.80567, 34.02055],
      [118.78054, 34.08709],
      [118.75567, 34.11903],
      [118.73936, 34.15662],
      [118.70813, 34.18280],
      [118.67254, 34.22688],
      [118.58103, 34.28593],
      [118.51103, 34.31123],
      [118.43309, 34.35345],
      [118.38877, 34.36917],
      [118.37131, 34.38415],
    ],
  },
  {
    id: 'road_s326',
    name: 'S326 省道',
    kind: 'national',
    labelAt: [118.56, 34.11],
    path: [
      [118.86716, 34.06572],
      [118.88910, 34.06969],
      [118.96286, 34.07532],
      [118.97323, 34.07271],
      [118.98532, 34.06678],
      [118.99783, 34.06391],
      [119.03342, 34.06162],
      [119.05629, 34.06137],
      [119.06787, 34.05748],
      [119.09369, 34.05938],
      [119.10371, 34.05723],
      [119.11839, 34.05118],
      [119.12816, 34.04398],
    ],
  },
];

/* ==================== 2.2 陆路古驿道（与水路并列的南北官道体系） ==================== */
/* 穿城陆路共用主轴锚点：严格引用高德实测街网 MODERN_URBAN_ROADS 的同源坐标，
   杜绝各路线各写近似坐标导致「看似重合、实为斜切」。CHENGNEI_AXIS 同时被
   urban_chengnei 复用，保证街网与驿道完全共线。 */
export const CHENGNEI_AXIS: [number, number][] = [
  [118.7652, 34.1401], // 西关大街西段
  [118.7680, 34.1384],
  [118.7705, 34.1369], // 宣义门（正西）
  [118.7728, 34.1355],
  [118.77454, 34.13436], // 交北京北路（迎薰门纵轴起点）
];
export const CROSS_STREET: [number, number] = [118.7774, 34.1329]; // 十字街 / 沭阳总铺
export const CHENGNEI_AXIS_EAST: [number, number][] = [
  [118.7795, 34.1317],
  [118.78127, 34.13068], // 承晖门（正东）
];
export const DONGGUAN_AXIS: [number, number][] = [
  [118.78418, 34.12909], // 东关大街西段
  [118.78620, 34.12800],
  [118.78775, 34.12718], // 东关大街实测东端（实线止此）
];
export const YINGXUN_AXIS: [number, number][] = [
  [118.77454, 34.13436], // 主轴交北京北路
  [118.774203, 34.133891], // 迎薰门（正南）
  [118.77402, 34.1334], // 文峰桥
];

// 出县境方向箭头（走向示意，不画长线）
export const ROUTE_EXIT_ARROWS: RouteExitArrow[] = [
  { routeId: 'SY-Route-01', at: [118.912, 33.962], to: [118.94, 33.925], label: '往清河·大运河' },
  { routeId: 'SY-Route-01B', at: [118.69, 34.24], to: [118.655, 34.275], label: '往海州' },
  { routeId: 'SY-Route-03', at: [118.5, 34.18], to: [118.46, 34.192], label: '往宿迁·邳州·大运河' },
  { routeId: 'SY-Route-05', at: [118.40, 34.32], to: [118.362, 34.352], label: '往马陵山·齐鲁' },
];

// 水陆接口点：只作标记，不画长线，避免与水系叠层打架
export const WATER_LAND_INTERFACES: WaterLandInterface[] = [
  { name: '文峰桥', coord: [118.77402, 34.1334], role: '迎薰门外 · 跨前沭河' },
  { name: '东兴桥', coord: [118.78083, 34.13008], role: '承晖门外 · 跨前沭河' },
  { name: '柴沂桥', coord: [118.77006, 34.13618], role: '宣义门外 · 跨前沭河' },
  { name: '老沭河古渡口', coord: [118.7956, 34.1271], role: '东关外 · 海盐木材转运' },
  { name: '聚奎门渡', coord: [118.77696, 34.12996], role: '小南门外 · 近郊菜农渔民过河赶集' },
];

export const HISTORIC_ROUTES: HistoricRoute[] = [
  {
    id: 'SY-Route-01',
    route_name: '海淮古驿道（南北向）',
    historical_function: '公文传递、官员赴任、盐税押运',
    epochLabel: '明清—民国',
    kind: 'official',
    labelAt: [118.79, 34.18],
    solidRange: [6, 11],
    sourceNote:
      '据明清至民国《沭阳县志》城池、桥津、邮驿诸篇及顾祖禹《读史方舆纪要》。沭城如船形无北门：北来使臣绕至东郊迎恩桥接诏，由承晖门入城；南下则经迎薰门出城，过文峰桥趋向钱集铺、清河与大运河。城内段严格贴合实测主轴街网（实线），城外段为走向示意（虚线）。递铺链：阴平铺—沭阳总铺（十字街）—钱集铺。',
    waypoints: [
      {
        node_name: '阴平故城 · 阴平铺',
        modern_location: '潼阳镇（原阴平乡）',
        role: '北端门户 / 阴平铺 / 汉代侯国旧址',
        coord: [118.626, 34.269],
        note: '西汉阴平侯国、东汉阴平县治所在；县志载阴平城在今潼阳镇阴平街一带（205国道沿线）。县志邮驿篇所载「阴平铺」即设于此，为南北官道入沭首站；北接海州、马陵山余脉。',
      },
      {
        node_name: '迎恩桥与十字街 · 沭阳总铺',
        modern_location: '沭城街道城区',
        role: '官场礼仪坐标 / 沭阳总铺 / 路网换乘中枢',
        coord: [118.7774, 34.1329],
        approachCoord: [118.783, 34.131],
        viaGate: '北来由承晖门（正东门）入；南下由迎薰门（正南门）出',
        note: '迎恩桥在县东里许（示意位置），明洪武八年（1375）知县马希颜建，为接诏之所：北来诏书与钦差先至东郊迎恩桥，知县率众迎候后，仪仗由正东门承晖门正式入城。城内十字街（实测街网锚点）由东门承晖至西门宣义的东西长街，与正南门迎薰向北延伸的街道交汇而成，即县志邮驿篇所载「沭阳总铺」所在，为全境递铺中枢；南下官驿出迎薰门、过文峰桥直趋钱集铺。沭城船形无北门，北垣不可穿行。',
      },
      {
        node_name: '钱集古镇 · 钱集铺',
        modern_location: '钱集镇',
        role: '南端门户 / 钱集铺 / 钱集老鹅发源地',
        coord: [118.915, 33.916],
        note: '康熙四十三年钱錞兴集得名；清代于此设钱家集厘金局（后改龙钱税所），县志邮驿篇所载「钱集铺」即设于此，为沭南通淮安官道的财税与递铺节点。出迎薰门南下经此直达清河县与大运河枢纽；钱集老鹅即旧时驿道商贾差役耐久干粮。',
      },
    ],
    path: [
      // 城外北来（虚线）：阴平（潼阳镇） → 东郊迎恩桥
      [118.626, 34.269],
      [118.685, 34.225],
      [118.742, 34.178],
      [118.775, 34.16],
      [118.788, 34.145],
      [118.783, 34.131],
      // 城内共线段（实线）：承晖门 → 主轴 → 十字街 → 迎薰门 → 文峰桥
      [118.78127, 34.13068],
      [118.7795, 34.1317],
      [118.7774, 34.1329],
      [118.77454, 34.13436],
      [118.774203, 34.133891],
      [118.77402, 34.1334],
      // 城外南下（虚线）：过文峰桥趋钱集铺（钱集镇）
      [118.782, 34.115],
      [118.815, 34.09],
      [118.855, 34.04],
      [118.892, 33.982],
      [118.915, 33.916],
    ],
  },
  {
    id: 'SY-Route-01B',
    route_name: '海淮官道·商旅绕城支线',
    historical_function: '寻常商旅北上 · 避北门沿护城河外土路',
    epochLabel: '明清—民国',
    kind: 'commerce',
    dashed: true,
    labelAt: [118.725, 34.192],
    sourceNote:
      '沭城船形无北门，北上商旅不从北垣穿城，改由承晖门或宣义门出城，沿护城河外围土路绕向阴平、海州；与钦差仪仗经迎恩桥接诏、承晖门入城的礼仪动线并行而不同。',
    waypoints: [
      {
        node_name: '宣义门（正西门）',
        modern_location: '柴沂北路×城内大街',
        role: '商旅出城门 / 护城河外土路起点',
        coord: [118.7705, 34.1369],
        note: '正西门宣义门出城，沿护城河西缘外土路北上；亦可从正东门承晖门出城、沿护城河东缘绕行，两路皆避开无门的北垣，汇合后趋向阴平、海州。',
      },
    ],
    path: [
      [118.7705, 34.1369],
      [118.7697, 34.13725],
      [118.75, 34.16],
      [118.685, 34.225],
      [118.626, 34.269],
    ],
  },
  {
    id: 'SY-Route-02',
    route_name: '承晖门—老沭河古渡口（水陆转运）',
    historical_function: '海盐与木材卸船转运 · 东关商号当铺',
    epochLabel: '明清—民国',
    kind: 'commerce',
    solidRange: [0, 5],
    labelAt: [118.794, 34.122],
    sourceNote:
      '出承晖门过东兴桥即老沭河（前沭河）古渡口：海州运来的海盐、上游漂放的木材在此卸船，由挑夫车马经东门运入城内十字街东关大街段的商号与当铺。水系贴南垣外，陆路只在城门与桥渡处与水系相接。',
    waypoints: [
      {
        node_name: '承晖门（正东门）',
        modern_location: '上海北路×城内大街/东关大街',
        role: '东向商贸主门 / 水陆转运口',
        coord: [118.78127, 34.13068],
        viaGate: '承晖门（正东门）',
        note: '沭城正东门，取「迎接朝阳」之意。出东门即东关大街遗迹，旁临跨前沭河的东兴桥，旧时骡马街、东关口商肆熙攘；也是北来仪仗接诏后正式入城之门。',
      },
      {
        node_name: '东兴桥（今长荣桥）',
        modern_location: '上海北路跨老沭河桥',
        role: '跨河桥 / 城东水陆接口',
        coord: [118.78083, 34.13008],
        note: '清光绪十一年（1885）建，跨前沭河连通城内大街与东关大街商业市集。与洪武八年所建迎恩桥为两座不同的桥，不可混同。',
      },
      {
        node_name: '老沭河古渡口',
        modern_location: '东关大街东段老沭河岸',
        role: '海盐木材卸船 / 挑夫车马转运',
        coord: [118.7956, 34.1271],
        note: '海盐、木材在此由水运转陆运，经东门入城进入东关大街商号与当铺；渡口位置为示意，河道本身贴城垣外，不穿城。',
      },
    ],
    path: [
      // 城内共线段（实线）：十字街 → 主轴 → 承晖门 → 东兴桥 → 东关大街实测点
      [118.7774, 34.1329],
      [118.7795, 34.1317],
      [118.78127, 34.13068],
      [118.78083, 34.13008],
      [118.78418, 34.12909],
      [118.78775, 34.12718],
      // 城外延伸（虚线）：沿东关大街东段北岸续行，至老沭河古渡口（渡口位置示意，全程不跨河）
      [118.78967, 34.12608],
      [118.7924, 34.1266],
      [118.7956, 34.1271],
    ],
  },
  {
    id: 'SY-Route-03',
    route_name: '宣义门—花木商道（西向）',
    historical_function: '花木盆景独轮车外运 · 接京杭大运河',
    epochLabel: '明清—民国',
    kind: 'commerce',
    solidRange: [0, 5],
    labelAt: [118.655, 34.185],
    sourceNote:
      '沭阳西部颜集、扎下为花木盆景产区。花农商贩由正西门宣义门出城，沿西关大街向西，经扎下、颜集以独轮车运往宿迁、邳州，最终接入京杭大运河销往全国。扎下、颜集坐标为今镇区中心示意。',
    waypoints: [
      {
        node_name: '宣义门（正西门）',
        modern_location: '柴沂北路×城内大街',
        role: '西向商贸主门 / 花木外运起点',
        coord: [118.7705, 34.1369],
        viaGate: '宣义门（正西门）',
        note: '正西门出城接西关大街，沿老沭河北岸西行；西门亦是商旅北上绕城时可选的出城门。',
      },
      {
        node_name: '扎下花木带',
        modern_location: '扎下镇',
        role: '近郊花木产区 / 盆景集散',
        coord: [118.748, 34.162],
        note: '明清以来盛产腊梅、银杏、盆景，紧邻县城西北门户，为花木商道出城后的第一处集散节点。',
      },
      {
        node_name: '颜集花木产区',
        modern_location: '颜集镇',
        role: '花木外运起点 / 往宿迁邳州',
        coord: [118.565, 34.165],
        note: '虞姬故里与花木之乡，商道继续西行接宿迁、邳州，转入京杭大运河。',
      },
    ],
    path: [
      // 城内共线段（实线）：十字街 → 主轴 → 宣义门 → 西关大街西端
      [118.7774, 34.1329],
      [118.77454, 34.13436],
      [118.7728, 34.1355],
      [118.7705, 34.1369],
      [118.77006, 34.13618],
      [118.7652, 34.1401],
      // 城外延伸（虚线）：经扎下花木带（扎下镇）、颜集往宿迁/邳州/大运河（示意）
      [118.748, 34.162],
      [118.565, 34.165],
      [118.5, 34.18],
    ],
  },
  {
    id: 'SY-Route-04',
    route_name: '聚奎门近郊通勤线',
    historical_function: '菜农渔民挑担进城 · 赶集交易',
    epochLabel: '明清—民国',
    kind: 'commute',
    dashed: true,
    labelAt: [118.783, 34.122],
    sourceNote:
      '小南门聚奎门为正南门迎薰门的辅助侧门，不承担长途官驿功能，主要供城南近郊菜农、渔民与普通百姓日常挑担进城、赶集交易，分流主城门通勤压力。故图上只作短虚线示意，不接入长途官驿或商道。',
    waypoints: [
      {
        node_name: '聚奎门（小南门）',
        modern_location: '扬州路老沭河北岸',
        role: '近郊通勤侧门 / 非官驿',
        coord: [118.7774, 34.1322],
        viaGate: '聚奎门（小南门）',
        note: '寓意「魁星聚集」，因船形城北垣不设门而在正南门东侧增开。仅供近郊挑担赶集，不通长途驿使与商队。',
      },
    ],
    path: [
      [118.7774, 34.1322],
      [118.776, 34.125],
    ],
  },
  {
    id: 'SY-Route-05',
    route_name: '马陵古道（北向军事走廊）',
    historical_function: '兵家咽喉 · 齐鲁与江淮间的军事通道',
    epochLabel: '战国—明清',
    kind: 'military',
    dashed: true,
    labelAt: [118.56, 34.265],
    sourceNote:
      '据顾祖禹《读史方舆纪要》江南卷（淮安府、徐州）关于马陵山、阴平城险要地势的考证，沭阳北部马陵山余脉为连接齐鲁与江淮的兵家咽喉。此道属军事走廊，非官驿、非商贸，故以独立色与点划线示意；走向为示意，非实测经纬度。',
    waypoints: [
      {
        node_name: '阴平故城（北道起点）',
        modern_location: '潼阳镇（原阴平乡）',
        role: '马陵古道南端 / 军事隘口',
        coord: [118.626, 34.269],
        note: '与 SY-Route-01 共用阴平故城节点，但功能不同：此线指向马陵山、齐鲁方向，为军事通道，非递铺驿道。',
      },
      {
        node_name: '阴平圩岗岭',
        modern_location: '潼阳镇北 · 马陵山余脉',
        role: '岗岭隘道 / 兵家扼守',
        coord: [118.62, 34.23],
        note: '马陵山、安峰山余脉岗岭地貌，县志载「阴平圩岗岭」，为南北军事走廊的天然险要。',
      },
      {
        node_name: '建陵山隘口',
        modern_location: '建陵山一带（明清西北界山）',
        role: '西北界山 / 通郯城齐鲁',
        coord: [118.46, 34.29],
        note: '明清县志所载西北界山，近郯城，为马陵古道出境、趋齐鲁方向的隘口。',
      },
    ],
    path: [
      [118.626, 34.269],
      [118.62, 34.23],
      [118.55, 34.255],
      [118.46, 34.29],
      [118.40, 34.32],
    ],
  },
];

/* ==================== 2.5 明清沭阳地貌参考点与现代六街道面域多边形 ==================== */
export const MING_QING_GEOMORPHIC_POINTS: MingQingGeomorphicPoint[] = [
  { id: 'geo_jianling', name: '建陵山', kind: 'hill', coord: [118.46, 34.29], note: '明清西/西北界山，近郯城' },
  { id: 'geo_songshan', name: '宋山 · 塔山', kind: 'hill', coord: [118.43, 34.13], note: '康熙志县境西界山丘' },
  { id: 'geo_anfeng', name: '安峰山', kind: 'hill', coord: [118.74, 34.445], note: '明清县北界标，连东海' },
  { id: 'geo_hanshan', name: '韩山(70m)', kind: 'hill', coord: [118.983, 34.228], note: '全县最高峰，蕴蓝晶石矿' },
  { id: 'geo_gushan', name: '孤山 · 万山', kind: 'hill', coord: [118.69, 34.33], note: '县志载平原独立丘陵，占地千亩' },
  { id: 'geo_yinpingling', name: '阴平圩岗岭', kind: 'hill', coord: [118.62, 34.23], note: '马陵山/安峰山余脉岗岭地貌' },
  { id: 'geo_zhangshan', name: '嶂山节制闸', kind: 'water-gate', coord: [118.298, 34.112], note: '骆马湖东南岸新沂河零公里起点枢纽' },
  { id: 'geo_bamiao', name: '八庙（沈括第八堰）', kind: 'water-gate', coord: [118.958, 34.091], note: '1054年沈括筑百渠九堰，第八堰建生祠纪念，今章集街道八庙街' },
  { id: 'geo_nanguandang', name: '南关荡', kind: 'wetland', coord: [118.771, 34.114], note: '老城迎薰门外前沭河南侧古水荡' },
  { id: 'geo_tanggou', name: '汤沟', kind: 'wetland', coord: [119.14703, 34.14844], note: '古沭水南支柴米河所经，灌南名酒之乡（南国汤沟酒）' },
];

// 现代沭阳主城区六街道真实地理拼合多边形（2013年撤沭城镇分设，2021年章集等优化调整）
export const MODERN_SUBDISTRICT_POLYGONS: SubdistrictPolygonFeature[] = [
  {
    siteId: 'sub_shucheng',
    name: '沭城街道',
    labelAt: [118.765, 34.142],
    fillColor: '#8c2d19',
    polygon: [
      [118.726, 34.167], // 新沂河南岸西界
      [118.762, 34.171],
      [118.794, 34.174], // 接梦溪街道西界
      [118.796, 34.145],
      [118.795, 34.114], // 接南湖/十字
      [118.758, 34.112],
      [118.726, 34.116],
      [118.722, 34.142],
    ],
  },
  {
    siteId: 'sub_mengxi',
    name: '梦溪街道',
    labelAt: [118.820, 34.144],
    fillColor: '#2b506e',
    polygon: [
      [118.794, 34.174], // 北抵新沂河
      [118.844, 34.181], // 东接七雄街道
      [118.846, 34.146],
      [118.844, 34.114], // 南接十字街道
      [118.795, 34.114], // 西连沭城街道
      [118.796, 34.145],
    ],
  },
  {
    siteId: 'sub_nanhu',
    name: '南湖街道',
    labelAt: [118.764, 34.090],
    fillColor: '#3a6b82',
    polygon: [
      [118.726, 34.116],
      [118.758, 34.112],
      [118.798, 34.114],
      [118.802, 34.088],
      [118.796, 34.066],
      [118.752, 34.064],
      [118.722, 34.076],
      [118.718, 34.098],
    ],
  },
  {
    siteId: 'sub_shizi',
    name: '十字街道',
    labelAt: [118.836, 34.088],
    fillColor: '#5c6b48',
    polygon: [
      [118.798, 34.114], // 北邻梦溪街道
      [118.844, 34.114],
      [118.876, 34.112],
      [118.878, 34.082],
      [118.862, 34.062],
      [118.824, 34.060],
      [118.796, 34.066],
      [118.802, 34.088],
    ],
  },
  {
    siteId: 'sub_qixiong',
    name: '七雄街道',
    labelAt: [118.876, 34.148],
    fillColor: '#7a5c38',
    polygon: [
      [118.844, 34.181], // 北沿新沂河
      [118.902, 34.191],
      [118.912, 34.156],
      [118.904, 34.118],
      [118.876, 34.112],
      [118.844, 34.114], // 西连梦溪街道
      [118.846, 34.146],
    ],
  },
  {
    siteId: 'sub_zhangji',
    name: '章集街道',
    labelAt: [118.914, 34.077],
    fillColor: '#4e5d6c',
    polygon: [
      [118.876, 34.112], // 北接七雄街道
      [118.930, 34.116],
      [118.972, 34.100],
      [118.990, 34.070],
      [118.960, 34.044],
      [118.906, 34.050],
      [118.862, 34.062], // 西连十字街道
      [118.878, 34.082],
    ],
  },
];

/* ==================== 3. 精细化边界对比：当今沭阳县域 vs 康熙/民国历史四至 ==================== */
// 当今沭阳县域轮廓：采用高德行政区边界（阿里云 DataV，adcode 321322，GCJ-02），586 个真实拐点。
// 直接取自高德边界原始坐标，未做椭圆化/圆角平滑；南界与北六塘河故道相邻，河线另按史料境内段（约39公里）近似绘制，界标 coord 对齐河线。
// 数据源：https://geo.datav.aliyun.com/areas_v3/bound/321322.json （高德同源，与地图瓦片坐标系一致）。
export const MODERN_COUNTY_POLYGON: [number, number][] = [
  [119.06122, 34.42017],
  [119.06152, 34.41598],
  [119.05737, 34.41646],
  [119.0566, 34.42124],
  [119.05345, 34.42093],
  [119.04456, 34.42205],
  [119.04143, 34.42189],
  [119.03937, 34.41663],
  [119.03863, 34.40353],
  [119.03508, 34.40323],
  [119.0343, 34.40058],
  [119.03324, 34.39889],
  [119.02554, 34.39917],
  [119.02267, 34.40087],
  [119.02134, 34.40259],
  [119.02201, 34.40442],
  [119.0234, 34.40661],
  [119.02372, 34.40774],
  [119.02292, 34.40792],
  [119.02106, 34.4071],
  [119.01534, 34.40535],
  [119.00801, 34.4046],
  [118.996, 34.40426],
  [118.995, 34.40411],
  [118.99469, 34.40198],
  [118.99411, 34.39432],
  [118.99204, 34.39259],
  [118.99443, 34.39131],
  [118.99517, 34.3903],
  [118.99283, 34.38889],
  [118.98532, 34.38378],
  [118.98275, 34.38172],
  [118.9808, 34.37962],
  [118.97938, 34.37708],
  [118.97678, 34.37352],
  [118.97532, 34.37058],
  [118.97489, 34.36913],
  [118.96463, 34.36085],
  [118.96335, 34.35812],
  [118.96343, 34.35446],
  [118.96378, 34.35055],
  [118.96309, 34.34859],
  [118.96181, 34.34791],
  [118.95959, 34.34765],
  [118.95712, 34.34773],
  [118.95482, 34.34857],
  [118.95363, 34.3501],
  [118.95337, 34.35325],
  [118.95405, 34.35767],
  [118.9544, 34.36237],
  [118.95434, 34.36577],
  [118.95324, 34.3685],
  [118.95035, 34.3712],
  [118.94841, 34.37343],
  [118.94442, 34.37743],
  [118.94001, 34.38235],
  [118.93194, 34.37472],
  [118.93029, 34.37428],
  [118.92835, 34.37455],
  [118.92674, 34.37632],
  [118.92481, 34.3793],
  [118.92039, 34.37581],
  [118.91851, 34.37521],
  [118.91724, 34.37543],
  [118.91619, 34.37753],
  [118.91487, 34.37885],
  [118.91338, 34.37824],
  [118.91022, 34.37194],
  [118.90746, 34.36802],
  [118.89256, 34.36747],
  [118.88837, 34.36742],
  [118.88076, 34.36782],
  [118.87492, 34.36771],
  [118.86433, 34.3659],
  [118.86003, 34.36652],
  [118.85149, 34.36813],
  [118.84423, 34.36903],
  [118.84037, 34.36915],
  [118.83778, 34.36882],
  [118.83145, 34.3653],
  [118.82814, 34.36249],
  [118.8256, 34.35951],
  [118.82533, 34.35879],
  [118.82154, 34.35945],
  [118.8165, 34.35979],
  [118.81346, 34.35933],
  [118.81246, 34.35831],
  [118.8105, 34.35079],
  [118.81015, 34.34596],
  [118.81091, 34.34318],
  [118.80947, 34.33942],
  [118.80508, 34.33738],
  [118.80275, 34.33409],
  [118.79704, 34.32514],
  [118.79563, 34.32377],
  [118.79483, 34.3224],
  [118.79188, 34.32013],
  [118.79095, 34.31868],
  [118.79082, 34.3171],
  [118.78989, 34.31619],
  [118.78814, 34.3153],
  [118.78652, 34.31394],
  [118.78533, 34.3118],
  [118.78335, 34.31129],
  [118.78021, 34.31152],
  [118.77765, 34.3111],
  [118.77116, 34.30857],
  [118.76657, 34.3089],
  [118.75825, 34.31294],
  [118.75783, 34.31361],
  [118.75804, 34.31518],
  [118.76115, 34.31855],
  [118.76039, 34.32056],
  [118.74826, 34.33081],
  [118.74602, 34.32885],
  [118.73989, 34.32507],
  [118.7366, 34.32426],
  [118.7326, 34.32495],
  [118.73199, 34.32568],
  [118.73169, 34.32777],
  [118.73073, 34.32944],
  [118.72945, 34.33007],
  [118.7265, 34.3308],
  [118.72185, 34.33084],
  [118.71913, 34.33143],
  [118.71734, 34.33219],
  [118.71545, 34.33383],
  [118.7127, 34.33532],
  [118.71019, 34.33536],
  [118.70817, 34.33636],
  [118.70592, 34.33993],
  [118.70288, 34.34229],
  [118.69357, 34.34584],
  [118.69169, 34.34615],
  [118.68789, 34.34589],
  [118.68569, 34.34501],
  [118.68334, 34.34495],
  [118.6801, 34.34529],
  [118.6764, 34.34536],
  [118.67658, 34.34401],
  [118.67767, 34.34029],
  [118.67659, 34.33943],
  [118.67239, 34.34028],
  [118.66609, 34.3424],
  [118.66245, 34.34465],
  [118.65923, 34.34738],
  [118.65403, 34.35132],
  [118.65102, 34.35385],
  [118.64803, 34.35574],
  [118.64464, 34.35832],
  [118.64425, 34.35899],
  [118.64213, 34.35745],
  [118.64087, 34.35721],
  [118.63741, 34.35721],
  [118.63577, 34.35636],
  [118.63525, 34.35506],
  [118.63454, 34.349],
  [118.63379, 34.34535],
  [118.63317, 34.34472],
  [118.62508, 34.34437],
  [118.62297, 34.34392],
  [118.62223, 34.3433],
  [118.62201, 34.34114],
  [118.62385, 34.33966],
  [118.62626, 34.33842],
  [118.63177, 34.33718],
  [118.63305, 34.3352],
  [118.63357, 34.33345],
  [118.63491, 34.32018],
  [118.63269, 34.30826],
  [118.63176, 34.30768],
  [118.6248, 34.30836],
  [118.62435, 34.30806],
  [118.62405, 34.30577],
  [118.62351, 34.30571],
  [118.61596, 34.30653],
  [118.60595, 34.30786],
  [118.60288, 34.30802],
  [118.59337, 34.30802],
  [118.58947, 34.3074],
  [118.58786, 34.30566],
  [118.58351, 34.30483],
  [118.58141, 34.30397],
  [118.57906, 34.30105],
  [118.57501, 34.30123],
  [118.57147, 34.29894],
  [118.57004, 34.29439],
  [118.57004, 34.29262],
  [118.5705, 34.29059],
  [118.57392, 34.27997],
  [118.57454, 34.27841],
  [118.57157, 34.27661],
  [118.56902, 34.27562],
  [118.5669, 34.27418],
  [118.56591, 34.27168],
  [118.56513, 34.26565],
  [118.56412, 34.26077],
  [118.56153, 34.25342],
  [118.56112, 34.24799],
  [118.56348, 34.24129],
  [118.5639, 34.23854],
  [118.56547, 34.2368],
  [118.56734, 34.23589],
  [118.57349, 34.23355],
  [118.57157, 34.22604],
  [118.57141, 34.22485],
  [118.57203, 34.22214],
  [118.57155, 34.21925],
  [118.56847, 34.21553],
  [118.56726, 34.21311],
  [118.56529, 34.20517],
  [118.56243, 34.19929],
  [118.56109, 34.19493],
  [118.55978, 34.18846],
  [118.55961, 34.18624],
  [118.56043, 34.18182],
  [118.55974, 34.1763],
  [118.55965, 34.17224],
  [118.56043, 34.17052],
  [118.56046, 34.16556],
  [118.56019, 34.16547],
  [118.51924, 34.16858],
  [118.51483, 34.16526],
  [118.50982, 34.16254],
  [118.50733, 34.15943],
  [118.50534, 34.15855],
  [118.50415, 34.15565],
  [118.50421, 34.15238],
  [118.50474, 34.15114],
  [118.50617, 34.14978],
  [118.5097, 34.14878],
  [118.50906, 34.1452],
  [118.50702, 34.14147],
  [118.50617, 34.14087],
  [118.50368, 34.13719],
  [118.50279, 34.1301],
  [118.50324, 34.12315],
  [118.50471, 34.12108],
  [118.50983, 34.11881],
  [118.51166, 34.11855],
  [118.51549, 34.11848],
  [118.51772, 34.11756],
  [118.52269, 34.11968],
  [118.52819, 34.12122],
  [118.53573, 34.12307],
  [118.53961, 34.1239],
  [118.54186, 34.11973],
  [118.54402, 34.11138],
  [118.54412, 34.10942],
  [118.53892, 34.10518],
  [118.54481, 34.08665],
  [118.54506, 34.08642],
  [118.56517, 34.07325],
  [118.56781, 34.06961],
  [118.57087, 34.06619],
  [118.57037, 34.05551],
  [118.57275, 34.05347],
  [118.5796, 34.03901],
  [118.57803, 34.03529],
  [118.57388, 34.02923],
  [118.57116, 34.02864],
  [118.56851, 34.02394],
  [118.56756, 34.02193],
  [118.56567, 34.02157],
  [118.56083, 34.02289],
  [118.56007, 34.02049],
  [118.55891, 34.01215],
  [118.55982, 34.00946],
  [118.5615, 34.0089],
  [118.56648, 34.00826],
  [118.57429, 34.00681],
  [118.57552, 34.00635],
  [118.57632, 34.00534],
  [118.57751, 33.99932],
  [118.57973, 33.99811],
  [118.58795, 33.97093],
  [118.58924, 33.96749],
  [118.59156, 33.95703],
  [118.59242, 33.95507],
  [118.59529, 33.95125],
  [118.59655, 33.95054],
  [118.60025, 33.9504],
  [118.60257, 33.95118],
  [118.60719, 33.95224],
  [118.60894, 33.95285],
  [118.61538, 33.95367],
  [118.61841, 33.95474],
  [118.6223, 33.95507],
  [118.62738, 33.95443],
  [118.63144, 33.95336],
  [118.63355, 33.95311],
  [118.6411, 33.95303],
  [118.6422, 33.9522],
  [118.64448, 33.95327],
  [118.65233, 33.95311],
  [118.6527, 33.95331],
  [118.65671, 33.96047],
  [118.66067, 33.96438],
  [118.66496, 33.97429],
  [118.66869, 33.97421],
  [118.67218, 33.97246],
  [118.67377, 33.96975],
  [118.67809, 33.96889],
  [118.68807, 33.95908],
  [118.69165, 33.95701],
  [118.69612, 33.95608],
  [118.70136, 33.95581],
  [118.70217, 33.95927],
  [118.70035, 33.96236],
  [118.69914, 33.96837],
  [118.7011, 33.96963],
  [118.70615, 33.97015],
  [118.70853, 33.97131],
  [118.70961, 33.9728],
  [118.71363, 33.97735],
  [118.71402, 33.97746],
  [118.74199, 33.97577],
  [118.76804, 33.97541],
  [118.77077, 33.97331],
  [118.77467, 33.97273],
  [118.7822, 33.97332],
  [118.78999, 33.97266],
  [118.79879, 33.9751],
  [118.80005, 33.9799],
  [118.80176, 33.98237],
  [118.82335, 33.98309],
  [118.83907, 33.98457],
  [118.84909, 33.98397],
  [118.85048, 33.98258],
  [118.84371, 33.96724],
  [118.84398, 33.96512],
  [118.84889, 33.96153],
  [118.85372, 33.96056],
  [118.8533, 33.95653],
  [118.85205, 33.95209],
  [118.85953, 33.95121],
  [118.86128, 33.94764],
  [118.865, 33.94473],
  [118.8701, 33.94219],
  [118.8719, 33.93884],
  [118.87202, 33.93399],
  [118.87256, 33.93286],
  [118.87624, 33.92922],
  [118.88106, 33.92854],
  [118.8844, 33.92668],
  [118.88783, 33.91462],
  [118.88767, 33.91432],
  [118.88241, 33.91043],
  [118.87791, 33.90828],
  [118.87531, 33.90632],
  [118.87235, 33.90117],
  [118.875, 33.9001],
  [118.87448, 33.89256],
  [118.87655, 33.89137],
  [118.87718, 33.89055],
  [118.88103, 33.88799],
  [118.88537, 33.88589],
  [118.8895, 33.88562],
  [118.8935, 33.88627],
  [118.89618, 33.8871],
  [118.89966, 33.88876],
  [118.90127, 33.88921],
  [118.90682, 33.88959],
  [118.90947, 33.89072],
  [118.91217, 33.89218],
  [118.91637, 33.89532],
  [118.92216, 33.90252],
  [118.92361, 33.90337],
  [118.92596, 33.90334],
  [118.92761, 33.90227],
  [118.93057, 33.90108],
  [118.93404, 33.90074],
  [118.93617, 33.90113],
  [118.93819, 33.90227],
  [118.93972, 33.90581],
  [118.94136, 33.90774],
  [118.94274, 33.90816],
  [118.94475, 33.90796],
  [118.94712, 33.90693],
  [118.94881, 33.9068],
  [118.95018, 33.90784],
  [118.95051, 33.90926],
  [118.95006, 33.91235],
  [118.95077, 33.91428],
  [118.95278, 33.91569],
  [118.95498, 33.91614],
  [118.95978, 33.9153],
  [118.9621, 33.91548],
  [118.96725, 33.91902],
  [118.96896, 33.91957],
  [118.97226, 33.91937],
  [118.97511, 33.91791],
  [118.97955, 33.91403],
  [118.98253, 33.91022],
  [118.98379, 33.90952],
  [118.98547, 33.90947],
  [118.98698, 33.91003],
  [118.98732, 33.9093],
  [118.98761, 33.90457],
  [118.99132, 33.90505],
  [118.99675, 33.9051],
  [118.99971, 33.90489],
  [118.99732, 33.89729],
  [119.00469, 33.89606],
  [119.00801, 33.89662],
  [119.01455, 33.90326],
  [119.01701, 33.90628],
  [119.01923, 33.90783],
  [119.02237, 33.90917],
  [119.02482, 33.91116],
  [119.02698, 33.91404],
  [119.02758, 33.91599],
  [119.02725, 33.91913],
  [119.0278, 33.92062],
  [119.02972, 33.92059],
  [119.03166, 33.91902],
  [119.03423, 33.92296],
  [119.03625, 33.92443],
  [119.03556, 33.9262],
  [119.03584, 33.92806],
  [119.03725, 33.9289],
  [119.04218, 33.92986],
  [119.04456, 33.92945],
  [119.05323, 33.93738],
  [119.05255, 33.93933],
  [119.05455, 33.94521],
  [119.05458, 33.94611],
  [119.05093, 33.95749],
  [119.04404, 33.95869],
  [119.04074, 33.95963],
  [119.04036, 33.96063],
  [119.04178, 33.96244],
  [119.04243, 33.96462],
  [119.042, 33.96728],
  [119.04272, 33.96891],
  [119.0461, 33.97208],
  [119.0482, 33.97328],
  [119.0502, 33.97366],
  [119.05421, 33.97303],
  [119.05606, 33.97353],
  [119.05696, 33.9748],
  [119.05764, 33.9769],
  [119.05886, 33.97834],
  [119.06228, 33.97972],
  [119.06617, 33.98168],
  [119.06851, 33.98203],
  [119.07147, 33.9813],
  [119.0731, 33.98151],
  [119.07525, 33.98336],
  [119.07655, 33.98401],
  [119.07913, 33.98455],
  [119.08047, 33.98553],
  [119.08194, 33.98777],
  [119.0822, 33.98948],
  [119.08212, 33.99218],
  [119.08381, 33.99517],
  [119.08397, 33.99754],
  [119.08342, 34.00035],
  [119.08516, 34.00257],
  [119.087, 34.00366],
  [119.09242, 34.00783],
  [119.09357, 34.00914],
  [119.09785, 34.01183],
  [119.09964, 34.01425],
  [119.10135, 34.01577],
  [119.10479, 34.01668],
  [119.10754, 34.01956],
  [119.11083, 34.02219],
  [119.11454, 34.0244],
  [119.12148, 34.02749],
  [119.12538, 34.02841],
  [119.12876, 34.02846],
  [119.13014, 34.02918],
  [119.13209, 34.03155],
  [119.1368, 34.03671],
  [119.14034, 34.03892],
  [119.14362, 34.04124],
  [119.14906, 34.04618],
  [119.15007, 34.04879],
  [119.15197, 34.05055],
  [119.15333, 34.05359],
  [119.15501, 34.05657],
  [119.15493, 34.05803],
  [119.15405, 34.06025],
  [119.15387, 34.06249],
  [119.15466, 34.06568],
  [119.15519, 34.07019],
  [119.15813, 34.07641],
  [119.15925, 34.07767],
  [119.16223, 34.07883],
  [119.16303, 34.08009],
  [119.1636, 34.08272],
  [119.16648, 34.0881],
  [119.17084, 34.09113],
  [119.17492, 34.09351],
  [119.17046, 34.10113],
  [119.16876, 34.10289],
  [119.16664, 34.10431],
  [119.16581, 34.10585],
  [119.16685, 34.10746],
  [119.17583, 34.1168],
  [119.17614, 34.11857],
  [119.17311, 34.12122],
  [119.17164, 34.12321],
  [119.1684, 34.12967],
  [119.16361, 34.1318],
  [119.15643, 34.13361],
  [119.15364, 34.13501],
  [119.15236, 34.13622],
  [119.15059, 34.14024],
  [119.14974, 34.14009],
  [119.14285, 34.13405],
  [119.13526, 34.14008],
  [119.12909, 34.14578],
  [119.13576, 34.14943],
  [119.13786, 34.15095],
  [119.14101, 34.15399],
  [119.1454, 34.15867],
  [119.14184, 34.16156],
  [119.1432, 34.16484],
  [119.14262, 34.1671],
  [119.14291, 34.16978],
  [119.14476, 34.17021],
  [119.14555, 34.1726],
  [119.14507, 34.17569],
  [119.1443, 34.17627],
  [119.1398, 34.17706],
  [119.13701, 34.17784],
  [119.13698, 34.1859],
  [119.13639, 34.18728],
  [119.13475, 34.18891],
  [119.13442, 34.19154],
  [119.13451, 34.19469],
  [119.13409, 34.1987],
  [119.13469, 34.20188],
  [119.13297, 34.20543],
  [119.11519, 34.20631],
  [119.10399, 34.20799],
  [119.09966, 34.20804],
  [119.10039, 34.21952],
  [119.09671, 34.22105],
  [119.09664, 34.22376],
  [119.09714, 34.22877],
  [119.09703, 34.23294],
  [119.09511, 34.23343],
  [119.09502, 34.23591],
  [119.09436, 34.23661],
  [119.0911, 34.23689],
  [119.09186, 34.26235],
  [119.081, 34.26361],
  [119.07441, 34.26492],
  [119.07305, 34.26666],
  [119.07291, 34.26761],
  [119.07387, 34.2704],
  [119.07506, 34.27496],
  [119.07747, 34.27918],
  [119.07817, 34.29182],
  [119.08154, 34.3039],
  [119.08275, 34.31085],
  [119.08203, 34.31509],
  [119.08128, 34.31651],
  [119.07711, 34.32095],
  [119.07534, 34.32378],
  [119.07308, 34.33144],
  [119.07319, 34.33426],
  [119.07555, 34.34236],
  [119.07546, 34.34269],
  [119.06225, 34.33867],
  [119.06016, 34.34751],
  [119.05701, 34.35648],
  [119.05535, 34.37264],
  [119.05545, 34.37647],
  [119.05624, 34.3823],
  [119.05771, 34.38653],
  [119.05963, 34.39131],
  [119.06253, 34.39666],
  [119.06343, 34.39713],
  [119.06481, 34.39684],
  [119.06466, 34.3993],
  [119.06551, 34.4018],
  [119.06371, 34.40248],
  [119.06527, 34.40925],
  [119.08689, 34.40977],
  [119.08954, 34.42087],
  [119.07441, 34.42043],
  [119.0718, 34.42071],
];


/* ==================== 4. 明清「船城」三期城廓、清末3.5km²关厢核心与高德实景街网精确对齐（GCJ-02 逐瓦片复核） ==================== */
// 高德地图 z=16/z=17 瓦片逐像素复核锚点（确认老城东西主轴呈「西北—东南」约偏南29°走向，与高德「东关大街」严格共线）：
// - 迎薰门（高德实测POI，北京北路跨老沭河北侧）：118.774203, 34.133891
// - 紫藤花园（旧县署，迎薰门北侧）：118.7746, 34.1351
// - 城北公园（船城北垣外侧绿地湖泊，高德实测）：118.7779, 34.1359
// - 柴沂北路×城内大街（宣义门·正西门）：118.7705, 34.1369
// - 北京北路×城内大街（迎薰门北侧约60m）：118.77454, 34.13436
// - 上海北路×城内大街/东关大街（承晖门·正东门）：118.78127, 34.13068
// - 上海北路跨老沭河桥（东兴桥/今长荣桥）：118.78083, 34.13008
// - 东关大街（高德实标遗迹街，文化新村一期—东关实验小学—沭阳高级中学）：118.78418, 34.12909 → 118.78620, 34.12800 → 118.78775, 34.12718 → 118.78967, 34.12608

// 清末民初广义沭阳县城建成区（内城砖城 + 东/西/南关厢，面积约3.5平方公里，几何中心约 118.7770°E, 34.1305°N）
export const LATE_QING_URBAN_CORE_CENTER: [number, number] = [118.7770, 34.1305];
export const LATE_QING_URBAN_CORE_POLYGON: [number, number][] = [
  [118.7652, 34.1398], // 西北缘（西关·老沭河北岸）
  [118.7720, 34.1408], // 北缘西段（老实小北）
  [118.7785, 34.1392], // 正北缘（城北公园北侧）
  [118.7852, 34.1352], // 东北缘（青岛路一带）
  [118.7912, 34.1275], // 正东缘（东关大街·沭阳高级中学周边）
  [118.7884, 34.1228], // 东关南翼（人民东路南）
  [118.7802, 34.1204], // 东南缘（深圳路北侧）
  [118.7715, 34.1216], // 正南缘（北京中路南关外缘）
  [118.7658, 34.1264], // 西南缘（柴沂南路）
  [118.7636, 34.1332], // 正西缘（南京西路西侧）
];

// 1512 明正德七年 易瓒始筑土城（起于西关柴沂北路西侧，沿老沭河北岸呈西北—东南展开，完整包容旧县署紫藤花园与老城西中段）
export const BOAT_CITY_WALL_1512: [number, number][] = [
  [118.76860, 34.13790], // 西关外缘（柴沂北路西）
  [118.77060, 34.13850],
  [118.77450, 34.13800], // 紫藤花园北
  [118.77760, 34.13720], // 城北公园北
  [118.77970, 34.13550],
  [118.78050, 34.13320],
  [118.78010, 34.13140],
  [118.77740, 34.13225],
  [118.774203, 34.133891], // 正南迎薰门一线
  [118.77180, 34.13525],
  [118.76910, 34.13700],
];

// 1596/1616 明万历 杜从心船形砖城（严格参照 1921/1922《沭阳县城厢图》21 控制点实测轮廓并经高德四门刚体配准：西首微斜方平、北侧船底无北门且东北大弧急收、南垣严贴前沭河北岸）
export const BOAT_CITY_WALL_1616: [number, number][] = [
  [118.769846, 34.136371], // 西南角（柴沂桥南）
  [118.770303, 34.137315], // 宣义门（正西·船首方壁偏北）
  [118.770737, 34.137994], // 西北角
  [118.772113, 34.137660], // 西北垣
  [118.773692, 34.137268], // 北垣西段
  [118.775391, 34.136882], // 北垣中偏西
  [118.776934, 34.136424], // 北垣中段（船底高拱无北门）
  [118.778370, 34.135795], // 东北圆肩上段
  [118.779699, 34.134964], // 东北弯弧（紧包城北公园）
  [118.780756, 34.134022], // 东弧急转弯
  [118.781266, 34.132924], // 东弧中段
  [118.781366, 34.132005], // 东弧南段
  [118.780874, 34.130994], // 承晖门（正东·船尾，接东关大街）
  [118.780586, 34.130519], // 东南尖角
  [118.779544, 34.131231], // 东南南垣
  [118.778166, 34.132192], // 聚奎门（小南门）
  [118.776781, 34.132658], // 南垣中东段
  [118.774796, 34.133163], // 迎薰门（正南门，对南关厢）
  [118.773443, 34.133762], // 南垣中西段
  [118.771950, 34.134651], // 西南长直段
  [118.770655, 34.135583], // 西南收口弯
];

// 1766 清乾隆三十一年 重建大砖城（按 1921 实测轮廓外微扩重砌，周长约 3,042 m）
export const BOAT_CITY_WALL_1766: [number, number][] = [
  [118.769697, 34.136350],
  [118.770165, 34.137367],
  [118.770703, 34.138116],
  [118.772156, 34.137780],
  [118.773734, 34.137389],
  [118.775436, 34.137002],
  [118.776996, 34.136539],
  [118.778452, 34.135901],
  [118.779800, 34.135058],
  [118.780884, 34.134090],
  [118.781413, 34.132954],
  [118.781515, 34.131984],
  [118.781013, 34.130943],
  [118.780554, 34.130396],
  [118.779446, 34.131134],
  [118.778086, 34.132085],
  [118.776731, 34.132539],
  [118.774740, 34.133046],
  [118.773361, 34.133655],
  [118.771856, 34.134553],
  [118.770548, 34.135493],
];

// 1642 崇祯十五年 护城河环线（严格贴合 1921 实测西—北—东三面环城护城河，东西汇入前沭河）
export const BOAT_CITY_MOAT: [number, number][] = [
  [118.769568, 34.136332],
  [118.770046, 34.137412],
  [118.770673, 34.138221],
  [118.772193, 34.137883],
  [118.773770, 34.137493],
  [118.775475, 34.137105],
  [118.777048, 34.136637],
  [118.778522, 34.135992],
  [118.779887, 34.135138],
  [118.780994, 34.134147],
  [118.781540, 34.132980],
  [118.781644, 34.131966],
  [118.781133, 34.130900],
  [118.780526, 34.130291],
];

// 1921 实测《沭阳县城厢图》变宽船底护城河与东北大水泊水体面片（西窄、北船底显著展宽、东北程宅西侧形成宽阔大水泊，承晖门东兴桥处收束）
export const BOAT_CITY_MOAT_WATER_POLYGON: [number, number][] = [
  // 内岸（紧贴砖城外缘，由西入河口经北船底至东入河口）
  [118.76962, 34.13634],
  [118.77012, 34.13739],
  [118.77071, 34.13816],
  [118.77217, 34.13782],
  [118.77375, 34.13743],
  [118.77545, 34.13704],
  [118.77701, 34.13658],
  [118.77847, 34.13594],
  [118.77982, 34.13509],
  [118.78091, 34.13411],
  [118.78144, 34.13296],
  [118.78155, 34.13198],
  [118.78104, 34.13093],
  [118.78056, 34.13036],
  // 外岸（反向由东入河口经东兴桥收束口、程家大院西侧宽阔大水泊、船底宽阔水系返至西入河口）
  [118.78082, 34.13018],
  [118.78138, 34.13079],
  [118.78208, 34.13182],
  [118.78268, 34.13312],
  [118.78246, 34.13448],
  [118.78122, 34.13562],
  [118.77942, 34.13658],
  [118.77758, 34.13736],
  [118.77576, 34.13784],
  [118.77396, 34.13820],
  [118.77225, 34.13846],
  [118.77058, 34.13856],
  [118.76982, 34.13756],
  [118.76934, 34.13646],
];

// 大水泊彼岸「来佛庵」及程家凉亭渡船航线（与 3D 沙盘 1:1 呼应）
export const BOAT_CITY_LAIFOAN_FERRY = {
  templeName: '来佛庵',
  templeSubLabel: '程宅凉亭渡船彼岸',
  templeCoord: [118.7821, 34.1350] as [number, number],
  ferryPath: [
    [118.7822, 34.1320],
    [118.7823, 34.1335],
    [118.7821, 34.1348],
  ] as [number, number][],
  wideMoatLabelAt: [118.7764, 34.1375] as [number, number],
};

// 现代沭阳城区主干道街网参考（严格对齐高德 z=16/z=17 实景道路倾斜走向与东关大街遗迹轴线）
export const MODERN_URBAN_ROADS: RoadFeature[] = [
  {
    id: 'urban_chengnei',
    name: '西关大街 — 城内大街 — 东关大街（古主轴）',
    kind: 'urban-old',
    labelAt: [118.7772, 34.1331],
    path: [
      ...CHENGNEI_AXIS, // 西关大街（与穿城驿道共用锚点，严格同源）
      CROSS_STREET, // 城内大街十字街 / 沭阳总铺
      ...CHENGNEI_AXIS_EAST, // 至承晖门
      ...DONGGUAN_AXIS, // 东关大街实测段
      [118.78967, 34.12608], // 东关大街东段（沭中家属区）
      [118.7924, 34.1246],
    ],
  },
  {
    id: 'urban_dongguan',
    name: '东关大街（古东关街遗迹）',
    kind: 'urban-old',
    labelAt: [118.7864, 34.1281],
    path: [
      [118.78127, 34.13068], // 承晖门（上海北路交口）
      [118.78418, 34.12909],
      [118.78620, 34.12800], // 高德「东关大街」实标段
      [118.78775, 34.12718],
      [118.78967, 34.12608],
    ],
  },
  {
    id: 'urban_chaiyi',
    name: '柴沂路（西门界）',
    kind: 'urban-old',
    labelAt: [118.7686, 34.1326],
    path: [
      [118.7722, 34.1410],
      [118.7705, 34.1369], // 交城内大街·宣义门
      [118.77006, 34.13618], // 跨老沭河
      [118.76874, 34.13327], // 交南京西路
      [118.76753, 34.13043], // 柴沂南路交人民西路（X101）
      [118.7652, 34.1245],
      [118.7630, 34.1190],
    ],
  },
  {
    id: 'urban_beijing',
    name: '北京路（迎薰门纵轴）',
    kind: 'urban-old',
    labelAt: [118.7722, 34.1296],
    path: [
      [118.7764, 34.1388],
      [118.77454, 34.13436], // 交城内大街
      [118.774203, 34.133891], // 迎薰门高德实测POI
      [118.77402, 34.13340], // 跨老沭河（文峰桥）
      [118.7731, 34.1316], // 交南京路（金地商城）
      [118.7721, 34.1291], // 交人民中路（润玛广场）
      [118.7708, 34.1255], // 北京北路（汉庭酒店）
      [118.7685, 34.1194],
      [118.7652, 34.1100],
    ],
  },
  {
    id: 'urban_shanghai',
    name: '上海路（东门界）',
    kind: 'urban-old',
    labelAt: [118.7824, 34.1332],
    path: [
      [118.7848, 34.1385],
      [118.7832, 34.1345], // 青岛路小区西
      [118.78187, 34.13195], // 交公园西/东路
      [118.78127, 34.13068], // 交城内大街/东关大街·承晖门
      [118.78083, 34.13008], // 跨老沭河（东兴桥/长荣桥）
      [118.7798, 34.1291], // 交南京东路
      [118.77935, 34.12663], // 交人民中路（X101）
      [118.7782, 34.1210],
      [118.7768, 34.1140],
    ],
  },
  {
    id: 'urban_renmin',
    name: '人民中路（南关商业脊线）',
    kind: 'urban-main',
    labelAt: [118.7756, 34.1282],
    path: [
      [118.7625, 34.1322],
      [118.76753, 34.13043], // 交柴沂南路
      [118.7721, 34.1291], // 润玛广场（交北京北路）
      [118.7755, 34.1283], // 蓝天国际商贸城南（交沈阳路）
      [118.77935, 34.12663], // 交上海中路（中央城市广场）
      [118.78418, 34.1260], // 跨老沭河人民东路
      [118.7920, 34.1235],
    ],
  },
  {
    id: 'urban_shenzhen',
    name: '深圳路（在常州路北 · 34.119°N）',
    kind: 'urban-main',
    labelAt: [118.7845, 34.1198],
    path: [
      [118.7540, 34.1225],
      [118.7685, 34.1194], // 交北京中路
      [118.7782, 34.1194], // 交上海中路
      [118.7913, 34.1194], // 深圳东路49号高德实测点
      [118.8280, 34.1165],
    ],
  },
  {
    id: 'urban_suzhou',
    name: '苏州路（县行政中心 · 34.111°N）',
    kind: 'urban-main',
    labelAt: [118.7960, 34.1110],
    path: [
      [118.7560, 34.1104],
      [118.7778, 34.1105],
      [118.8043, 34.1106], // 沭阳县人民政府实测点
      [118.8420, 34.1110],
    ],
  },
  {
    id: 'urban_changzhou',
    name: '常州路（在深圳路南 · 34.109°N）',
    kind: 'urban-main',
    labelAt: [118.7845, 34.1082],
    path: [
      [118.7560, 34.1086],
      [118.7686, 34.1088], // 交北京南路
      [118.7776, 34.1088], // 交上海南路
      [118.7899, 34.1088], // 农商行常州路支行高德实测点
      [118.8260, 34.1090],
    ],
  },
  {
    id: 'urban_yingbin',
    name: '迎宾大道',
    kind: 'urban-main',
    labelAt: [118.8435, 34.1220],
    path: [
      [118.8432, 34.1620],
      [118.8434, 34.1320],
      [118.8436, 34.0921], // 梦溪植物园实测点
    ],
  },
];

export interface SuburbRampart2D {
  id: string;
  name: string;
  subLabel: string;
  labelAt: [number, number];
  polygon: [number, number][];
}

export interface HistoricLane2D {
  id: string;
  name: string;
  labelAt: [number, number];
  path: [number, number][];
  highlight?: boolean;
}

export interface MansionOutline2D {
  id: string;
  siteId: string;
  name: string;
  subLabel: string;
  labelAt: [number, number];
  /** 一组构成该宅院/官署平面分区的多边形（支持东西双院或三路+宗祠） */
  polygons: [number, number][][];
  /** 可选内部标志性街巷线（如吕府「王字街」十字内道、程家大院「东西通道」） */
  innerPaths?: [number, number][][];
}

/** 2D 船城微尺度：东西关夯土城墙（按 1921 实测《沭阳县城厢图》精修：西关规整斜方土圩、东关狭长锯齿棱堡且西侧临大水泊敞开；南关临水塘多水患未筑土圩） */
export const OLD_CITY_SUBURB_RAMPARTS: SuburbRampart2D[] = [
  {
    id: 'suburb_rampart_west',
    name: '西关闭合土圩',
    subLabel: '1921实测斜方土圩 · 民居与菜地',
    labelAt: [118.7674, 34.1404],
    polygon: [
      [118.76910, 34.13715],
      [118.76765, 34.13845],
      [118.76610, 34.13955],
      [118.76510, 34.14025],
      [118.76565, 34.14155],
      [118.76735, 34.14190],
      [118.76915, 34.14110],
      [118.77005, 34.13945],
      [118.76955, 34.13785],
    ],
  },
  {
    id: 'suburb_rampart_east',
    name: '东关狭长锯齿土圩',
    subLabel: '棱堡锯齿土圩 · 西临大水泊敞开',
    labelAt: [118.7864, 34.1283],
    polygon: [
      [118.7825, 34.1325],
      [118.7840, 34.1316],
      [118.7852, 34.1308],
      [118.7864, 34.1305],
      [118.7873, 34.1296],
      [118.7885, 34.1292],
      [118.7896, 34.1284],
      [118.7908, 34.1277],
      [118.7913, 34.1264],
      [118.7904, 34.1251],
      [118.7890, 34.1249],
      [118.7877, 34.1256],
      [118.7865, 34.1260],
      [118.7852, 34.1269],
      [118.7839, 34.1276],
      [118.7826, 34.1288],
      [118.7816, 34.1299],
    ],
  },
];

/** 2D 船城微尺度核心古街巷网（放大至船城尺度后清晰显现） */
export const OLD_CITY_HISTORIC_LANES: HistoricLane2D[] = [
  {
    id: 'lane_zhongwu',
    name: '忠武街（城内大街）',
    labelAt: [118.7764, 34.1336],
    highlight: true,
    path: [
      [118.7706, 34.1368],
      [118.7743, 34.1345],
      [118.7779, 34.1327],
      [118.7812, 34.1307],
    ],
  },
  {
    id: 'lane_silao',
    name: '四老爷巷',
    labelAt: [118.7767, 34.1345],
    path: [
      [118.7762, 34.1335],
      [118.7768, 34.1347],
      [118.7772, 34.1355],
    ],
  },
  {
    id: 'lane_dayuantou',
    name: '大元头巷',
    labelAt: [118.7798, 34.1328],
    path: [
      [118.7793, 34.1318],
      [118.7798, 34.1329],
      [118.7803, 34.1339],
    ],
  },
  {
    id: 'lane_houjie',
    name: '城内后街（公园路）',
    labelAt: [118.7772, 34.1356],
    path: [
      [118.7734, 34.1369],
      [118.7766, 34.1358],
      [118.7796, 34.1345],
    ],
  },
  {
    id: 'lane_dongchengmenkou',
    name: '东城门口街道',
    labelAt: [118.7810, 34.1308],
    path: [
      [118.7808, 34.1301],
      [118.7811, 34.1310],
      [118.7814, 34.1319],
    ],
  },
  {
    id: 'lane_tuqiaokou',
    name: '屠桥口巷',
    labelAt: [118.7830, 34.1303],
    path: [
      [118.7826, 34.1294],
      [118.7830, 34.1304],
      [118.7833, 34.1314],
    ],
  },
];

/** 2D 船城微尺度核心院落平面轮廓（与 3D 沙盘三大精细地标群一一对应，可点选直达档案） */
export const OLD_CITY_MANSION_OUTLINES: MansionOutline2D[] = [
  {
    id: 'mansion_yamen',
    siteId: 'relic_xianshu',
    name: '清代沭阳县署',
    subLabel: '大门三间 · 中堂五间 · 左右书房',
    labelAt: [118.7746, 34.1352],
    polygons: [
      [
        [118.7740, 34.1357],
        [118.7751, 34.1354],
        [118.7750, 34.1345],
        [118.7739, 34.1348],
      ],
    ],
  },
  {
    id: 'mansion_lyufu',
    siteId: 'relic_lyufu',
    name: '吕府 · 王字街',
    subLabel: '东西双大院 · 门口八棵槐',
    labelAt: [118.7782, 34.1342],
    polygons: [
      // 西大院
      [
        [118.7773, 34.1349],
        [118.7780, 34.1346],
        [118.7778, 34.1337],
        [118.7771, 34.1340],
      ],
      // 东大院
      [
        [118.7783, 34.1345],
        [118.7791, 34.1342],
        [118.7789, 34.1333],
        [118.7781, 34.1336],
      ],
    ],
    innerPaths: [
      // 「王」字中央南北纵街
      [
        [118.7782, 34.1349],
        [118.7780, 34.1334],
      ],
      // 「王」字中腰东西横道
      [
        [118.7771, 34.1344],
        [118.7791, 34.1338],
      ],
    ],
  },
  {
    id: 'mansion_chengjia',
    siteId: 'relic_chengjia',
    name: '东关程家大院（老县招待所）',
    subLabel: '西挨大水泊 · 凉亭渡来佛庵 · 十一间转厢楼',
    labelAt: [118.7827, 34.1308],
    polygons: [
      // 主体西/中/东三院七道天井（今老县招待所旧址，南临东关大街、西侧紧挨东北宽阔大水泊）
      [
        [118.7820, 34.1312],
        [118.7834, 34.1306],
        [118.7830, 34.1297],
        [118.7816, 34.1303],
      ],
      // 北跨东西向道路：水泊凉厅六角亭（渡对岸来佛庵）、大戏院、御赐程氏祠堂（蝴蝶厅）、荷花池与骡马厩
      [
        [118.7822, 34.1320],
        [118.7837, 34.1314],
        [118.7835, 34.1308],
        [118.7821, 34.1314],
      ],
    ],
    innerPaths: [
      // 东西向道路（分隔大院后门与北侧程氏祠堂）
      [
        [118.7819, 34.1313],
        [118.7836, 34.1307],
      ],
    ],
  },
];

// 宋江1121年宣和三年行军路线
export const SONG_JIANG_PATH: [number, number][] = [
  [118.18, 33.96],
  [118.7746, 34.1351],
  [118.820, 34.320],
  [119.16, 34.59],
];

/* ==================== 5. 全量历史、船城、六街道与县志人文标点库 ==================== */
export const MODERN_SUBDISTRICT_IDS = [
  'sub_shucheng',
  'sub_mengxi',
  'sub_nanhu',
  'sub_shizi',
  'sub_qixiong',
  'sub_zhangji',
];

export const CULTURAL_LANDMARK_IDS = [
  'cult_yuji',
  'cult_shenkuo',
  'cult_yuanmei',
  'cult_hujiahuayuan',
  'cult_wuyinxian',
  'cult_liu_li',
  'cult_machang',
  'cult_xinhe',
  'cult_qingyihu',
  'cult_hanshan',
  'relic_longwangmiao',
  'relic_chuwangmiao',
  'relic_dongyuemiao',
  'relic_taishanxinggong',
  'relic_sanguanmiao',
];

export const BOAT_CITY_SITE_IDS = [
  'gate_chenghui',
  'gate_xuanyi',
  'gate_yingxun',
  'gate_jukui',
  'relic_xianshu',
  'relic_lyufu',
  'relic_dachengdian',
  'relic_chenghuangmiao',
  'relic_shejitan',
  'relic_shanchuantan',
  'relic_yilitan',
  'relic_qingyuan',
  'relic_guandi',
  'relic_bala',
  'relic_kuixinglou',
  'relic_wenfengta',
  'relic_zhaode',
  'relic_ziyangguan',
  'relic_qingzhensi',
  'relic_chengbei',
  'relic_wenfeng',
  'relic_dongxing',
  'relic_chengjia',
  'relic_xiguan',
  'relic_silao',
  'relic_1987',
];

/**
 * 治所沿革模式下的时代登场年份表（用于书卷翻动时按朝代动态显隐代表人物与古建筑，杜绝历史“穿越”）。
 * 规则：在「治所沿革」模式下，某点位仅当 currentEra.endYear >= SITE_APPEAR_YEAR[id] 时显现。
 */
export const SITE_APPEAR_YEAR: Record<string, number> = {
  // 代表人物与人文古迹
  cult_hanshan: -9999, // 自然山丘，历代常驻
  cult_yuji: -202, // 秦末楚汉（前202年）
  cult_shenkuo: 1054, // 北宋至和元年（1054年）沈括任沭阳主簿
  cult_yuanmei: 1745, // 清乾隆十年（1745年）袁枚知沭阳县
  cult_hujiahuayuan: 1750, // 明嘉靖胡琏始建、清康熙胡简敬扩建新河周圈胡家花园（见 SY-C-08 / SY-L-13 / ERR-07）
  cult_liu_li: 1840, // 清道光至光绪年间刘清韵、李映庚
  cult_wuyinxian: 1900, // 1900年吴印咸生于沭城
  cult_machang: 1930, // 1930年马厂五一游行
  cult_xinhe: 1930, // 1930年新河暴动
  cult_qingyihu: 1941, // 抗日战争青伊湖口头庄保卫战
  // 老城重要古建筑与城垣（供沿革至对应朝代时同步显现）
  relic_ziyangguan: 1000, // 宋代始建紫阳观（沭阳八景“紫阳夕照”）
  relic_chuwangmiao: -100, // 汉时建楚王庙（东北六十里韩山下，明永乐九年重修）
  relic_dongyuemiao: 1300, // 元建阴平东岳庙等四处
  relic_chenghuangmiao: 1368, // 明洪武初定制沭阳城隍庙（治南半里）
  relic_shejitan: 1368, // 明洪武初定制社稷坛（治西三里）
  relic_shanchuantan: 1368, // 明洪武初定制风云雷雨山川坛（治西南半里）
  relic_yilitan: 1376, // 明洪武九年（1376）知县陈本立建邑厉坛
  relic_dachengdian: 1370, // 明洪武三年（1370）冯益草创县学文庙大成殿
  relic_xianshu: 1370, // 明初复建县署
  relic_taishanxinggong: 1400, // 治北九十里处泰山行宫
  relic_qingyuan: 1500, // 治西六十余步清源真君庙
  relic_guandi: 1500, // 城内东北草巷口街北关帝庙
  relic_bala: 1500, // 𧈢蜡庙（八蜡庙）
  relic_longwangmiao: 1500, // 治西五里张家沟龙王庙
  relic_sanguanmiao: 1607, // 三官庙（明万历三十五年三官殿铁钟等）
  gate_yingxun: 1512, // 明正德七年（1512）筑城开四门
  gate_chenghui: 1512,
  gate_xuanyi: 1512,
  gate_jukui: 1512,
  relic_wenfengta: 1616, // 明万历砖城巽位文峰塔
  relic_zhaode: 1660, // 清初怀文书院与文脉群
  relic_lyufu: 1665, // 清康熙初年始建吕府（王字街东西双大院）
  relic_kuixinglou: 1700, // 清代文庙东南隅奎星楼
  relic_chengjia: 1860, // 清中晚期—民初东关首富程震泰·程家大院
  relic_qingzhensi: 1908, // 清光绪三十四年（1908）沭阳清真寺
};

export const HISTORICAL_SITES: Record<string, HistoricalSite> = {
  /* ---- 历代治所 ---- */
  site_zhongcheng: {
    id: 'site_zhongcheng',
    name: '建陵城（古中城）',
    shortName: '建陵·古中城',
    category: 'ancient-capital',
    coord: [118.60, 34.26],
    precision: 'approximate',
    radius: 3800,
    eraLabel: '春秋—汉',
    modernRef: '今县城西北方位考据区（涉及潼阳镇西北至建陵山一带，推算位置，待实地核对）',
    intro:
      '春秋鲁成公九年（前582）筑中城邑于今县城西北；西汉景帝封卫缩（百科作卫绾）为建陵侯、宣帝封鲁孝王子于建陵；东汉置建陵县，北魏正光五年（524）裴邃克建陵城后省。历来为沭阳沿革争议焦点。',
    citations: [
      {
        type: 'official',
        tag: '当代官方沿革口径',
        book: '1997版《沭阳县志》 & 2013版新志',
        quote: '春秋末为鲁国南境（鲁成公九年“前582”建中城邑于今县城西北）。',
        note: '为当代县志与政府官网沿革所采用；学界另有曲阜内城说。',
        pageRef: '建置区划 92 / PDF 126',
      },
      {
        type: 'early',
        tag: '最早官方记忆',
        book: '康熙《沭阳县志》（1674，四卷）',
        quote: '春秋沭地系于「郯子之国」，不提「属鲁」。',
        note: '现存最早官修沭阳志书，治学审慎，用作历史记忆底线坐标。',
      },
      {
        type: 'pro',
        tag: '沭阳说中坚',
        book: '顾祖禹《读史方舆纪要》（卷二十二）',
        quote: '建陵城在县西北……亦曰中城，属鲁。',
        note: '将汉建陵城与春秋鲁中城合二为一，力挺沭阳说。',
      },
      {
        type: 'dissent',
        tag: '学术反对派',
        book: '江永《春秋地理考实》（清）',
        quote: '鲁国疆域当不能至此，中城应为曲阜内城。',
        note: '从春秋地理疆域与控制半径提出有力质疑。',
      },
    ],
    arts: '民国《重修沭阳县志》（1918）论「中城」最详，分见于沿革、古迹、官师、诗、赋五处，为地方舆地考据与古迹题咏的集大成文献。',
  },
  site_houqiu: {
    id: 'site_houqiu',
    name: '厚丘故城（厚镇）',
    shortName: '厚丘故城',
    category: 'ancient-capital',
    coord: [118.79, 34.30],
    precision: 'approximate',
    radius: 3000,
    eraLabel: '西汉—唐初',
    modernRef: '今桑墟镇厚邱村一带（原茆圩乡厚镇村，2021年茆圩乡并入桑墟镇；文献方位推算，待实地核对）',
    intro:
      '西汉武帝时始置厚丘县，属东海郡，县治厚镇，标志沭阳两千余年建县史的开端。南朝宋元嘉四年（427）省厚丘，唐武德初复置，武德八年（625）最终并入沭阳。旧志称此后街道屋宇荡然无存，仅存土墩废墟与一对石狮。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志古治所条',
        book: '1997版《沭阳县志·建置区划》',
        quote: '厚镇，厚邱县治所，位于县北圩乡厚镇村南500米处……唐武德八年（625）撤入沭阳，此后仅剩土墩废墟、一对石狮。',
        note: '提供明确的今乡土方位线索；县志所称「县北圩乡」即原茆圩乡，2021年并入桑墟镇。',
        pageRef: '建置区划 100 / PDF 134',
      },
      {
        type: 'pro',
        tag: '舆地参证',
        book: '顾祖禹《读史方舆纪要》（卷二十二）',
        quote: '厚丘城，在县北四十六里。汉县，属东海郡。',
        note: '杜预注《左传》亦以「厚丘县西南有中城」互为地理坐标参照。',
      },
    ],
    arts: '乾隆知县钱汝恭建「厚邱书院」以造士，厚丘之名在明清文教碑刻与诗赋中绵延不绝。',
  },
  site_yinping: {
    id: 'site_yinping',
    name: '阴平故城',
    shortName: '阴平故城',
    category: 'ancient-capital',
    coord: [118.626, 34.269],
    precision: 'approximate',
    radius: 2200,
    eraLabel: '西汉—西晋',
    modernRef: '205国道阴平街一带（今潼阳镇政府驻地，原阴平乡；马陵山余脉岗岭带，推算位置待核对）',
    intro:
      '西汉成帝封楚孝王子为阴平侯，东汉废侯国置阴平县，三国魏属东海国；西晋武帝裁阴平县，封名臣鲁芝于阴平，县变为采邑。2000年阴平乡改称潼阳镇。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志古治所条',
        book: '1997版《沭阳县志·治所简介》',
        quote: '阴平城：阴平县治所，现位于205国道线上，阴平乡政府驻地。',
        note: '境内岗岭地势较高，以阴平花生著称。',
        pageRef: '建置区划 100 / PDF 134',
      },
    ],
    arts: '西晋鲁芝受封阴平以清廉忠贞著称，历代地方志人物与古迹篇屡加称颂。',
  },
  site_tongxian: {
    id: 'site_tongxian',
    name: '潼县故城（僮县）',
    shortName: '潼县故城',
    category: 'ancient-capital',
    coord: [118.77, 34.08],
    precision: 'approximate',
    radius: 1800,
    eraLabel: '南朝·宋—梁',
    modernRef: '古县南约六里方位示意（注意区分：此乃刘宋侨置僮县，非今县西潼阳镇）',
    intro:
      '南朝宋元嘉四年（427）省厚丘，另置僮县（侨县），大明四年改属南彭城郡；南朝梁天监五年（506）废僮县置僮阳郡，反映南北朝淮北战乱频仍下的行政南移与侨置格局。',
    citations: [
      {
        type: 'pro',
        tag: '舆地考据',
        book: '顾祖禹《读史方舆纪要》',
        quote: '潼县城，县南六里。刘宋置。',
        note: '需特别辨析：古潼县在城南，而2000年改名的现代潼阳镇位于县西原阴平一带。',
      },
      {
        type: 'gazetteer',
        tag: '县志沿革',
        book: '1997版《沭阳县志·建置沿革》',
        quote: '南朝·宋元嘉四年（427）省厚丘，另置僮县（侨县）；梁天监五年（506）废僮县置僮阳郡。',
        note: '僮阳郡即东魏「沭阳郡」的直接前身。',
        pageRef: '建置区划 92 / PDF 126',
      },
    ],
    arts: '南北朝时期江淮之间侨置州郡林立，僮县与僮阳郡成为串联汉厚丘与北周沭阳的关键制度过渡。',
  },
  site_xiacheng: {
    id: 'site_xiacheng',
    name: '下城废县',
    shortName: '下城废县',
    category: 'ancient-capital',
    coord: [118.772, 34.102],
    precision: 'approximate',
    radius: 1500,
    eraLabel: '东魏—唐初',
    modernRef: '古县南约三里方位示意（推算位置，待实地核对）',
    intro:
      '东魏武定七年（549）改僮阳郡为沭阳郡，同时兼置下城、临渣、服武、怀文四县。唐初省下城并入沭阳，是怀文建县前后的重要过渡属县。',
    citations: [
      {
        type: 'pro',
        tag: '舆地考据',
        book: '顾祖禹《读史方舆纪要》',
        quote: '下城废县，县南三里，东魏置，后废。',
        note: '与怀文、临渣、服武共构东魏沭阳郡四县格局。',
      },
    ],
    arts: '民国《重修沭阳县志》古迹条存录下城遗韵，可与东魏沭阳郡建制史互证。',
  },
  site_huaiwen_old: {
    id: 'site_huaiwen_old',
    name: '怀文故城',
    shortName: '怀文故城',
    category: 'ancient-capital',
    coord: [118.764, 34.122],
    precision: 'approximate',
    radius: 900,
    eraLabel: '东魏549—隋583',
    modernRef: '今沭阳县城西南约一公里处（推算位置，待实地核对）',
    intro:
      '始建于东魏孝静帝武定七年（549），为怀文县治所；北周建德七年（578，一作建德六年577）改怀文县为「沭阳县」；隋开皇三年（583）废沭阳郡、县治迁入郡治（今沭城），怀文城遂废。清道光二十二年（1842）因洪水淤垫，仅残存古井两口。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志古治所条',
        book: '1997版《沭阳县志·治所简介》',
        quote: '怀文故城：县城西南约一公里，始建于东魏孝静帝武定七年（549）……道光二十二年（1842）因洪水泛滥淤垫，仅残存古井两口。',
        note: '「怀文」之名后来延续于县城内「怀文书院」及当代学校命名。',
        pageRef: '建置区划 100 / PDF 134',
      },
    ],
    arts: '城虽淤于道光水患，然「怀文」文脉长存——旧城怀文书院即承此古县名而来。',
  },
  site_shucheng: {
    id: 'site_shucheng',
    name: '沭城（今沭城街道·千年县治）',
    shortName: '沭城 · 今县治',
    category: 'capital',
    coord: [118.7746, 34.1351],
    precision: 'exact',
    radius: 0,
    eraLabel: '隋开皇至今（逾1440年）',
    modernRef: '今宿迁市沭阳县沭城街道核心区（古主街贯通东西，分东关大街、城内大街、西关大街三段；城内大街现指西起柴沂北路、东至上海北路，2023年获评江苏省省级地名文化遗产）',
    intro:
      '老沭城以一条东西贯通主街为脊梁，分东关大街、城内大街、西关大街三段。隋开皇年间县治迁此，逾千年稳居老沭河北岸。明正德七年（1512）始筑土城，万历间建成船形砖城（东承晖、西宣义、南迎薰、小南聚奎，无北门），城内外昔有文峰塔、大成殿、怀文书院，骡马街、东关口、鱼市口、三和公药店、染坊槽坊林立，一直为全县政治、经济与文化中心。',
    citations: [
      {
        type: 'official',
        tag: '省级地名文化遗产',
        book: '江苏省省级地名文化遗产（2023）· 城内大街',
        quote: '沭城主街道分东关大街、城内大街、西关大街三部分；城内大街现指东至上海北路、西至柴沂北路路段，青砖小瓦、石板铺地，一直是全县政治、经济和文化中心。',
        note: '「沭阳」县名自北周建德七年（578）定名，沿用逾1440年未改。',
      },
      {
        type: 'gazetteer',
        tag: '县志城池纪要',
        book: '1997版《沭阳县志·建置区划》',
        quote: '明正德七年（1512）知县易瓒始筑土城……万历四十四年（1616）知县杜从心建成砖城。',
        note: '城内昔有大成殿、文峰塔、怀文书院、招德寺、关帝庙、城北公园等古迹。',
        pageRef: '建置区划 101 / PDF 135',
      },
    ],
    arts: '清乾隆时诗人袁枚任沭阳知县，于老县衙（今紫藤花园内）手植紫藤留芳后世；明知县杜从心吟咏船城：「而今连堡三门外，一路围墙似航船。」',
  },

  /* ---- 明清「船城」城门、古桥与巷陌古迹 ---- */
  gate_chenghui: {
    id: 'gate_chenghui',
    name: '承晖门（正东门）',
    shortName: '承晖门 · 正东',
    category: 'gate',
    coord: [118.78127, 34.13068],
    precision: 'approximate',
    radius: 75,
    eraLabel: '明万历—民国（船尾东门）',
    modernRef: '城内大街东首与上海北路交汇处（按高德 z=16/z=17 实景路网对齐，118.78127°E, 34.13068°N；向东南直出即高德现存「东关大街」遗迹，西南约80米跨老沭河为东兴桥/今长荣桥）',
    intro:
      '沭城正东门，取「迎接朝阳」之意，形似巨船船尾。清光绪二十八年（1902）知县高振声募捐重建承晖门楼，用钱950千560文。出东门直通今高德仍存的东关大街（古东关街遗迹），旁临跨前沭河的东兴桥（今长荣桥），旧时骡马街、东关口、上寺庙熙攘非凡。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志城池',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '正东承晖门……东新桥（亦作东兴桥）位于承晖门（正东门）外。',
        note: '老民谣云：「东关城楼往东眺，东边就是上寺庙。」',
        pageRef: '城建 185、192 / PDF 219、226',
      },
    ],
    arts: '近现代摄影大师吴印咸曾于1923年拍摄沭城承晖门与《晓市》珍贵老影像，定格东关晨景。',
  },
  gate_xuanyi: {
    id: 'gate_xuanyi',
    name: '宣义门（正西门）',
    shortName: '宣义门 · 正西',
    category: 'gate',
    coord: [118.7705, 34.1369],
    precision: 'approximate',
    radius: 75,
    eraLabel: '明万历—民国（船头西门）',
    modernRef: '城内大街西首与柴沂北路交汇处、老沭河北岸（按高德 z=16 实景路网对齐，118.7705°E, 34.1369°N）',
    intro:
      '沭城正西门，取「宣扬道德礼义」之意。康熙末至乾隆初水患频仍、城墙大部倾覆时，唯西门券洞一度残存。光绪二十八年（1902）募捐重建宣义门楼，耗钱1157千687文。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志街道',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '正西宣义门；西城门位于今敬老院处。',
        note: '明正德七年（1512）易瓒始筑土城即起于西关柴沂路一带，紧邻前沭河/环城河。',
        pageRef: '城建 185–186 / PDF 219–220',
      },
    ],
    arts: '老民谣传唱：「东关到西关，十里不转弯」，道尽船城沿西北—东南轴线贯通西关、城内大街与东关大街的格局。',
  },
  gate_yingxun: {
    id: 'gate_yingxun',
    name: '迎薰门（正南门）',
    shortName: '迎薰门 · 正南',
    category: 'gate',
    coord: [118.774203, 34.133891],
    precision: 'exact',
    radius: 60,
    eraLabel: '明万历—1903 / 2019 实址复建',
    modernRef: '北京北路与扬州路交汇处、城内大街南侧约65米、文峰桥北侧老沭河北岸（2019年实址复建，高德地图 z=17 官方实标 POI：118.774203°E, 34.133891°N，北望城内紫藤花园旧县署）',
    intro:
      '沭城正南门，取「薰风自南至」之意。康熙七年（1668）郯城8.5级大地震波及沭阳，南城墙塌半、垛堞全毁；光绪二十九年（1903）知县叶元鋆因门楼倾危拆除。2019年沭阳在城内大街与北京北路交汇处、老沭河北岸复建迎薰门景观以续船城记忆。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志城池与桥梁',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '正南迎薰门；文峰桥崇祯四年改木桥，名迎薰桥。',
        note: '出迎薰门跨前沭河即达南关荡，为旧时南来入城正途。',
        pageRef: '城建 185、192 / PDF 219、226',
      },
    ],
    arts: '南门外前沭河水波映照城楼，与西侧紫藤花园袁枚手植藤咫尺相望。',
  },
  gate_jukui: {
    id: 'gate_jukui',
    name: '聚奎门（小南门）',
    shortName: '聚奎门 · 小南',
    category: 'gate',
    coord: [118.7774, 34.1322],
    precision: 'approximate',
    radius: 80,
    eraLabel: '明万历—1892（无北门而增设）',
    modernRef: '城内大街南侧扬州路沿线、迎薰门向东南沿老沭河北岸约350米（已拆旧址，按高德老沭河岸线推算约 118.7774°E, 34.1322°N）',
    intro:
      '小南门，寓意「魁星聚集、文运昌盛」。因沭城形似航船、北垣为船底，若设北门恐「漏水」，故不设北门而于正南门东侧数十步增开聚奎门凑成四门。光绪十八年（1892）夏风雨倾圮拆除，光绪二十八年修城时亦未复建。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志城池',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '小南门聚奎门；黄香店巷，位于聚奎门（即小南门）东；光绪十八年门楼倾圮遂拆。',
        note: '「无北门、双南门」构成沭阳「船城」城建史最独特的空间形制。',
        pageRef: '城建 185–186 / PDF 219–220',
      },
    ],
    arts: '「聚奎」寄托古邑科举兴文之望，明清两代沭阳共出进士十人。',
  },
  relic_xianshu: {
    id: 'relic_xianshu',
    name: '旧县署遗址 · 紫藤花园（袁枚手植藤）',
    shortName: '旧县署·紫藤花园',
    category: 'wall-relic',
    coord: [118.7746, 34.1351],
    precision: 'exact',
    radius: 80,
    eraLabel: '明清县治中枢',
    modernRef: '今沭城街道紫藤花园小区（城内大街155号北侧、公园西路南侧）',
    intro:
      '明清沭阳县衙所在，位于老城中轴偏北、坐北朝南。清代县衙严守官署规制：大门三间、仪门三间（东侧附设土地祠）与戒石坊、东西六房廊庑、高台之上中堂（大堂）五间带卷棚抱厦与左右书房各一间，后接二堂内宅及近侧马神庙。清乾隆八年（1743）诗人袁枚任沭阳知县，明断案狱、劝学兴农，并于署内亲手栽植紫藤（今称「袁枚手植藤 / 袁公藤」，宿迁市重点文物保护单位）。民国及建国初期沿用为县政府大院，后改建为「紫藤花园」住宅小区。',
    anecdote:
      '清乾隆八年（1743）二十八岁的袁枚赴任沭阳知县，坐堂听讼不事严刑、轻徭劝农，并于县衙院内手植紫藤。历经二百八十余载风雨，老藤至今在城内大街155号北侧紫藤花园小区盘龙绕梁，与南侧复建的迎薰门咫尺相望。',
    gazetteerLink: {
      tab: 'monuments',
      itemId: 'mon_xianshu',
      label: '深入考据：清代县衙与袁公藤',
    },
    citations: [
      {
        type: 'gazetteer',
        tag: '县志文物与城建',
        book: '1997版《沭阳县志·文物/建置》',
        quote: '清代袁枚手植紫藤……民国时期县府一直驻此。',
        note: '1948年春沭阳解放后民主政府从农村迁入沭城，老县政府大院原址后开发为紫藤花园小区。',
        pageRef: '文物 PDF 16 / 建置 101',
      },
    ],
    arts: '袁枚任内多有咏沭阳诗作，县署紫藤至今盘龙绕梁，与南侧复建的迎薰门咫尺相望。',
  },
  relic_lyufu: {
    id: 'relic_lyufu',
    name: '吕府遗址 · 王字街双大院',
    shortName: '吕府·王字街',
    category: 'wall-relic',
    coord: [118.7782, 34.1342],
    precision: 'approximate',
    radius: 120,
    eraLabel: '清康熙—乾隆 · 一门三知府望族府第',
    modernRef:
      '城内大街（旧忠武街）中东段北侧至城北公园南侧（四至：南临城内大街、北接公园路/城内后街、西至四老爷巷、东抵大元头巷，文献与1921城厢图综合推断）',
    intro:
      '清代沭阳显赫望族吕氏家族（「一门三知府」吕又祥、吕昌际、吕士淑）府第。康熙初年始建于忠武街，分东大院、西大院两座多进四合院；两府间十字青石街贯通府前城内大街与府后城内后街，俯瞰形似「王」字，俗称「王字街」。后花园演变为今城北公园，东大院南段旧曾作沭城粮所。',
    anecdote:
      '民间广传顺口溜「家住王字街，门口八棵槐，王字添一点」及「刘墉微服私访王字街」佳话——「一点」即指吕家出资在东大院南侧老城墙根移建的魁星楼，寄寓平衡文运与宅威之意。',
    citations: [
      {
        type: 'pro',
        tag: '民国地图四至与地方史志',
        book: '民国《沭阳地图》及《沭阳吕氏家谱》地方文史考',
        quote: '南临城内大街（忠武街），东至大元头巷，西至四老爷巷，北接公园路（后花园即城北公园）。',
        note: '具体建筑原址经近代城区改造已不存，方位系据四至古巷与1921实测城厢图街廓综合推算。',
      },
    ],
    arts: '一门三知府以「爱民、惜民、怜民」家训传世，与城北公园、城内大街共成老沭城望族记忆。',
  },
  relic_dachengdian: {
    id: 'relic_dachengdian',
    name: '沭阳文庙与儒学（大成殿旧址）',
    shortName: '文庙·儒学旧址',
    category: 'wall-relic',
    coord: [118.7779, 34.1329],
    precision: 'approximate',
    radius: 110,
    eraLabel: '明洪武三年（1370）草创 · 前庙后学礼制中枢',
    modernRef: '城内大街与四老巷交汇处东侧（扬州路北侧、老沭河北岸、聚奎门北侧一带，1948建陵小学旧址）',
    intro:
      '明清时期「庙学合一」，严格遵循「前庙后学、左庙右社」格局——中轴前部为大成殿（文庙主体，戟门左右分设名宦祠与乡贤祠），其后为明伦堂（讲学之所），东西两侧分设教谕署与训导署。据县志载：原在沭河南岸，洪武三年（1370）冯益草创，洪武八年马希颜（《职方典》作冯希颜）初修，天顺元年孙忱、正德七年易瓒相继修葺；嘉靖四年（1525）蒋旸迁入城内聚奎门北，万历三十三年（1605）教谕萧鸣盛复迁回城南故址（位于县治东南方，契合「左庙」）；顺治十年王国泰增魁星楼，康熙七年地震倾圮，康熙十二年（1673）知县张奇抱鼎建（胡简敬撰《重修儒学碑记》），清道光十一年程开聚等捐资重修。1948年秋沭阳县立建陵小学（今江苏省沭阳实验小学前身）曾迁入四老巷东旁原学宫旧址办学，1951年迁往公园西路。',
    anecdote:
      '明清两代沭阳学宫历经「城南旧址—迁入城内—复归城南」迁建；1948年建陵小学借四老巷东旁原大成殿、明伦堂旧址弦歌续响，今已拆改为老城区民居与沿街商铺。',
    gazetteerLink: {
      tab: 'monuments',
      itemId: 'mon_dachengdian',
      label: '深入考据：沭阳文庙大成殿',
    },
    citations: [
      {
        type: 'official',
        tag: '省级地名文化遗产',
        book: '江苏省省级地名文化遗产（2023）· 城内大街',
        quote: '万历年间筑砖城，东有承晖门、西有宣义门、南有迎薰门，另有文峰塔、大成殿等建筑。',
        note: '大成殿与怀文书院共同构成老沭城东半部的文教礼制中心。',
      },
    ],
    arts: '青砖小瓦映泮池，春秋弦歌与城内大街市声相闻数百年。',
  },
  relic_wenfengta: {
    id: 'relic_wenfengta',
    name: '文峰塔旧址（巽位风水塔）',
    shortName: '文峰塔旧址',
    category: 'wall-relic',
    coord: [118.7776, 34.1312],
    precision: 'approximate',
    radius: 130,
    eraLabel: '明清科举文运地标',
    modernRef: '老城东南巽位、迎薰门外文峰桥东南老沭河南岸一带（按明清县城巽位立塔礼制推算旧址）',
    intro:
      '明清州县按堪舆「东南巽位属文昌」之制，在船城东南、老沭河南岸临文峰桥一带建文峰塔（亦呼文笔塔），与小南门「聚奎门」、迎薰门外「文峰桥」遥相呼应，寄寓邑人科举登第、文运昌隆之愿。',
    anecdote:
      '旧时沭城地势低洼、水网纵横，先人既因城形似船而「不设北门防漏水」，又于城东南巽位筑文峰塔作「航船桅杆」兼镇水兴文。每当晨雾漫过前沭河，文峰塔影落于南关荡水面，为旧沭阳城南一绝。',
    gazetteerLink: {
      tab: 'monuments',
      itemId: 'mon_wenfengta',
      label: '深入考据：文峰塔与船城风水格局',
    },
    citations: [
      {
        type: 'official',
        tag: '省级地名文化遗产',
        book: '江苏省省级地名文化遗产（2023）· 城内大街',
        quote: '东有承晖门、西有宣义门、南有迎薰门，另有文峰塔、大成殿等建筑。',
        note: '文峰桥（明永乐四年建，原名紫阳桥）后更名「文峰桥」，正因遥望文峰塔而得名。',
      },
    ],
    arts: '塔影映沭水，桥名传文峰，虽古塔久圮，而「文峰」之名永镌沭城地理记忆。',
  },
  relic_zhaode: {
    id: 'relic_zhaode',
    name: '怀文书院 · 关帝庙 · 招德寺文脉群',
    shortName: '怀文书院·旧古建',
    category: 'wall-relic',
    coord: [118.7794, 34.1327],
    precision: 'approximate',
    radius: 140,
    eraLabel: '明清城内古建',
    modernRef: '旧城城内大街东段北侧、城中城与公园西路片区（招德寺旧址另见城东虞姬生态园一带）',
    intro:
      '《沭阳县志》载城区古建筑有「怀文书院、招德寺、关帝庙、城北公园等」。康熙七年（1668）郯城8.5级大地震波及沭阳，据专题资料载古刹招德寺等古迹毁损严重；怀文书院承东魏古县名，培养清代士子。',
    anecdote:
      '怀文书院之名直承东魏武定七年（549）「怀文县」古名；乾隆年间知县钱汝恭又于邑中增设厚邱书院。清末科举废除后，怀文书院转为新式学堂，延续了沭阳近一千五百年的「怀文」文脉。',
    gazetteerLink: {
      tab: 'monuments',
      itemId: 'mon_huaiwen',
      label: '深入考据：怀文书院与旧城古建',
    },
    citations: [
      {
        type: 'gazetteer',
        tag: '县志城中古建',
        book: '1997版《沭阳县志·建置区划》',
        quote: '城区古建筑：怀文书院、招德寺、关帝庙、城北公园等。',
        note: '反映明清县城文教、礼制与宗教空间结构。',
        pageRef: '建置区划 101 / PDF 135',
      },
    ],
    arts: '城内又有乾隆间钱汝恭所建「厚邱书院」，与怀文书院共续古邑文脉。',
  },
  relic_chengbei: {
    id: 'relic_chengbei',
    name: '城北公园',
    shortName: '城北公园',
    category: 'wall-relic',
    coord: [118.7779, 34.1359],
    precision: 'exact',
    radius: 0,
    eraLabel: '民国9年（1920）始建',
    modernRef: '今沭阳县城北公园（高德 z=16/z=17 实景湖畔绿地正中：118.7779°E, 34.1359°N，位于船城北垣内侧，县志称「城内唯一园林」）',
    intro:
      '始建于民国9年（1920），曾名人民公园，1983年末恢复原名「城北公园」，是旧城内唯一保存至今的传统公共园林，贴近昔日「船城」北垣防洪高地。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志园林',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '城北公园为城内唯一园林，始建于民国9年（1920）；1983年末，人民公园恢复原名城北公园。',
        note: '今为市民休闲寻古胜地。',
        pageRef: '城建 185、192 / PDF 219、226',
      },
    ],
    arts: '北垣地势较高，明隆庆五年河决淹城时北部少淹，后演变为今日城北园林。',
  },
  relic_wenfeng: {
    id: 'relic_wenfeng',
    name: '文峰桥（旧名紫阳桥 / 迎薰桥）',
    shortName: '文峰桥',
    category: 'wall-relic',
    coord: [118.77402, 34.13340],
    precision: 'exact',
    radius: 60,
    eraLabel: '明永乐四年（1406）始建',
    modernRef: '旧城正南门迎薰门外，北京北路跨老沭河桥（高德 z=17 实测桥位：118.77402°E, 34.13340°N）',
    intro:
      '明永乐四年（1406）建，原名紫阳桥，崇祯四年改木桥名迎薰桥，后称文峰桥，扼南门出入咽喉，连南关荡古道。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志桥梁',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '文峰桥明永乐四年（1406）建，原位于南门外，跨前沭河，旧名紫阳桥。',
        note: '见证六百余年城河交通变迁。',
        pageRef: '城建 192 / PDF 226',
      },
    ],
    arts: '老民谣记南门水系风貌：「屎河埃，四老巷，河南边是南关荡。」',
  },
  relic_dongxing: {
    id: 'relic_dongxing',
    name: '东兴桥（东新桥 · 今长荣桥）',
    shortName: '东兴桥·长荣桥',
    category: 'wall-relic',
    coord: [118.78083, 34.13008],
    precision: 'exact',
    radius: 60,
    eraLabel: '清光绪十一年（1885）建',
    modernRef: '承晖门（正东门）外、上海北路跨老沭河桥（高德 z=17 实测桥位：118.78083°E, 34.13008°N，紧接东关大街西首）',
    intro:
      '清光绪十一年（1885）建于承晖门外，跨前沭河，后改建水泥大桥更名长荣桥，连通城内大街与东关大街商业市集。1956年沭城东关、建陵、东兴三镇合并为沭城镇。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志桥梁',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '东新桥（亦作东兴桥）位于承晖门（正东门）外，跨前沭河，清光绪十一年（1885）建。',
        note: '东关一带明清即为沭城商贸门户。',
        pageRef: '城建 192 / PDF 226',
      },
    ],
    arts: '革命烈士、左联作家王洁予即出生于沭城东关。',
  },
  relic_chengjia: {
    id: 'relic_chengjia',
    name: '程家大院 · 震泰故宅（今老县招待所旧址）',
    shortName: '程家大院',
    category: 'wall-relic',
    coord: [118.7817, 34.1302],
    precision: 'approximate',
    radius: 110,
    eraLabel: '清中晚期—民初 · 东关首富儒商宅第',
    modernRef:
      '今沭阳老县招待所旧址（承晖门东兴桥以东、东关大街北侧，西侧紧挨东护城河，后院西南临河凉亭可乘小船渡至对岸）',
    intro:
      '程家大院坐落于今老县招待所旧址，西侧紧挨东护城河，规模宏大。全宅以七道天井为脉络分西、中、东三院，腰墙相隔而通过侧门互通；前排临东关大街自西向东依次排布震泰粮店、油盐酱醋店、震泰布店、当铺、烟店，形成经典「前店后宅」格局。步入中院门、过影壁墙即为可容三百五十人的宏伟大厅堂，门前上方建带顶长廊、廊顶嵌海贝壳明瓦采光通透，平日宴客议事，灾年则架设十六口大锅煮粥赈济灾民；其后为东西绵延十一间的二层木构雕梁画栋「转厢楼」，中设通廊、东西两端各三间厢房、木梯分置楼角，四周环绕扶手栏杆可凭栏远眺沭城全景。出后门跨东西向道路为皇上御赐修建的「程氏祠堂」，内有闻名遐迩的「蝴蝶厅」；西侧「水泊凉厅」经曲廊连六角亭，池中备有小船可直达彼岸「来佛庵」；马头墙西侧建「大戏院」，祠堂东侧分布仆役与远房亲戚居所、骡马厩及一方盛夏荷叶田田的荷花池。',
    anecdote:
      '灾年大厅堂架设十六口大锅赈粥济民尽显儒商仁心；后院西南临河凉亭与水泊凉厅皆可乘小船渡往对岸及来佛庵，十一间转厢楼登高可览船城全景。',
    citations: [
      {
        type: 'pro',
        tag: '老县招待所旧址与地方史料考证',
        book: '《程家大院》历史手绘全图及老沭城东关地方文史资料',
        quote: '前排自西向东依次为震泰粮店、油盐酱醋店、震泰布店、当铺、烟店；中院大厅堂门廊嵌海贝壳明瓦，后接十一间转厢楼；北跨东西道建御赐程氏祠堂（蝴蝶厅）、水泊凉厅、六角亭（渡来佛庵）、大戏院与荷花池骡马厩。',
        note: '可一键切换 3D 船城「东关·程家大院」镜头近赏海贝壳明瓦长廊、十一间转厢楼、蝴蝶厅、六角亭与临河渡船。',
      },
    ],
    arts: '前店后宅、海贝明瓦、十一间转厢楼与御赐宗祠水泊相映，见证昔日沭阳东关儒商富甲一方之盛景。',
  },
  relic_xiguan: {
    id: 'relic_xiguan',
    name: '西关前街 · 戴家巷 · 1512土城旧址',
    shortName: '西关·1512土城',
    category: 'wall-relic',
    coord: [118.7690, 34.1377],
    precision: 'approximate',
    radius: 120,
    eraLabel: '明正德七年（1512）始筑',
    modernRef: '柴沂北路西侧、沿老沭河北岸西关大街一带',
    intro:
      '明正德七年（1512）知县易瓒始筑土城，周长2981.3米（894丈4尺）、高7.6米，范围约今西关一带，当时城内仅数十户人家；嘉靖间大河决口，戴家巷与东门吊桥没于水。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志城池',
        book: '1997版《沭阳县志·城乡建设》',
        quote: '明正德七年（1512），知县易瓒始筑土城，城周长2981.3米，高7.6米。',
        note: '标志沭阳告别「有城无墙」的兵患历史。',
        pageRef: '城建 185 / PDF 219',
      },
    ],
    arts: '西关前街与宣义门相接，沿西北—东南主轴直通城内大街与东关大街。',
  },
  relic_silao: {
    id: 'relic_silao',
    name: '东关大街 · 骡马街老商市',
    shortName: '东关大街·骡马街',
    category: 'wall-relic',
    coord: [118.7862, 34.1280],
    precision: 'exact',
    radius: 90,
    eraLabel: '明清—民国老街巷（高德现存东关大街）',
    modernRef: '高德地图实标「东关大街」中段（东兴小区—东关实验小学前，118.7862°E, 34.1280°N，即古东关街遗迹）',
    intro:
      '旧沭城最具市井气息的传统商贸街巷，高德地图至今保留「东关大街」街名与西北—东南向原始走向。老民谣「走过清江到过淮，不如沭阳城内街」「骡马街，大元头，紧靠东关城门楼」即描绘此处晨市熙攘景象。',
    citations: [
      {
        type: 'pro',
        tag: '老城民谣与街道考',
        book: '《沭城城墙六百年兴修史》专题资料',
        quote: '骡马街，大元头，紧靠东关城门楼。',
        note: '反映清末民国沭城东关门内外的商旅集市格局。',
      },
    ],
    arts: '摄影大师吴印咸名作《晓市》亦定格了清末民初沭城老街早市烟火。',
  },
  relic_1987: {
    id: 'relic_1987',
    name: '古城墙遗迹（1987年疏浚发现）',
    shortName: '1987城墙碑迹',
    category: 'wall-relic',
    coord: [118.7804, 34.1305],
    precision: 'approximate',
    radius: 120,
    eraLabel: '清道光十八年（1838）刻碑 / 1987重现',
    modernRef: '老城东南隅前沭河沿岸、长荣桥西北侧（据专题资料整理，县志未见直接记载）',
    intro:
      '1987年疏浚沭河时发现古城墙残段，出土青石碑记：「此段新工计长捌丈整，时任扬州府分府沭阳县上堂王梦龄监修，清道光十八年春立。绅士捐资重建。」后作保护性修补。',
    citations: [
      {
        type: 'pro',
        tag: '专题资料参考',
        book: '《沭城城墙六百年兴修史》专题资料',
        quote: '1987年疏浚沭河时发现古城墙遗迹……县政府对遗迹及残缺部分作保护性修补，并刻「整治沭河，此段复修」碑记。',
        note: '属县志正文外之专题补充，标注仅供文史参考。',
      },
    ],
    arts: '历经1938年与1958年拆城后，这一段水畔青砖残垣成为船城六百年实证。',
  },

  /* ---- 宋江1121行军节点 ---- */
  sj_huaiyang: {
    id: 'sj_huaiyang',
    name: '① 淮阳军（今邳州古邳镇一带）',
    shortName: '① 淮阳军',
    category: 'route-node',
    coord: [118.01, 34.31],
    precision: 'approximate',
    radius: 5000,
    eraLabel: '宣和三年（1121）二月',
    modernRef: '今江苏徐州邳州市古邳镇一带（宋代淮阳军治所示意）',
    intro:
      '北宋宣和元年（1119）宋江等起义于梁山泊，转战京东。宣和三年（1121）二月南下攻取淮阳军，拟经沭阳进犯楚州（今淮安）。',
    citations: [
      {
        type: 'pro',
        tag: '史料时间线',
        book: '《宋江兵败沭阳考》综合史料',
        quote: '宣和三年二月，宋江率义军南下攻取淮阳军，拟经沭阳进犯淮安（楚州）。',
        note: '小说《水浒传》情节不作史实采信，以《宋史》与墓志铭为据。',
      },
    ],
    arts: '宋江义军以灵活游击闻名京东、江淮，至此已达声势顶峰。',
  },
  sj_shuyang: {
    id: 'sj_shuyang',
    name: '② 沭阳县境（王师心设伏处）',
    shortName: '② 沭阳设伏',
    category: 'route-node',
    coord: [118.7746, 34.1351],
    precision: 'approximate',
    radius: 4200,
    eraLabel: '宣和三年（1121）二—三月',
    modernRef: '今沭阳县境（具体古伏击地推算位置，待实地核对）',
    intro:
      '沭阳早期有城无墙，进士出身的县尉王师心（浙江金华人，重和元年1118任）料敌先机，独引兵于境上设伏。宋江傍晚抵达、人生地疏，遭伏击大败而遁，成为义军由盛转衰的关键转折点。',
    citations: [
      {
        type: 'official',
        tag: '一手金石史料',
        book: '《王师心墓志铭》',
        quote: '河北剧贼宋江者，肆行莫之御。既转掠京东，径趋沭阳。公独引兵要击于境上，败之，贼遁去。',
        note: '王师心战后克制不盲目追击，后累升至大理寺丞。',
      },
    ],
    arts: '「沭阳之战」终结了宋江直取楚州之图，后人叹沭阳乃宋江兵败转折之地。',
  },
  sj_sangxu: {
    id: 'sj_sangxu',
    name: '③ 桑墟湖区（夺船东走）',
    shortName: '③ 桑墟夺船',
    category: 'route-node',
    coord: [118.820, 34.320],
    precision: 'approximate',
    radius: 3000,
    eraLabel: '宣和三年（1121）春',
    modernRef: '今沭阳县北部桑墟镇古桑墟湖片区（镇区以西「小西湖」故址，与青伊湖水系相通）',
    intro:
      '兵败沭阳后，宋江放弃南犯楚州，退至当时湖荡纵横的桑墟一带，夺取官船十余只，水陆并进败走海州。',
    citations: [
      {
        type: 'pro',
        tag: '地方史互证',
        book: '《宋江兵败沭阳考》 & 百度百科沭阳条目',
        quote: '宋江放弃楚州，从桑墟镇（宋时多为湖区）抢夺官船十余只，败走海州。',
        note: '桑墟古水系发达，历史上长期受古沭水与黄淮水网塑造。',
      },
    ],
    arts: '今桑墟镇仍是沭阳水乡重镇，1958年最早建公社，抗战时「臭狗阵」拔除据点恢复苏鲁通道。',
  },
  sj_haizhou: {
    id: 'sj_haizhou',
    name: '④ 海州（张叔夜焚舟受降）',
    shortName: '④ 海州受降',
    category: 'route-node',
    coord: [119.16, 34.59],
    precision: 'approximate',
    radius: 5000,
    eraLabel: '宣和三年（1121）五月',
    modernRef: '今连云港海州古城一带（历史州治示意）',
    intro:
      '海州知州张叔夜募死士千人设伏近城，遣轻兵诱敌离船，伏兵举火焚其舟船，生擒副帅。宋江归路断绝，宣和三年五月全军投降，起义历时不足两年而终。',
    citations: [
      {
        type: 'official',
        tag: '正史实录',
        book: '《宋史·张叔夜传》',
        quote: '于是募死士，得千人，设伏近城，而出轻兵踞海，诱之战。先匿壮卒海旁，伺兵合，举火焚其舟。贼闻之，皆无斗志。伏兵乘之，禽其副贼，江乃降。',
        note: '民间「白虎山好汉茔」系地方传说、正史未载，须与史实区分。',
      },
    ],
    arts: '张叔夜后于靖康之变宁死不屈、北行绝食殉国，忠烈垂于青史。',
  },

  /* ---- 县域历史四至界标 ---- */
  lm_jianlingshan: {
    id: 'lm_jianlingshan',
    name: '建陵山 · 宋山 · 塔山（西/西北界标）',
    shortName: '建陵山·西界',
    category: 'landmark',
    coord: [118.45, 34.28],
    precision: 'approximate',
    radius: 3000,
    eraLabel: '康熙/民国辖区界标',
    modernRef: '县西至西北方向，接今新沂、山东郯城界（历史示意）',
    intro:
      '康熙《沭阳县志》载「县境西至宋山、建陵山、塔山，与新安（今新沂）接壤」；民国时「西北部则以建陵山与山东郯城县相隔为界」。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志四至原文',
        book: '1997版《沭阳县志·建置区划》',
        quote: '县境西至宋山、建陵山、塔山，与新安（今新沂）接壤；西北部则以建陵山与山东郯城县相隔为界。',
        note: '历史辖区示意，非现行行政界线。',
        pageRef: '建置区划 93 / PDF 127',
      },
    ],
    arts: '山丘虽不大，却是黄淮平原上最醒目的历史疆界地标。',
  },
  lm_anfengshan: {
    id: 'lm_anfengshan',
    name: '安峰山 · 青伊湖 · 硕项湖（北界线）',
    shortName: '安峰山·北界',
    category: 'landmark',
    coord: [118.74, 34.44],
    precision: 'approximate',
    radius: 3400,
    eraLabel: '康熙/民国北界线（1953调整）',
    modernRef: '县北接东海县方向（1953年安峰、房山、瓦基三区划归东海；硕项湖今多淤积）',
    intro:
      '康熙志载「北到安峰山，和东海相连」；民国志载「北部则以安峰山、青伊湖南岸、硕项湖西岸一线与东海县为界」。1953年安峰、房山、瓦基3区（33乡180村）划归东海县，今县界略向南缩。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志四至原文',
        book: '1997版《沭阳县志·建置区划》',
        quote: '北到安峰山，和东海相连……北部则以安峰山、青伊湖南岸、硕项湖西岸一线与东海县为界。',
        note: '1947年安峰山事件亦发生于此北境丘陵地带。',
        pageRef: '建置区划 93 / PDF 127',
      },
    ],
    arts: '对照「今县界」与「历史四至」，可直观看出1953年北境版图变迁。',
  },
  lm_gaogou: {
    id: 'lm_gaogou',
    name: '高沟（历史东界标）',
    shortName: '高沟·东界',
    category: 'landmark',
    coord: [119.13, 34.00],
    precision: 'approximate',
    radius: 2600,
    eraLabel: '康熙/民国东界',
    modernRef: '今涟水县高沟镇方向（历史辖区示意）',
    intro:
      '康熙志记「东至高沟，同安东（今涟水）分界」；民国时期东南境一度越过南六塘河达高沟、低树镇以南。1954年县域调整后定型为2294平方公里。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志四至原文',
        book: '1997版《沭阳县志·建置区划》',
        quote: '东至高沟，同安东（今涟水）分界；东南境越过南六塘河，达高沟、低树镇以南。',
        note: '可与今县界轮廓对比观察东南边界变化。',
        pageRef: '建置区划 93 / PDF 127',
      },
    ],
    arts: '东界与涟水、灌南水网交错，历史上民俗商贸往来频密。',
  },
  lm_qianji_liuji: {
    id: 'lm_qianji_liuji',
    name: '北六塘河 · 钱集—刘集（南界线）',
    shortName: '六塘河·南界',
    category: 'landmark',
    // 对齐北六塘河境内段河线：经度118.70处约33.96（旧值33.91在河线以南约6公里，已废）
    coord: [118.70, 33.96],
    precision: 'approximate',
    radius: 3200,
    eraLabel: '康熙/民国南界',
    modernRef: '北六塘河境内段（自钱集西南入境，经刘集北境东去），接泗阳界；点位取河线非镇区（历史示意）',
    intro:
      '康熙志载「南以北六塘河为界」；民国时「县南境以钱集与刘集成东西向一条弯曲线与泗阳为界；县域西界南段从刘集向北一线与宿迁为界」。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志四至原文',
        book: '1997版《沭阳县志·建置区划》',
        quote: '南以北六塘河为界；县南境以钱集与刘集成东西向一条弯曲线与泗阳为界。',
        note: '历史上淮北平原水系既是自然疆界，亦是防洪命脉。',
        pageRef: '建置区划 93 / PDF 127',
      },
    ],
    arts: '六塘河流域见证了数百年治水与农桑兴替。',
  },

  /* ---- 现代沭阳六大街道（2013年撤沭城镇设立） ---- */
  sub_shucheng: {
    id: 'sub_shucheng',
    name: '沭城街道（现代核心老城区）',
    shortName: '沭城街道',
    category: 'subdistrict',
    coord: [118.779, 34.124],
    precision: 'exact',
    radius: 0,
    eraLabel: '2013年撤镇设街道 · 老城核心',
    modernRef: '新沂河南岸老城核心（沭城街道办驻上海北路，涵盖城内大街与人民中路核心商圈）',
    intro:
      '2013年撤销原沭城镇分设六街道，沭城街道承接千年老县城核心区与县行政中枢，完整覆盖明清「船城」故址、城北公园与城内大街历史文脉。',
    citations: [
      {
        type: 'official',
        tag: '当代区划续补',
        book: '《沭阳县志》及2013—2025区划记录',
        quote: '2013年撤销沭城镇，设沭城、梦溪、南湖、七雄、章集、十字6个街道；县政府驻沭城街道苏州东路。',
        note: '从北周定名、隋迁郡治至今，始终为全县政治文化重心。',
      },
    ],
    arts: '老城街巷与现代苏州东路行政轴在此交汇，可切至「船城古迹」细览古今叠影。',
  },
  sub_mengxi: {
    id: 'sub_mengxi',
    name: '梦溪街道（以北宋沈括号得名）',
    shortName: '梦溪街道',
    category: 'subdistrict',
    coord: [118.848, 34.096],
    precision: 'exact',
    radius: 0,
    eraLabel: '2013年设街道 · 城东片区',
    modernRef: '位于县城东侧（西接沭城街道，东邻七雄街道，南接十字街道，北抵新沂河）',
    intro:
      '得名于北宋大科学家沈括（号梦溪丈人）。皇祐六年（1054）沈括荫任沭阳主簿，主政治水惠民；2013年设梦溪街道以纪念其历史功绩。',
    citations: [
      {
        type: 'official',
        tag: '地名与人文渊源',
        book: '1997版《沭阳县志·文物》 & 当代区划志',
        quote: '宋代沈括曾任沭阳主簿，县中存沈括塑像；今城东设梦溪街道。',
        note: '串联迎宾大道与新沂河南岸生态带，为城区东拓核心区。',
        pageRef: '文物 PDF 16',
      },
    ],
    arts: '《梦溪笔谈》虽成书于晚年润州，其早年仕宦治水实践则始于沭阳。',
  },
  sub_nanhu: {
    id: 'sub_nanhu',
    name: '南湖街道（城南新区与经开区门户）',
    shortName: '南湖街道',
    category: 'subdistrict',
    coord: [118.772, 34.088],
    precision: 'exact',
    radius: 0,
    eraLabel: '2013年设街道 · 城南片区',
    modernRef: '位于县城南部（因南湖公园得名，衔接上海中路、南部新城与经开区）',
    intro:
      '位于老城南门迎薰门与前沭河以南的现代化南部新区，历史方位邻近南北朝刘宋僮县（县南六里）与东魏下城废县（县南三里）故地。',
    citations: [
      {
        type: 'official',
        tag: '当代区划',
        book: '2013—2025 沭阳行政区划资料',
        quote: '南湖街道位于县城南部，因南湖公园得名，为南部新城与开发区重要片区。',
        note: '体现当代城区跨越前沭河向南拓展的空间格局。',
      },
    ],
    arts: '昔日南关荡水乡风貌，今日已化作南湖生态绿廊与现代街区。',
  },
  sub_shizi: {
    id: 'sub_shizi',
    name: '十字街道（城东南枢纽片区）',
    shortName: '十字街道',
    category: 'subdistrict',
    coord: [118.808, 34.061],
    precision: 'exact',
    radius: 0,
    eraLabel: '2013年设街道 · 城东南片区',
    modernRef: '位于县城东南部、梦溪街道以南（毗邻G2京沪高速与国家级经开区）',
    intro:
      '历史上十字片区既为传统蚕茧名乡（县志载桑墟、十字、周集蚕茧闻名），1954年曾增设十字区，2005年撤镇设社区，2013年设十字街道，今为城东与东南产业枢纽。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志物产与区划',
        book: '1997版《沭阳县志·概述》 & 区划沿革',
        quote: '桑墟、十字、周集蚕茧为地方名产；2013年设十字街道。',
        note: '从农桑重镇跃升为现代产业园区门户。',
        pageRef: '概述 PDF 36',
      },
    ],
    arts: '十字之名源于古道交会，今日亦扼京沪高速与城区东出要冲。',
  },
  sub_qixiong: {
    id: 'sub_qixiong',
    name: '七雄街道（城东/东北拓展区）',
    shortName: '七雄街道',
    category: 'subdistrict',
    coord: [118.893, 34.129],
    precision: 'exact',
    radius: 0,
    eraLabel: '2013年设街道 · 城东片区',
    modernRef: '位于县城东侧、紧邻梦溪街道与新沂河南岸',
    intro:
      '2005年撤销七雄镇改设社区归沭城镇管辖，2013年正式设立七雄街道，位于城区最东侧，承接老城东出交通与产业外溢。',
    citations: [
      {
        type: 'official',
        tag: '当代区划',
        book: '2005—2013 沭阳区划变迁表',
        quote: '2005年撤销七雄、章集、十字3镇设社区；2013年设七雄等6街道。',
        note: '共同构成今日沭阳「一城六街道」中心城区版图。',
      },
    ],
    arts: '临近新沂河与老沭河东流通道，兼具平原水韵与现代工业风貌。',
  },
  sub_zhangji: {
    id: 'sub_zhangji',
    name: '章集街道（县城东南/东部门户）',
    shortName: '章集街道',
    category: 'subdistrict',
    coord: [118.914, 34.077],
    precision: 'exact',
    radius: 0,
    eraLabel: '2013年设街道 · 县城东南片区',
    modernRef: '位于县城东南、柴米河与柴南河穿境，东邻马厂、塘沟，北接梦溪、七雄（2021年原东小店乡并入）',
    intro:
      '清朝中叶章姓族人于柴米河畔兴集，故称章集；2013年撤镇设街道，2021年撤销东小店乡并入，形成今县城东南连片辖区。八庙街沈括第八堰生祠遗存即在此境。',
    citations: [
      {
        type: 'official',
        tag: '当代区划',
        book: '2013—2021 沭阳行政区划资料',
        quote: '2013年设章集街道；2021年3月全县开展新一轮镇街撤并优化。',
        note: '原东小店乡并入后面积扩至97.22平方公里，成为县城东南门户。',
      },
    ],
    arts: '柴米河穿境东去，八庙街留存沈括治水遗存，连缀千年沭城与东部水乡。',
  },

  /* ---- 县志人文与红色地标 ---- */
  cult_yuji: {
    id: 'cult_yuji',
    name: '虞姬故里（颜集虞溪村）',
    shortName: '虞姬故里·颜集',
    category: 'cultural',
    coord: [118.528, 34.153],
    precision: 'approximate',
    radius: 1800,
    eraLabel: '秦末汉初 · 县志名人',
    modernRef: '沭阳县西部颜集镇虞溪村（虞姬沟畔，今花木重镇）',
    intro:
      '相传秦末项羽爱姬虞姬为沭阳颜集虞溪村人，文武兼备、善歌舞习武艺，随霸王征战四方。当代颜集与扎下、新河同为「中国花木大世界」核心产区。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志概述 & 百科互证',
        book: '1997版《沭阳县志·概述》',
        quote: '虞姬：秦末，相传为沭阳人，文武兼备，随项羽征战。',
        note: '百度百科补充其籍里为颜集镇虞溪村。',
        pageRef: '概述 2 / PDF 36',
      },
    ],
    arts: '虞姬故里文脉与今日花木满城交映成趣，周圈花卉、颜集苗木闻名大江南北。',
  },
  cult_shenkuo: {
    id: 'cult_shenkuo',
    name: '沈括治水与八庙（百渠九堰）遗存',
    shortName: '沈括·八庙遗存',
    category: 'cultural',
    coord: [118.958, 34.091],
    precision: 'approximate',
    radius: 1200,
    eraLabel: '北宋至和元年（1054）',
    modernRef: '今章集街道八庙街（沈括百渠九堰第八堰生祠旧址）；梦溪街道以沈括之号命名',
    intro:
      '北宋政治家、科学家沈括（1031—1095）于皇祐六年荫任沭阳主簿，兴修水利、疏浚河渠以御水患，展现卓越工程与科学才华，奠定日后著《梦溪笔谈》之实学根基。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志文物与名宦',
        book: '1997版《沭阳县志·文物》',
        quote: '宋代沈括塑像（沈括曾任沭阳主簿）。',
        note: '今日城东梦溪街道、梦溪植物园均以沈括之号命名。',
        pageRef: '文物 PDF 16',
      },
    ],
    arts: '一代科学巨匠的仕途首站，为水患频仍的古沭阳留下深远治水佳话。',
  },
  cult_yuanmei: {
    id: 'cult_yuanmei',
    name: '袁枚任知县与手植紫藤',
    shortName: '袁枚·手植紫藤',
    category: 'cultural',
    coord: [118.7746, 34.1351],
    precision: 'exact',
    radius: 80,
    eraLabel: '清乾隆八—十年（1743—1745）',
    modernRef: '今沭城街道紫藤花园小区内（高德 z=16 实标紫藤花园正中，迎薰门北侧咫尺之遥）',
    intro:
      '清代著名诗人、散文家袁枚（1716—1797，号随园老人）曾任沭阳知县，在任清廉明断、体恤民隐，于县署手植紫藤，载入《沭阳县志》文物图录。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志文物',
        book: '1997版《沭阳县志·文物》',
        quote: '清代袁枚手植紫藤。',
        note: '随园诗话与清代地方文教风气由此浸润沭水。',
        pageRef: '文物 PDF 16',
      },
    ],
    arts: '「莫道小邑无雅士，一株古藤见随园。」',
  },
  cult_wuyinxian: {
    id: 'cult_wuyinxian',
    name: '吴印咸故居与老城影像点',
    shortName: '吴印咸·故居',
    category: 'cultural',
    coord: [118.7720, 34.1359],
    precision: 'approximate',
    radius: 140,
    eraLabel: '1900—1994 · 摄影艺术大师',
    modernRef: '沭城街道城内大街西段（按高德城内大街西北—东南向主轴对齐）',
    intro:
      '中国著名摄影艺术家、电影摄影师吴印咸生于沭城镇，拍摄《风云儿女》《延安与八路军》《白求恩大夫》等传世经典，亦留下故乡承晖门与《晓市》珍贵老照片。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志人物',
        book: '1997版《沭阳县志·概述》',
        quote: '文化科技名家：摄影大师吴印咸、鲁迅研究专家王士菁、记者兼作家白夜、历史学家叶生等。',
        note: '获首届大众电影百花奖最佳摄影奖。',
        pageRef: '概述 2 / PDF 36',
      },
    ],
    arts: '吴印咸镜头下的《晓市》与承晖门，成为考证民国沭阳船城风貌的一手图像文献。',
  },
  cult_liu_li: {
    id: 'cult_liu_li',
    name: '刘清韵 · 李映庚文脉故里',
    shortName: '刘清韵·李映庚',
    category: 'cultural',
    coord: [118.7692, 34.1346],
    precision: 'approximate',
    radius: 600,
    eraLabel: '清末才女与近代军乐创始人',
    modernRef: '沭城老城区城内大街西段文脉片区',
    intro:
      '清末沭阳人文蔚起：才女刘清韵（1841—1915）携十本传奇下江南，国学大师俞樾自愿作序；光绪进士李映庚（1845—1916）编《军乐稿》四卷，创中国第一部反帝爱国军乐，反对袁世凯复辟辞官归乡。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志概述人物',
        book: '1997版《沭阳县志·概述》',
        quote: '刘清韵携10本传奇下江南，江浙名士倾倒，国学大师俞樾自愿作序；李映庚创作了中国第一部充满反帝爱国激情的军乐。',
        note: '明清两代沭阳共出进士10人，文风鼎盛。',
        pageRef: '概述 2 / PDF 36',
      },
    ],
    arts: '女史词曲与爱国军乐，构成晚清苏北最耀眼的文化双璧。',
  },
  cult_machang: {
    id: 'cult_machang',
    name: '马厂镇 · 1930五一游行与白夜故里',
    shortName: '马厂·1930游行',
    category: 'cultural',
    coord: [119.023, 34.069],
    precision: 'approximate',
    radius: 2200,
    eraLabel: '1927—1930 革命星火',
    modernRef: '沭阳县马厂镇（县城以东约25公里）',
    intro:
      '1927年中共党组织在沭阳诞生后于马厂、李恒、沂涛成立「穷人会」；1930年5月1日县委在马厂街组织大游行，迫使废除苛捐杂税。亦是著名记者兼作家白夜（1919—1988）故乡，明万历修砖城尝采马厂蒯草烧砖。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志革命大事',
        book: '1997版《沭阳县志·大事记》',
        quote: '民国19年（1930）5月1日县委在马厂街组织游行，迫使废除苛捐杂税。',
        note: '苏北早期农民运动与党组织活动重镇。',
        pageRef: '概述 3 / 大事记 PDF 72',
      },
    ],
    arts: '从万历蒯草窑火到民国五一呐喊，马厂见证了沭阳数百年民间风骨。',
  },
  cult_xinhe: {
    id: 'cult_xinhe',
    name: '新河镇 · 1930暴动与板栗浆梨之乡',
    shortName: '新河·1930暴动',
    category: 'cultural',
    coord: [118.660, 34.182],
    precision: 'approximate',
    radius: 2000,
    eraLabel: '1930年7月 · 红色与物产名镇',
    modernRef: '沭阳县西北部新河镇（新沂河北岸，著名花木之乡）',
    intro:
      '1930年7月爆发著名「新河暴动」，与马厂街游行、八一沭城暴动共同点燃土地革命烈火。物产方面，县志特记「新河板栗与浆梨」为全县地方名产。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志概述与物产',
        book: '1997版《沭阳县志·概述》',
        quote: '7月新河暴动……地方名产：新河板栗与浆梨、周圈花卉。',
        note: '今日新河亦为闻名全国的花木电商重镇。',
        pageRef: '概述 2–3 / PDF 36–37',
      },
    ],
    arts: '红色革命记忆与千年林果花木共绘新河乡土画卷。',
  },
  cult_qingyihu: {
    id: 'cult_qingyihu',
    name: '青伊湖 · 口头庄抗战保卫战',
    shortName: '青伊湖·抗战',
    category: 'cultural',
    coord: [118.898, 34.319],
    precision: 'approximate',
    radius: 2800,
    eraLabel: '抗日战争时期',
    modernRef: '沭阳县东北部青伊湖镇与青伊湖水库南岸',
    intro:
      '抗战时期沭阳开辟县东根据地，爆发悲壮的「青伊湖口头庄保卫战」，12名民兵浴血奋战与村庄共存亡；全县抗战及解放战争中共4,350余名英雄为国捐躯。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志革命斗争史',
        book: '1997版《沭阳县志·概述/大事记》',
        quote: '青伊湖口头庄保卫战（12名民兵与村庄共存亡）……曾护送刘少奇等中央领导人经境去鲁南。',
        note: '2021年青伊湖农场正式划入青伊湖镇。',
        pageRef: '概述 3 / PDF 37',
      },
    ],
    arts: '烟波青伊湖畔，铭刻着苏北军民宁死不屈的抗战铁血丰碑。',
  },
  cult_hanshan: {
    id: 'cult_hanshan',
    name: '韩山 · 蓝晶石矿脉与全县最高峰',
    shortName: '韩山·蓝晶石',
    category: 'cultural',
    coord: [118.983, 34.228],
    precision: 'exact',
    radius: 1500,
    eraLabel: '黄淮平原独立山丘（海拔约70米）',
    modernRef: '沭阳县东北部韩山镇（全县最高峰所在）',
    intro:
      '黄淮平原沃野中拔地而起的标志性山丘，蕴藏极为罕见的蓝晶石矿产——《沭阳县志》载韩山蓝晶石储量达718万吨，约占全国总储量四分之一，另有丰富石英砂与黄砂资源。',
    citations: [
      {
        type: 'gazetteer',
        tag: '县志自然资源',
        book: '1997版《沭阳县志·概述》',
        quote: '韩山蓝晶石储量718万吨，约占国内储量1/4；石英砂储量800余万吨。',
        note: '与孤山、万山共同构成平原县域珍贵的丘陵地貌。',
        pageRef: '概述 2 / PDF 36',
      },
    ],
    arts: '平畴孤峰起，蓝晶藏山腹，既是地理地标，亦是苏北矿产奇观。',
  },
  cult_hujiahuayuan: {
    id: 'cult_hujiahuayuan',
    name: '胡家花园（淮海第一园）',
    shortName: '胡家花园',
    category: 'cultural',
    coord: [118.686, 34.172],
    precision: 'approximate',
    radius: 300,
    eraLabel: '明清名园 · 国家 3A 景区 · 花木之乡发源地',
    modernRef: '沭阳县新河镇周圈村（新沂河北岸花木大观园核心片区）',
    intro:
      '位于沭阳县新河镇周圈村，由明嘉靖进士胡琏始建、清康熙初年顺治进士胡简敬扩建，素称「淮海第一园」，是沭阳「中国花木之乡」园艺技艺重要发源地（见 ERR-07，严禁误归塘沟镇）。',
    citations: [
      {
        type: 'gazetteer',
        tag: '地方名园考',
        book: '1997 版《沭阳县志》林牧副渔篇（第 319 页）及新河花木史料',
        quote: '明嘉靖年间新河进士胡琏在周圈栽树种花，“非苏非扬，自成体系”；清康熙初胡简敬续植花木，成胡家花园之盛，素称“淮海第一园”。',
        note: '已据新河镇周圈村实位校准坐标；2019 年 5 月复建开园，为国家 3A 级旅游景区。',
      },
    ],
    arts: '一园花木秀淮海，周圈古圃启花乡千年芳华。',
  },
  relic_kuixinglou: {
    id: 'relic_kuixinglou',
    name: '奎星楼旧址',
    shortName: '奎星楼',
    category: 'wall-relic',
    coord: [118.7788, 34.1328],
    precision: 'approximate',
    radius: 120,
    eraLabel: '明清文教建筑 · 文庙东南隅',
    modernRef: '沭城街道老城文庙（大成殿）东南隅原巽位文教片区',
    intro:
      '古代县学文庙附属标志性阁楼，位居文庙东南巽位，与南岸文峰塔遥相呼应，旧时举子科考前常登临祈愿文运昌盛，后随旧城变迁无存。',
    citations: [
      {
        type: 'gazetteer',
        tag: '旧志学宫建置',
        book: '康熙、民国《沭阳县志·学校/建置》',
        quote: '奎星楼建于学宫东南隅，以振一邑文风。',
        note: '紧邻大成殿旧址东南，与文峰塔共成船城东南文运轴线。',
      },
    ],
    arts: '巽位危楼映学宫，奎光遥接文峰影。',
  },
  relic_ziyangguan: {
    id: 'relic_ziyangguan',
    name: '紫阳观旧址（紫阳夕照）',
    shortName: '紫阳观',
    category: 'wall-relic',
    coord: [118.7745, 34.1318],
    precision: 'approximate',
    radius: 150,
    eraLabel: '宋代始建 · 沭阳八景之一',
    modernRef: '沭城街道老沭河南岸、文峰桥（旧名紫阳桥）南侧一带',
    intro:
      '始建于宋代，明代天顺、嘉靖年间屡次重修，位处县治南半里、老沭河南岸。观内原有八角琉璃井，每逢薄暮余晖映照飞檐水色，“紫阳夕照”列为康熙《沭阳县志》“沭阳八景”之一。',
    citations: [
      {
        type: 'gazetteer',
        tag: '沭阳八景考',
        book: '康熙《沭阳县志·坛庙/八景》',
        quote: '紫阳观在县治南半里……夕阳返照，烟霞蔚然，曰“紫阳夕照”。',
        note: '迎薰门外跨前沭河之文峰桥旧称“紫阳桥”，即因南通紫阳观得名。',
      },
    ],
    arts: '紫阳观外夕阳斜，老沭烟波映晚霞。',
  },
  relic_qingzhensi: {
    id: 'relic_qingzhensi',
    name: '沭阳清真寺',
    shortName: '清真寺',
    category: 'wall-relic',
    coord: [118.7752, 34.1362],
    precision: 'exact',
    radius: 80,
    eraLabel: '清末民初 · 市级文物保护单位',
    modernRef: '沭城街道公园西路 14 号一带（老城北隅、城北公园西侧）',
    intro:
      '相传肇始于明清之际、现存规制多成于清光绪三十四年（1908），为传统民族院落式建筑，门额留存民国县长董圣翰题匾，见证了运河—沂沭商贸廊道中回族商旅定居沭城的百年历史。',
    citations: [
      {
        type: 'gazetteer',
        tag: '市级文保档案',
        book: '《沭阳县志》及宿迁市文物保护名录',
        quote: '沭阳清真寺位于老城公园西路，清末重修，保留传统砖木院落格局。',
        note: '已按公园西路现存文保院落实位核准。',
      },
    ],
    arts: '古柏清庭映北郭，百年商旅话融通。',
  },
  relic_chenghuangmiao: {
    id: 'relic_chenghuangmiao',
    name: '沭阳城隍庙旧址',
    shortName: '城隍庙旧址',
    category: 'wall-relic',
    coord: [118.7743, 34.1336],
    precision: 'approximate',
    radius: 100,
    eraLabel: '明洪武初定制 · 官祀主庙',
    modernRef: '城内大街中段南侧（县治南半里、原老沭城派出所及老公安局驻地一带，西侧及后方即吕府与四老巷片区）',
    intro:
      '据《康熙重修沭阳县志》《职方典》载位于「县治南半里」。明洪武初年奉诏定制，封县城隍为「鉴察司民城隍显佑伯」，凡新任知县到任前须先斋宿城隍庙方可入署视事。清中期地方绅商捐资扩建后大殿及东西两庑前的厢楼；同治十年（1871）知县万叶封主持重修；1920年前后通俗教育馆曾借戏台编演文明新戏；1928年改办公，1948年后长期作为沭阳县公安局、沭城派出所及拘留所驻地。',
    citations: [
      {
        type: 'gazetteer',
        tag: '明清方志与吕氏文献',
        book: '《康熙重修沭阳县志》《古今图书集成·职方典》及沭阳吕氏文献',
        quote: '县治南半里……封鉴察司民城隍显佑伯，清中期增建后大殿及东西两庑前厢楼。',
        note: '原址现已改建为老城区现代办公楼与民居。',
      },
    ],
    arts: '戏台弦管与斋宿钟磬，见证六百年县级礼制信仰变迁。',
  },
  relic_shejitan: {
    id: 'relic_shejitan',
    name: '社稷坛旧址（右社）',
    shortName: '社稷坛·右社',
    category: 'wall-relic',
    coord: [118.7602, 34.1426],
    precision: 'approximate',
    radius: 260,
    eraLabel: '明洪武初定制 · 左庙右社',
    modernRef: '县治西三里、宣义门（柴沂北路与城内大街交汇处西侧）外西郊西关片区（方志方位推定）',
    intro:
      '契合《周礼》「左庙右社」之右西方位，《古今图书集成·职方典》引旧志载「在县治西三里」。明洪武初年奉诏建立露天方坛，每年春秋仲月上戊日由知县亲往致祭五土之神（社）与五谷之神（稷）。',
    citations: [
      {
        type: 'gazetteer',
        tag: '明清三大官方祭坛',
        book: '《古今图书集成·职方典》卷748、《康熙重修沭阳县志》',
        quote: '社稷坛在治西三里，明洪武初建，春秋仲月上戊日致祭。',
        note: '今已融入沭城街道西关片区城市街区，坐标为方志方位推算值（未实测）。',
      },
    ],
    arts: '五色方坛寄岁稔，右社春祈佑淮北沃野。',
  },
  relic_shanchuantan: {
    id: 'relic_shanchuantan',
    name: '风云雷雨山川坛（南坛）',
    shortName: '山川坛·南坛',
    category: 'wall-relic',
    coord: [118.7712, 34.1314],
    precision: 'approximate',
    radius: 220,
    eraLabel: '明洪武初建 · 南坛',
    modernRef: '县治西南半里（迎薰门西南老沭河南岸一带，方志方位推定）',
    intro:
      '亦称「南坛」，明洪武初建，露天青石方坛，合祀境内风云雷雨、山川及城隍神位，每年春秋致祭祈求风调雨顺、无水旱之灾。',
    citations: [
      {
        type: 'gazetteer',
        tag: '明清三大官方祭坛',
        book: '《古今图书集成·职方典》卷748、《康熙重修沭阳县志》',
        quote: '风云雷雨山川坛在治西南半里，合祀风云雷雨、山川及城隍神位。',
        note: '坐标按县治西南半里方位推算（未实测）。',
      },
    ],
    arts: '南坛烟水连前沭，春秋祈岁求风调雨顺。',
  },
  relic_yilitan: {
    id: 'relic_yilitan',
    name: '沭阳邑厉坛旧址',
    shortName: '邑厉坛',
    category: 'wall-relic',
    coord: [118.7738, 34.1388],
    precision: 'approximate',
    radius: 240,
    eraLabel: '明洪武九年（1376）陈本立建',
    modernRef: '老城北郊/治西一里（方志并载「治北半里」与「县治西一里」，文献方位推定）',
    intro:
      '明洪武九年（1376）知县陈本立建。用于清明、中元（七月十五）、十月朔日祭祀境内无主孤魂，祭祀时须迎请城隍神主坛监察。',
    citations: [
      {
        type: 'gazetteer',
        tag: '明清三大官方祭坛',
        book: '《康熙重修沭阳县志》《古今图书集成·职方典》卷748',
        quote: '明洪武九年知县陈本立建……迎请城隍神主坛监察无祀孤魂。',
        note: '兼采「治西一里 / 治北半里」两说，坐标为文献推算值（未实测）。',
      },
    ],
    arts: '三节迎城隍主坛，安抚幽魂以靖乡里。',
  },
  relic_qingyuan: {
    id: 'relic_qingyuan',
    name: '清源真君庙旧址',
    shortName: '清源真君庙',
    category: 'wall-relic',
    coord: [118.7726, 34.1351],
    precision: 'approximate',
    radius: 140,
    eraLabel: '明清官民水神古祠',
    modernRef: '县治西六十余步（今紫藤花园小区西侧城内街区，文献推定）',
    intro:
      '《古今图书集成·职方典》卷748载「清源真君庙在治西六十余步」，奉祀护佑江河水土平安的清源妙道真君，紧依旧县衙西侧。',
    citations: [
      {
        type: 'gazetteer',
        tag: '职方典祠庙考',
        book: '《古今图书集成·职方典》卷748',
        quote: '清源真君庙在治西六十余步。',
        note: '坐标按县衙西侧六十余步推算（未实测）。',
      },
    ],
    arts: '邻署一水神祠，寄托昔年沭水安澜之愿。',
  },
  relic_guandi: {
    id: 'relic_guandi',
    name: '沭阳关帝庙旧址',
    shortName: '关帝庙',
    category: 'wall-relic',
    coord: [118.7802, 34.1352],
    precision: 'approximate',
    radius: 150,
    eraLabel: '明清武庙官祀',
    modernRef: '城内东北草巷口街北（老城东北部，1997县志亦列「城区古建筑」）',
    intro:
      '《职方典》《淮安府志》载位于「城内东北草巷口街北」，为明清县城武庙官祀与忠义信仰中心，与东南文庙文运并立。',
    citations: [
      {
        type: 'gazetteer',
        tag: '武庙官祀',
        book: '《古今图书集成·职方典》卷748 & 1997版《沭阳县志》',
        quote: '关帝庙在城内东北草巷口街北；城区古建筑：怀文书院、招德寺、关帝庙、城北公园等。',
        note: '坐标为城内东北片区文献推定值（未实测）。',
      },
    ],
    arts: '东北草巷香火盛，武庙忠义千秋仰。',
  },
  relic_bala: {
    id: 'relic_bala',
    name: '𧈢蜡庙（八蜡庙）旧址',
    shortName: '𧈢蜡庙',
    category: 'wall-relic',
    coord: [118.7805, 34.1306],
    precision: 'approximate',
    radius: 260,
    eraLabel: '明清岁末农神官方祀庙',
    modernRef: '老城南东农桑郊野一带（遗址无存，文献意象锚点）',
    intro:
      '见载于《古今图书集成·职方典》卷748及《淮安府志》沭阳祠庙考，亦称八蜡庙。每年岁末腊月合祭先啬、司啬等八位农神，祈祝丰年无灾。',
    citations: [
      {
        type: 'gazetteer',
        tag: '明清农事礼制',
        book: '《古今图书集成·职方典》卷748、《淮安府志》',
        quote: '沭阳县……𧈢蜡庙（八蜡庙），岁末合祭农神。',
        note: '原址无实测坐标，作县城东南农桑郊野礼制锚点展示。',
      },
    ],
    arts: '腊月八蜡报岁功，淮北农家祈丰年。',
  },
  relic_longwangmiao: {
    id: 'relic_longwangmiao',
    name: '张家沟龙王庙旧址',
    shortName: '龙王庙·张家沟',
    category: 'cultural',
    coord: [118.748, 34.138],
    precision: 'approximate',
    radius: 500,
    eraLabel: '明清沭水分流处祈雨古庙',
    modernRef: '县治西五里张家沟（今沭城街道西郊老沭水分流带，文献方位推定）',
    intro:
      '《职方典》卷748载「龙王庙在治西五里张家沟，沭水至此分流」。系明清官民于沭水要津祈雨防涝之水神庙。',
    citations: [
      {
        type: 'gazetteer',
        tag: '职方典祠庙考',
        book: '《古今图书集成·职方典》卷748',
        quote: '龙王庙在治西五里张家沟，沭水至此分流。',
        note: '坐标按县城西五里张家沟大致方位推定（未实测）。',
      },
    ],
    arts: '沭水西来分流处，古庙犹记祈雨声。',
  },
  relic_chuwangmiao: {
    id: 'relic_chuwangmiao',
    name: '韩山楚王庙旧址',
    shortName: '楚王庙·韩山',
    category: 'cultural',
    coord: [118.972, 34.342],
    precision: 'approximate',
    radius: 650,
    eraLabel: '汉时建 · 明永乐九年（1411）重修',
    modernRef: '今韩山镇韩山下（方志载「县治东北六十里韩山下」）',
    intro:
      '《古今图书集成·职方典》卷748载「楚王庙在治东北六十里韩山下，汉时建，明永乐九年重修」，为沭阳县境见诸文献年代最早的古庙之一。',
    citations: [
      {
        type: 'gazetteer',
        tag: '职方典祠庙考',
        book: '《古今图书集成·职方典》卷748',
        quote: '楚王庙在治东北六十里韩山下，汉时建，明永乐九年重修。',
        note: '立足今韩山脚下文献方位推定（未实测）。',
      },
    ],
    arts: '孤峰韩山苍翠间，两汉楚王庙貌古。',
  },
  relic_dongyuemiao: {
    id: 'relic_dongyuemiao',
    name: '阴平东岳庙及四境东岳祠体系',
    shortName: '东岳庙·阴平等',
    category: 'cultural',
    coord: [118.672, 34.236],
    precision: 'approximate',
    radius: 800,
    eraLabel: '元明以来四境东岳祀庙',
    modernRef: '今庙头镇（古阴平镇，治西北四十里）；方志另载治西北九十里（元建）、城南里许（明建）、治东北五里东流镇共四处',
    intro:
      '据《古今图书集成·职方典》卷748载，沭阳县境内共有东岳庙四处：一在治西北四十里阴平镇（元建）、一在治西北九十里（元建）、一在城南里许（明建）、一在治东北五里东流镇，构成覆盖全县四境的泰山东岳信仰网络。',
    citations: [
      {
        type: 'gazetteer',
        tag: '职方典祠庙考',
        book: '《古今图书集成·职方典》卷748',
        quote: '东岳庙四处：治西北四十里阴平镇（元建）、治西北九十里（元建）、城南里许（明建）、治东北五里东流镇。',
        note: '以古阴平镇（今庙头镇）为代表锚点（未实测）。',
      },
    ],
    arts: '阴平东流四境祀，泰山香火贯古今。',
  },
  relic_taishanxinggong: {
    id: 'relic_taishanxinggong',
    name: '北九十里泰山行宫',
    shortName: '泰山行宫·北九十里',
    category: 'cultural',
    coord: [118.842, 34.395],
    precision: 'approximate',
    radius: 1200,
    eraLabel: '明清鲁南香道古行宫',
    modernRef: '东岳庙体系以北九十里处（今青伊湖—桑墟—高墟北疆九十里古道一带推定）',
    intro:
      '见载于《淮安府志》及《职方典》沭阳祠庙考，位于东岳庙体系以北九十里处，系鲁南泰安朝山香道与北疆乡社祀碧霞元君、泰山神之行宫。',
    citations: [
      {
        type: 'gazetteer',
        tag: '明清祠庙名录',
        book: '《古今图书集成·职方典》卷748、《淮安府志》',
        quote: '东岳庙以北九十里处泰山行宫。',
        note: '依「以北九十里处」里距推算北疆参考锚点（未实测）。',
      },
    ],
    arts: '北疆九十里古香道，遥接岱宗碧霞祠。',
  },
  relic_sanguanmiao: {
    id: 'relic_sanguanmiao',
    name: '三官庙（三官殿）旧址',
    shortName: '三官庙',
    category: 'cultural',
    coord: [118.786, 34.129],
    precision: 'approximate',
    radius: 450,
    eraLabel: '明清三元水陆古庙',
    modernRef: '沭城街道及县境水乡聚落（1997县志亦载明万历三十五年三官殿铁钟遗存）',
    intro:
      '见载于《职方典》沭阳祠庙考，合祀天官、地官、水官三元大帝；1997版《沭阳县志》亦载明万历三十五年（1607）三官殿铸铁钟遗存。',
    citations: [
      {
        type: 'gazetteer',
        tag: '职方典与县志文物',
        book: '《古今图书集成·职方典》卷748 & 1997版《沭阳县志》',
        quote: '三官庙……明万历三十五年（1607）三官殿铁钟。',
        note: '作县城东关—水乡聚落参考锚点展示（未实测）。',
      },
    ],
    arts: '三元赐福护水乡，万历铁钟留清响。',
  },
};

/* ==================== 6. 专题、县志、人物与寻根数据 ==================== */
export const DEBATE_LIST: DebateItem[] = [
  {
    id: 'd0',
    order: '00',
    school: 'shuyang',
    tag: '经文起点 · 两派共本',
    stance: 'baseline',
    book: '《春秋·成公九年》《春秋·定公六年》',
    year: '前582 / 前537年',
    isVerbatimQuote: true,
    quote: '城中城。',
    desc: '两派共同出发点：仅三字，未言城名与方位，留出千年诠释空间；分歧皆由此衍生。',
  },
  {
    id: 'd1',
    order: '01',
    school: 'shuyang',
    tag: '沭阳说 · 注疏之始',
    stance: 'pro',
    book: '杜预注《左传·成公九年》（西晋）',
    year: '西晋',
    isVerbatimQuote: true,
    quote: '中城，鲁邑也，在东海廪丘县西南。',
    desc: '去古未远的西晋注疏，把中城训为实有城邑；「廪丘」与「厚丘」形近，遂启地望之争。',
  },
  {
    id: 'd2',
    order: '02',
    school: 'shuyang',
    tag: '沭阳说 · 地望坐实',
    stance: 'pro',
    book: '《后汉书·郡国志》厚丘县注（唐·李贤）',
    year: '唐',
    isVerbatimQuote: true,
    quote: '县西南有中乡城，今海州之沭阳县也。',
    desc: '唐人注引坐实地望，把中乡城系于海州沭阳，为「厚丘即中城」添一条关键注疏链。',
  },
  {
    id: 'd3',
    order: '03',
    school: 'shuyang',
    tag: '沭阳说 · 舆地考证',
    stance: 'pro',
    book: '顾祖禹《读史方舆纪要》（卷二十二）',
    year: '明末清初',
    isVerbatimQuote: true,
    quote: '建陵城，古郯国地，亦曰中城，后属鲁。',
    desc: '以建陵故城当中城，把汉魏城址与春秋记载打通，成为沭阳说最核心的舆地论证。',
  },
  {
    id: 'd4',
    order: '04',
    school: 'shuyang',
    tag: '沭阳说 · 方志起点',
    stance: 'pro',
    book: '康熙《沭阳县志》（四卷）',
    year: '1674 年',
    isVerbatimQuote: false,
    quote: '（方志纪要）沿革只系于郯国，未给中城立条。',
    desc: '现存最早官修沭阳志只系沿革于郯国，未给中城立条——此说在方志中起步甚晚。',
  },
  {
    id: 'd5',
    order: '05',
    school: 'shuyang',
    tag: '沭阳说 · 考据集成',
    stance: 'pro',
    book: '民国《重修沭阳县志》',
    year: '1918 年',
    isVerbatimQuote: false,
    quote: '（方志纪要）论中城最详，写入沿革、古迹、官师、诗、赋五处。',
    desc: '集大成式梳理历代注疏与诗赋，把中城之辩系统纳入县志体例，保存大量咏怀材料。',
  },
  {
    id: 'd6',
    order: '06',
    school: 'shuyang',
    tag: '沭阳说 · 当代口径',
    stance: 'official',
    book: '《沭阳县志（1987—2005）》· 县政府官网',
    year: '2005 年至今',
    isVerbatimQuote: false,
    quote: '（官方口径）鲁成公九年（前582），在今县城西北建中城邑，位于鲁南境。',
    desc: '官方沿革采纳沭阳说，确立建城史坐标；学界曲阜说仍在，本图两说并列不作裁断。',
  },
  {
    id: 'd7',
    order: '07',
    school: 'qufu',
    tag: '曲阜说 · 经传之基',
    stance: 'dissent',
    book: '《谷梁传·成公九年》及范甯注',
    year: '战国至东晋',
    isVerbatimQuote: true,
    quote: '城中城者，非外民也。范甯注：讥公不务德政，恃城以自固，不复能卫其人民。',
    desc: '经传「非外民」＋范甯注讥恃城自固，是内城说义理根基；所讥在德政而非城址。',
  },
  {
    id: 'd8',
    order: '08',
    school: 'qufu',
    tag: '曲阜说 · 疆域考证',
    stance: 'dissent',
    book: '江永《春秋地理考实》（清）',
    year: '清乾隆间',
    isVerbatimQuote: true,
    quote: '鲁地当不能至此……则是鲁城之内城耳。',
    desc: '以春秋鲁国实际疆域逐层排除厚丘、廪丘，主张中城为曲阜内城，是曲阜说的核心论证。',
  },
  {
    id: 'd9',
    order: '09',
    school: 'qufu',
    tag: '曲阜说 · 近现代申说',
    stance: 'dissent',
    book: '竹添光鸿《左氏会笺》· 杨伯峻《春秋左传注》',
    year: '清末至今',
    isVerbatimQuote: false,
    quote: '（近现代注本纪要）据《谷梁传》，中城即鲁都曲阜之内城。',
    desc: '两家申明内城说，曲阜宫城考古被引为旁证，此派近现代响应较多但非无异议。',
  },
];

export const WALL_CHRONICLE: WallEvent[] = [
  {
    year: '1512',
    reign: '明正德七年',
    leader: '知县 易瓒',
    title: '始筑土城，告别有城无墙',
    detail:
      '此前沭城有城无墙，正德六年流寇入境祸害甚烈。河南肃宁人易瓒始筑土城：周长2981.3米（专题载894丈4尺），高7.6米，范围约今西关一带。',
  },
  {
    year: '1592—1594',
    reign: '明万历二十/二十二年',
    leader: '知县 徐可达',
    title: '拟砖重建，遇河决而止',
    detail:
      '徐可达丈量筹划砖城，拟用砖220.3万块、灰8550担，拟采马厂蒯草烧砖，工程行至一半因大河决口被迫停工。',
  },
  {
    year: '1596 / 1616',
    reign: '明万历二十四/四十四年',
    leader: '知县 杜从心',
    title: '建成「船形」砖城，四门无北门',
    detail:
      '建成周长2520米（840丈）砖城，城楼5座、窝铺1座、城垛1797个。城形东西长、南北窄如航船，北为船底不设北门防「漏水」，设承晖、宣义、迎薰、聚奎四门。',
  },
  {
    year: '1642—1644',
    reign: '明崇祯十五—十七年',
    leader: '知县 刘士璟 / 石炜然',
    title: '加高城垛、凿护城河、建敌楼',
    detail: '崇祯十五年加高城垛并于四周开凿护城河，十七年增建敌楼四座以固城防。',
  },
  {
    year: '1668',
    reign: '清康熙七年六月十七日',
    leader: '郯城8.5级大地震波及',
    title: '强震毁城，南城塌半',
    detail: '强震致城内屋宇倒塌无数，招德寺等古迹损毁，南城墙塌半、垛堞全毁。',
  },
  {
    year: '1674',
    reign: '清康熙十三年',
    leader: '知县 张奇抱',
    title: '修复城垛并修康熙《沭阳县志》',
    detail: '张奇抱以廉能称，修复城池加垛如旧，并与邑人胡简敬历时十月辑成现存最早县志。',
  },
  {
    year: '1766',
    reign: '清乾隆三十一年',
    leader: '知县 钱汝恭（县志作倪学）',
    title: '大规模重建砖城与护城河泊岸',
    detail:
      '因水灾城墙倒塌殆尽，乾隆三十一年动工重建：周长950丈7尺，建门台城楼4座、炮台1座、门军房4所、石泊岸160丈（耗银专题载73778两、县志载7578两）。',
  },
  {
    year: '1892—1903',
    reign: '清光绪十八—二十九年',
    leader: '知县 高振声 / 叶元鋆',
    title: '聚奎门倾圮、东西门重建、迎薰门拆',
    detail:
      '光绪十八年聚奎门楼倒塌未再复修；二十八年募捐重修承晖、宣义二门楼；二十九年迎薰门楼倾危拆除。',
  },
  {
    year: '1938 / 1958',
    reign: '民国27年 / 1958年',
    leader: '县长 夏鼎文 / 建国后城建',
    title: '城墙拆除与城市通衢更新',
    detail:
      '专题载民国27年（1938）11月奉令拆除城墙；县志载抗战损毁一部分、1958年因建设需要拆除旧城墙，城廓渐成通衢大道。',
  },
  {
    year: '1987',
    reign: '当代文保发现',
    leader: '沭阳县政府',
    title: '疏浚沭河重现道光十八年古城墙碑迹',
    detail:
      '出土清道光十八年（1838）王梦龄监修青石碑记，地方政府对残垣作保护性修补并刻「整治沭河，此段复修」碑记。',
  },
];

export const WALL_DISCREPANCIES: WallDiscrepancy[] = [
  {
    item: '易瓒始筑土城',
    monograph: '正德七年（1512）',
    gazetteer: '正德七年（1512）',
    resolution: '两源完全一致',
  },
  {
    item: '徐可达筹建砖城',
    monograph: '万历二十年（1592）',
    gazetteer: '万历二十二年（1594）',
    resolution: '相差两年，并列存疑',
  },
  {
    item: '杜从心砖城建成',
    monograph: '万历二十四年（1596）',
    gazetteer: '万历四十四年（1616）',
    resolution: '相差二十年，并列待考',
  },
  {
    item: '乾隆重建主持与耗银',
    monograph: '钱汝恭 · 73,778 两',
    gazetteer: '倪学 · 7,578 两',
    resolution: '人名与银数出入，并列存考',
  },
  {
    item: '城墙最终拆除',
    monograph: '民国27年（1938）11月',
    gazetteer: '抗战毁部、1958年拆除',
    resolution: '或1938主体拆、1958残部清',
  },
];

export const SHUCHENG_FOLK_RHYMES: string[] = [
  '走过清江到过淮，不如沭阳城内街。',
  '东关到西关，十里不转弯。',
  '骡马街，大元头，紧靠东关城门楼。',
  '屎河埃，四老巷，河南边是南关荡。',
  '东关城楼往东眺，东边就是上寺庙。',
];

export const SONG_JIANG_STAGES: SongJiangStage[] = [
  {
    step: 1,
    siteId: 'sj_huaiyang',
    time: '宣和元年—三年二月（1119—1121）',
    place: '梁山泊 → 淮阳军',
    title: '转战京东，南克淮阳军',
    detail:
      '宋江等于梁山泊起义，以游击战术纵横山东、河南。宣和三年二月南下攻取淮阳军（今睢宁、宿迁一带），剑指重镇楚州（今淮安）。',
    source: '综合史料整理',
  },
  {
    step: 2,
    siteId: 'sj_shuyang',
    time: '宣和三年（1121）春',
    place: '沭阳县境',
    title: '王师心独引兵设伏，宋江大败',
    detail:
      '沭阳县尉王师心（进士出身）于境上设伏。宋江傍晚入境、地势不熟，突遭迎头痛击而遁。此役成起义由盛转衰之关键转折点。',
    source: '《王师心墓志铭》',
  },
  {
    step: 3,
    siteId: 'sj_sangxu',
    time: '宣和三年（1121）春',
    place: '桑墟湖区',
    title: '放弃楚州，桑墟夺船十余只',
    detail:
      '兵败沭阳后，宋江放弃南犯淮安，退至湖沼纵横的桑墟镇一带，夺取官船十余只，水路东走海州。',
    source: '地方史料与水系互证',
  },
  {
    step: 4,
    siteId: 'sj_haizhou',
    time: '宣和三年（1121）五月',
    place: '海州（今连云港）',
    title: '张叔夜伏兵焚舟，擒副帅受降',
    detail:
      '海州知州张叔夜募死士千人设伏，诱敌离船后举火焚舟，擒其副帅。宋江退路断绝被迫投降，起义结束。',
    source: '《宋史·张叔夜传》',
  },
];

export const ADMIN_CHRONOLOGY: AdminRecord[] = [
  { period: '夏、商', detail: '地理区域属徐州。' },
  { period: '西周 · 春秋', detail: '周属青州；春秋末为鲁国南境（鲁成公九年即前582年筑中城邑于今县城西北）。' },
  { period: '战国 · 秦', detail: '战国属楚国；秦统一后初属薛郡，后改属郯郡。' },
  {
    period: '西汉',
    detail: '武帝始置厚丘县，属东海郡（治厚镇）——两千余年建县史肇始；景帝封卫缩（百科作卫绾）于建陵，成帝封阴平侯。',
    highlight: true,
  },
  { period: '东汉 · 魏晋', detail: '东汉废侯国置阴平、建陵二县；曹魏立东海国领11县；西晋裁阴平县封鲁芝。' },
  { period: '南朝宋 · 梁', detail: '宋元嘉四年（427）省厚丘置僮县（侨县）；梁天监五年（506）废僮县置僮阳郡。' },
  { period: '东魏 · 南朝陈', detail: '东魏武定七年（549）改僮阳郡为沭阳郡，兼置下城、临渣、服武、怀文四县；陈太建五年（573）占领沭阳郡。' },
  {
    period: '北周（578）',
    detail: '建德七年（578）改怀文县为「沭阳县」，因县治处于沭河北岸得名，县名自此固定沿用至今。',
    highlight: true,
  },
  { period: '隋 · 唐 · 宋元', detail: '隋开皇废郡、县治迁入今沭城并属海州（大业十三年百科补充一度称沭州）；唐武德八年（625）省厚丘入沭阳，总章间短属泗州后复属海州；五代宋元沿唐制。' },
  { period: '明 · 清', detail: '明洪武从海州析出隶淮安府（81里9乡）；清雍正二年（1724）海州升为直隶州，沭阳直属江苏省（旧志作海州府）。' },
  { period: '民国', detail: '民国2年属徐海道，17—37年属东海专员公署/徐海行政公署；抗战时期境边并存沭阳、潼阳、泗沭、东海、灌云等抗日民主政府。' },
  {
    period: '1948—1996',
    detail: '1948年3月8日全境解放；1949年5月撤潼阳等县并归沭阳隶淮阴专署；1953年安峰等3区划归东海；1983年属淮阴市；1996年7月19日国务院批准设立地级宿迁市，8月正式划归。',
    highlight: true,
  },
  {
    period: '2011—2025',
    detail: '2011年11月列为江苏省直管县三个试点之一；2013年撤沭城镇设沭城、梦溪、南湖、七雄、章集、十字6街道；截至2025年末辖6个街道、23个镇、1个乡及1个国家级经开区（续补据百度百科）。',
  },
];

/**
 * 县志「建置沿革表」13 条 ←→ 沙盘「朝代档案」17 期的显式映射。
 * 县志一行常覆盖沙盘多期；沙盘一期只回指一个县志条目（SY-17 回指 2011—2025）。
 */
export const ADMIN_PERIOD_ERAS: Record<string, string[]> = {
  '夏、商': [],
  '西周 · 春秋': [],
  '战国 · 秦': ['SY-01'],
  西汉: ['SY-02'],
  '东汉 · 魏晋': ['SY-03', 'SY-04'],
  '南朝宋 · 梁': ['SY-05'],
  '东魏 · 南朝陈': ['SY-05'],
  '北周（578）': ['SY-06'],
  '隋 · 唐 · 宋元': ['SY-07', 'SY-08', 'SY-09', 'SY-10', 'SY-11'],
  '明 · 清': ['SY-12', 'SY-13'],
  民国: ['SY-14', 'SY-15'],
  '1948—1996': ['SY-16', 'SY-17'],
  '2011—2025': ['SY-17'],
};

export const ERA_ADMIN_PERIOD: Record<string, string> = Object.fromEntries(
  Object.entries(ADMIN_PERIOD_ERAS).flatMap(([period, ids]) =>
    ids.map((id) => [id, period] as [string, string]),
  ),
);

export const POPULATION_SERIES: PopulationRecord[] = [
  { period: '明顺治初', yearLabel: '1651', valueWan: 6.13, displayValue: '6.13万', note: '崇祯末至顺治八年逃亡24,184户，仅存15,323户' },
  { period: '清宣统末', yearLabel: '1911', valueWan: 60.05, displayValue: '60.05万', note: '清末休养生息，人口恢复至六十万' },
  { period: '民国22年', yearLabel: '1933', valueWan: 67.98, displayValue: '67.98万', note: '战前高峰，后受抗战与水患折损' },
  { period: '建国初年', yearLabel: '1949', valueWan: 58.69, displayValue: '58.69万', note: '战乱后百废待兴（日军侵占期死伤逾五千）' },
  { period: '破百万年', yearLabel: '1968', valueWan: 101.03, displayValue: '101.03万', note: '全县总人口首次突破百万大关' },
  { period: '县志下限', yearLabel: '1987', valueWan: 137.98, displayValue: '137.98万', note: '1997版《沭阳县志》人口下限权威数据' },
  { period: '当代续补', yearLabel: '2024', valueWan: 166.15, displayValue: '166.15万', note: '2024年末常住人口（百科续补数据）' },
];

export const GAZETTEER_KEY_STATS = [
  { label: '县域面积（1954定型）', value: '2,294', unit: '平方公里', note: '耕地204万亩 · 百科续补2298平方公里' },
  { label: '粮食总产（1987年）', value: '8.7', unit: '亿公斤', note: '全国十大产粮县之一 · 1949年的6.6倍' },
  { label: '韩山蓝晶石储量', value: '718', unit: '万吨', note: '约占全国储量 1/4 · 另有石英砂800万吨' },
  { label: '革命捐躯先烈', value: '4,350+', unit: '人', note: '1948年3月8日全境解放' },
];

export const HISTORICAL_FIGURES: HistoricalFigure[] = [
  {
    id: 'fig_yuji',
    name: '虞姬',
    lifespan: '？—前202',
    eraGroup: 'ancient',
    role: '秦末传奇女性',
    origin: '相传沭阳颜集虞溪村人',
    summary: '项羽爱姬，文武兼备、善歌舞习武艺，随霸王征战四方，千古传诵。',
    sourceNote: '县志概述 PDF 36 · 百科补充籍里',
    mapSiteId: 'cult_yuji',
    mapLayer: 'evolution',
  },
  {
    id: 'fig_zhaolunzhi',
    name: '赵伦之',
    lifespan: '东晋—刘宋',
    eraGroup: 'ancient',
    role: '刘宋领军将军',
    origin: '沭阳旧境（下邳僮县）',
    summary: '刘宋时期起兵助刘裕建立大业，官至领军将军，史称清俭持身。',
    sourceNote: '县志概述 PDF 36',
    mapSiteId: 'site_tongxian',
    mapLayer: 'evolution',
  },
  {
    id: 'fig_shenkuo',
    name: '沈括',
    lifespan: '1031—1095',
    eraGroup: 'ancient',
    role: '北宋科学家 · 曾任沭阳主簿',
    origin: '浙江钱塘人（仕于沭阳）',
    summary: '皇祐六年（1054）荫任沭阳主簿，主政治水惠民，后著《梦溪笔谈》；县城今有梦溪街道与沈括塑像。',
    sourceNote: '县志文物 PDF 16 · 百科词条',
    mapSiteId: 'cult_shenkuo',
    mapLayer: 'evolution',
  },
  {
    id: 'fig_yuanmei',
    name: '袁枚',
    lifespan: '1716—1797',
    eraGroup: 'ancient',
    role: '清代诗人 · 曾任沭阳知县',
    origin: '浙江钱塘人（仕于沭阳）',
    summary: '号随园老人，乾隆初任沭阳知县，明断案狱、劝学兴农，署中手植紫藤为县中名胜文物。',
    sourceNote: '县志文物 PDF 16 · 百科词条',
    mapSiteId: 'relic_xianshu',
    mapLayer: 'boatcity',
  },
  {
    id: 'fig_liuqingyun',
    name: '刘清韵',
    lifespan: '1841—1915',
    eraGroup: 'ancient',
    role: '清代女剧作家 · 东海女史',
    origin: '沭阳人',
    summary: '携十本传奇下江南，江浙名士倾倒，国学大师俞樾自愿作序；著《小蓬莱仙馆传奇》等二十四种。',
    sourceNote: '县志概述 PDF 36 · 百科补充生卒',
    mapSiteId: 'cult_liu_li',
    mapLayer: 'boatcity',
  },
  {
    id: 'fig_liyinggeng',
    name: '李映庚',
    lifespan: '1845—1916',
    eraGroup: 'ancient',
    role: '清末进士 · 中国近代军乐创始人',
    origin: '沭阳人',
    summary: '光绪十五年进士，历任永平、天津、正定知府，以廉洁称；编《军乐稿》四卷，创作中国第一部反帝爱国军乐；1915年反袁世凯复辟辞官归乡。',
    sourceNote: '县志概述 PDF 36 · 百科词条',
    mapSiteId: 'cult_liu_li',
    mapLayer: 'boatcity',
  },
  {
    id: 'fig_wuyinxian',
    name: '吴印咸',
    lifespan: '1900—1994',
    eraGroup: 'modern',
    role: '中国摄影艺术大师 · 电影摄影师',
    origin: '沭城镇人',
    summary: '拍摄《风云儿女》《延安与八路军》《白求恩大夫》等传世影像，获首届百花奖最佳摄影奖，亦曾拍摄旧时沭城承晖门与《晓市》。',
    sourceNote: '县志概述 PDF 36 · 百科词条',
    mapSiteId: 'cult_wuyinxian',
    mapLayer: 'boatcity',
  },
  {
    id: 'fig_songchangrong',
    name: '宋长荣',
    lifespan: '当代',
    eraGroup: 'modern',
    role: '京剧表演艺术家 · 活红娘',
    origin: '沭城镇人',
    summary: '京剧大师荀慧生亲传弟子，以《红娘》一剧驰名海内外，1984年赴港演出轰动剧坛。',
    sourceNote: '百科沭阳名人词条',
    mapSiteId: 'sub_shucheng',
    mapLayer: 'evolution',
  },
  {
    id: 'fig_baiye',
    name: '白夜',
    lifespan: '1919—1988',
    eraGroup: 'modern',
    role: '记者 · 作家',
    origin: '沭阳马厂镇人',
    summary: '原名费启，长期深耕新闻与文学创作，与鲁迅研究专家王士菁、历史学家叶生等共列县志文化名家。',
    sourceNote: '县志概述 PDF 36 · 百科词条',
    mapSiteId: 'cult_machang',
    mapLayer: 'evolution',
  },
  {
    id: 'fig_wangjieyu',
    name: '王洁予',
    lifespan: '民国革命先驱',
    eraGroup: 'revolutionary',
    role: '左联作家 · 革命烈士',
    origin: '沭城东关人',
    summary: '少年创办《共进周刊》，1930年在上海参加「左联」，著《蔷薇河》等作品，任中共黄浦区委书记被捕后坚贞不屈。',
    sourceNote: '百科词条',
    mapSiteId: 'relic_dongxing',
    mapLayer: 'boatcity',
  },
  {
    id: 'fig_wulingsheng',
    name: '吴苓生 · 武同儒 · 吕继英等',
    lifespan: '大革命至解放战争',
    eraGroup: 'revolutionary',
    role: '沭阳革命先驱群体',
    origin: '沭阳各乡镇',
    summary: '1927年中共党组织在沭阳诞生，1930年马厂游行、新河暴动与沭城暴动燃起星火；抗战与解放战争中全县4350余名英雄为国捐躯。',
    sourceNote: '县志概述 PDF 36–37 · 大事记',
    mapSiteId: 'cult_qingyihu',
    mapLayer: 'evolution',
  },
  {
    id: 'fig_zhangxinsheng',
    name: '章新胜 · 乙晓光',
    lifespan: '当代',
    eraGroup: 'modern',
    role: '当代沭阳籍杰出代表',
    origin: '沭阳人',
    summary: '章新胜曾任教育部副部长、联合国教科文组织执委会主席；乙晓光上将曾任军委联合参谋部副参谋长。',
    sourceNote: '百科沭阳名人词条',
    mapSiteId: 'sub_shucheng',
    mapLayer: 'evolution',
  },
];

export const TOWN_ROOT_PROFILES: TownRootProfile[] = [
  {
    id: 'shucheng',
    name: '沭城街道',
    subtitle: '千年县治核心 · 古船城所在',
    focusSiteId: 'site_shucheng',
    layerMode: 'boatcity',
    chunqiu: '郯/鲁边陲活动带',
    han: '近东海郡厚丘故地',
    nanbeichao: '东魏置怀文县 · 北周578年定名「沭阳」',
    mingqing: '明筑船形砖城（四门无北门），清属淮安府/海州府',
    story: '因位于古沭河北岸（水北为阳）而得名「沭阳」，隋开皇迁治以来逾一千四百年文脉不断，沈括、袁枚、吴印咸皆曾于此留下印记。',
    landmarkNote: '承晖门 · 城北公园 · 怀文书院旧址 · 苏州东路',
  },
  {
    id: 'mengxi',
    name: '梦溪街道',
    subtitle: '城东新城 · 以北宋沈括号得名',
    focusSiteId: 'sub_mengxi',
    layerMode: 'evolution',
    chunqiu: '古沭水下游农耕平原带',
    han: '东海郡厚丘县域东缘',
    nanbeichao: '古沭阳郡东郊水乡',
    mingqing: '明清承晖门外东关延伸沃野，2013年撤镇分设梦溪街道',
    story: '北宋科学家沈括皇祐六年任沭阳主簿，治水惠民；今日城东立梦溪街道，纪念「梦溪丈人」与沭阳的千年渊源。',
    landmarkNote: '沈括塑像 · 新沂河南岸 · 迎宾大道',
  },
  {
    id: 'tongyang',
    name: '潼阳镇',
    subtitle: '县西古邑 · 建陵与阴平文脉带',
    focusSiteId: 'site_zhongcheng',
    layerMode: 'evolution',
    chunqiu: '鲁成公九年「中城邑」考据焦点区',
    han: '东海郡建陵侯国（封卫缩/卫绾）及阴平县故地',
    nanbeichao: '南北拉锯要冲 · 524年梁克建陵城',
    mingqing: '西接建陵山、马陵山余脉岗岭，扼齐鲁徐淮咽喉',
    story: '2000年由阴平乡改称潼阳镇；需知南北朝刘宋「僮县」在老县城南六里，而此地实为汉代建陵、阴平故壤，名异实深。',
    landmarkNote: '建陵故城方位 · 阴平城址 · 205国道',
  },
  {
    id: 'zhaxia',
    name: '扎下镇',
    subtitle: '花木重镇 · 厚丘故城文脉带',
    focusSiteId: 'site_houqiu',
    layerMode: 'evolution',
    chunqiu: '郯国南境水乡与青徐古道',
    han: '西汉武帝始置「厚丘县」（治厚镇），建县史发端',
    nanbeichao: '刘宋省厚丘，唐武德八年（625）最终并入沭阳',
    mingqing: '花木农桑兴盛，乾隆间邑中设厚邱书院以怀古',
    story: '承接沭阳两千余年建县第一站厚丘文脉，当代扎下更成为中国花木城核心辐射区，沃野千顷皆成绿海。',
    landmarkNote: '怀文旧治方位 · 花木重镇 · 近郊古道',
  },
  {
    id: 'yanji',
    name: '颜集镇',
    subtitle: '花木大世界核心 · 相传虞姬故里',
    focusSiteId: 'cult_yuji',
    layerMode: 'evolution',
    chunqiu: '古徐鲁交汇平原沃野',
    han: '秦末汉初虞姬故里（虞溪村），汉属东海郡南境',
    nanbeichao: '海州西境农桑村落带',
    mingqing: '花木栽培渐兴，当代成全国闻名花木电商发源地',
    story: '据地方口碑与百科词条，霸王爱姬虞姬为颜集虞溪村人；当代颜集亦以周圈花卉与花木产业闻名江南江北。',
    landmarkNote: '虞溪村文脉 · 颜集花木大世界',
  },
  {
    id: 'sangxu',
    name: '桑墟镇',
    subtitle: '东南水乡门户 · 1121年宋江夺船处',
    focusSiteId: 'sj_sangxu',
    layerMode: 'songjiang',
    chunqiu: '古海岱淮水交汇流域',
    han: '东海郡厚丘东南水网带',
    nanbeichao: '海州属地水系变迁带',
    mingqing: '北宋宣和三年宋江败走此地夺官船赴海州；1958年最早建公社',
    story: '宋时湖荡纵横，见证宋江兵败沭阳后的东撤转折；抗战时期「臭狗阵」拔除桑墟据点，打通苏鲁秘密通道，亦为蚕茧名乡。',
    landmarkNote: '古桑墟湖 · 厚丘故城 · 板材之乡',
  },
  {
    id: 'machang',
    name: '马厂镇',
    subtitle: '苏北革命老区 · 作家白夜故里',
    focusSiteId: 'cult_machang',
    layerMode: 'evolution',
    chunqiu: '古淮夷平原腹地',
    han: '东海郡中西部农垦带',
    nanbeichao: '淮海古道重镇',
    mingqing: '明万历修砖城尝采马厂蒯草烧砖；1930年爆发五一大游行',
    story: '1927年沭阳中共组织诞生后率先成立「穷人会」，1930年5月1日马厂街大游行废除苛捐杂税；也是当代作家白夜故乡。',
    landmarkNote: '1930马厂街纪念地 · 蒯草古烧砖史记',
  },
  {
    id: 'hanshan',
    name: '韩山镇',
    subtitle: '全县最高峰 · 蓝晶石矿脉与抗战热土',
    focusSiteId: 'cult_hanshan',
    layerMode: 'evolution',
    chunqiu: '青徐平原丘陵地标带',
    han: '东海郡东北山湖带',
    nanbeichao: '沂沭水患与山麓聚落带',
    mingqing: '韩山独立平原，青伊湖南岸曾为康熙/民国县北界线',
    story: '韩山蕴藏718万吨蓝晶石（约占全国储量四分之一）；邻近青伊湖口头庄保卫战十二民兵英勇就义，浩气长存。',
    landmarkNote: '韩山蓝晶石矿带 · 青伊湖 · 沭新河',
  },
];

/* ==================== 7. 沭城商业繁华度演变热力数据（明代—当代） ==================== */
export const COMMERCIAL_PROSPERITY_ERAS: CommercialEraMeta[] = [
  {
    id: 'ming',
    label: '明万历 · 船城初兴',
    shortLabel: '明万历',
    period: '1512—1644',
    summary:
      '砖城合围成型，城内大街东西贯通县署与文庙，商贸集中于衙前街市与南门迎薰门渡口，东关、西关初成附郭草市。',
  },
  {
    id: 'qing',
    label: '清乾隆至清末 · 城内大街极盛',
    shortLabel: '清代极盛',
    period: '1736—1911',
    summary:
      '「走过清江到过淮，不如沭阳城内街」——东关、城内、西关一条长街贯通十里，青砖小瓦、石板铺地，骡马街、鱼市口、三和公药店、染坊槽坊鳞次栉比。',
  },
  {
    id: 'republic',
    label: '民国时期 · 东关晓市与南关商埠',
    shortLabel: '民国商埠',
    period: '1912—1948',
    summary:
      '城墙渐圮而商贸外溢：东关承晖门外骡马街与晓市（吴印咸1923年摄《晓市》）达到顶峰，牙科、西药房、皮草行与南关新市并行繁荣。',
  },
  {
    id: 'modern',
    label: '当代沭城 · 商圈南移与老街焕新',
    shortLabel: '当代南移',
    period: '1990—今',
    summary:
      '城市主商圈跨过老沭河南移至人民中路（中央城市广场、润玛广场、蓝天商贸城）及上海中路轴线，城内大街则作为省级地名文化遗产与文旅老街复建焕新。',
  },
];

export const COMMERCIAL_ZONES: CommercialZone[] = [
  {
    id: 'zone_chengnei_core',
    name: '城内大街中段 · 县署前街',
    shortName: '城内大街中段',
    coord: [118.7764, 34.1334],
    radiusMeters: 280,
    modernAnchor: '城内大街 × 北京北路至政园小区段（紫藤花园—迎薰门核心轴）',
    axisDeg: 118,
    elongation: 1.75,
    eras: {
      ming: {
        intensity: 76,
        trades: ['官盐栈', '粮行', '文房书肆', '杂货铺'],
        headline: '县衙门前石板街市初成',
        record:
          '万历砖城建成后，知县衙署坐落街北，往来公干士绅与乡民云集，形成以米粮、布匹、纸墨为主的城中正街。',
        source: '《沭阳县志·建置/城建》参录',
      },
      qing: {
        intensity: 98,
        trades: ['三和公药店', '皮草行', '粮行', '绸缎庄', '银楼钱庄'],
        headline: '青砖小瓦、石板铺地的全县商贸心脏',
        record:
          '全县政治经济文化中枢，名号「三和公药店」、大粮行、皮草行与钱庄林立街两侧，晨昏肩摩踵接，民间赞称「走过清江到过淮，不如沭阳城内街」。',
        source: '江苏省省级地名文化遗产《城内大街》条目',
      },
      republic: {
        intensity: 88,
        trades: ['三和公药店', '现代牙科诊所', '百货洋行', '照相馆', '茶馆'],
        headline: '老字号与近代新式行当并存',
        record:
          '除传统中药铺、粮行与皮草行外，民国年间陆续出现牙科诊所、钟表修理、照相馆与新式书局，仍为全县最繁华主街。',
        source: '《沭阳县志·商业》及地方口碑',
      },
      modern: {
        intensity: 58,
        trades: ['老街历史风貌区', '社区便民零售', '迎薰门文旅打卡', '非遗展陈'],
        headline: '退居文旅与老城生活街区',
        record:
          '大型商业中心南迁人民中路后，城内大街转向历史文化保护，2019年复建迎薰门与吴印咸故居，2023年获评省级地名文化遗产。',
        source: '2023年江苏省省级地名文化遗产名录',
      },
    },
  },
  {
    id: 'zone_dongguan_luoma',
    name: '东关大街 · 骡马街与东关口',
    shortName: '东关大街·骡马街',
    coord: [118.7862, 34.1280],
    radiusMeters: 310,
    modernAnchor: '高德实标「东关大街」（承晖门外上海北路东侧—东关实验小学段）',
    axisDeg: 122,
    elongation: 1.95,
    eras: {
      ming: {
        intensity: 56,
        trades: ['城外草市', '车马歇脚店', '农具铁铺'],
        headline: '承晖门外渡口草市萌芽',
        record:
          '承晖门东出通往海州、淮安官道，因城门宵禁，往来脚夫商旅多于东关外宿歇交易，初成附郭市集。',
        source: '《沭阳县志·城乡建设》',
      },
      qing: {
        intensity: 94,
        trades: ['骡马行', '槽坊酒肆', '麻油坊', '大车店', '盐运堆栈'],
        headline: '「骡马街、大元头，紧靠东关城门楼」',
        record:
          '光绪十一年（1885）建东兴桥贯通前沭河，东关骡马交易与酿酒槽坊极为兴盛，成为苏北重要牲畜与土产集散地。',
        source: '《沭阳县志》及老沭城民谣',
      },
      republic: {
        intensity: 95,
        trades: ['东关晓市', '牲畜牙行', '槽坊', '粮油批发行', '竹木行'],
        headline: '吴印咸镜头里的民国《晓市》巅峰',
        record:
          '1923年摄影大师吴印咸于承晖门东关拍下传世名作《晓市》；彼时东关镇与建陵、东兴并称城厢三镇，早市交易盛况空前。',
        source: '吴印咸1923年老照片档案 & 县志',
      },
      modern: {
        intensity: 64,
        trades: ['东关大街沿街商铺', '社区菜场', '餐饮老店'],
        headline: '保留古街走向的成熟老城生活带',
        record:
          '今高德地图仍完整保留「东关大街」街名与西北—东南原始轴线，串联东兴小区、东关实验小学与沭阳高级中学片区。',
        source: '高德 z=16 实景街区对照',
      },
    },
  },
  {
    id: 'zone_yushikou_nanguan',
    name: '鱼市口 · 迎薰门外南关市集',
    shortName: '鱼市口·南关',
    coord: [118.7740, 34.1328],
    radiusMeters: 240,
    modernAnchor: '迎薰门南侧 × 文峰桥—老沭河沿岸（金地商城/黄金海岸北）',
    axisDeg: 28,
    elongation: 1.5,
    eras: {
      ming: {
        intensity: 62,
        trades: ['河鲜鱼担', '渡口茶棚', '柴草市'],
        headline: '前沭河渡口与水产早市',
        record:
          '出迎薰门过文峰桥即临前沭河与南关荡，渔船泊岸卸货，形成清晨鲜鱼与柴薪交易市口。',
        source: '《沭阳县志·城乡建设》',
      },
      qing: {
        intensity: 86,
        trades: ['鱼市口水产行', '蓝印花布染坊', '豆腐坊', '船运码头'],
        headline: '临水兴起的鱼市口与染坊集群',
        record:
          '依托前沭河水源，河畔聚集成片染坊与鱼市口鲜货行，与南关荡水路货运相接，晨市喧闹。',
        source: '江苏省省级地名文化遗产《城内大街》条目',
      },
      republic: {
        intensity: 80,
        trades: ['水产鲜货市', '染坊', '小百货摊', '南关旅栈'],
        headline: '连通老城与城南公路的过渡商街',
        record:
          '随着公路交通兴起，南关一带成为衔接旧城与南来商旅的枢纽，鱼市口与染坊仍维系旺盛市井活力。',
        source: '地方文史口碑',
      },
      modern: {
        intensity: 70,
        trades: ['老沭河风光带', '北京北路临街商贸', '餐饮茶室'],
        headline: '滨河休闲与老城南门商业带',
        record:
          '前沭河整治为滨水景观带，北京北路沿线商铺连接老城迎薰门与人民中路现代核心商圈。',
        source: '高德实景街区对照',
      },
    },
  },
  {
    id: 'zone_xiguan',
    name: '西关大街 · 宣义门外老街',
    shortName: '西关大街',
    coord: [118.7678, 34.1394],
    radiusMeters: 145,
    modernAnchor: '柴沂北路西侧 × 老沭河北岸西关前街一带',
    axisDeg: 122,
    elongation: 1.65,
    eras: {
      ming: {
        intensity: 58,
        trades: ['西门脚行', '铁匠铺', '土产杂货'],
        headline: '1512 易瓒土城发端与西路商道',
        record:
          '明正德七年易瓒始筑土城起于西关，宣义门外通宿迁、徐州古道，过往商旅催生客栈与铁木作坊。',
        source: '《沭阳县志·城建》',
      },
      qing: {
        intensity: 76,
        trades: ['粮油磨坊', '车马店', '铁木农具铺', '编织行'],
        headline: '「东关到西关，十里不转弯」西端商市',
        record:
          '西关大街与城内大街、东关大街沿西北—东南轴直线贯通，专营徐州、宿迁方向运来的杂粮、煤炭与农具。',
        source: '老沭城民谣与县志',
      },
      republic: {
        intensity: 72,
        trades: ['杂货行', '粮行', '手工织布坊', '车行'],
        headline: '西门外传统手工业与集市带',
        record:
          '城垣破损后西关街面与城内连成一片，手工作坊与乡镇赶集商贩聚集于柴沂路西口。',
        source: '《沭阳县志·商业》',
      },
      modern: {
        intensity: 52,
        trades: ['老旧小区改造片区', '社区商业', '五金建材'],
        headline: '传统居住片区与社区便民商业',
        record:
          '以柴沂北路为界形成安静的传统生活住区，商业密度低于东侧与南侧新商圈。',
        source: '高德实景街区对照',
      },
    },
  },
  {
    id: 'zone_shangsimiao',
    name: '上寺庙 · 屠桥口与圩东门',
    shortName: '上寺庙·屠桥口',
    coord: [118.7896, 34.1261],
    radiusMeters: 240,
    modernAnchor: '东关大街东延段（沭阳高级中学—沭中家属区周边）',
    axisDeg: 122,
    elongation: 1.8,
    eras: {
      ming: {
        intensity: 38,
        trades: ['香火市', '季节庙会'],
        headline: '城东古刹香客与节庆庙会',
        record:
          '位于东关之外，平日人烟疏朗，唯逢初一十五及庙会时节商贩云集。',
        source: '地方风物志',
      },
      qing: {
        intensity: 74,
        trades: ['屠宰肉市', '庙会百货', '席箔行', '香烛铺'],
        headline: '「东关城楼往东眺，东边就是上寺庙」',
        record:
          '东关外扩后，上寺庙、屠桥口与圩东门一线形成肉类屠宰、农副土产与庙会大集，补足城内专业市场空缺。',
        source: '江苏省省级地名文化遗产《城内大街》条目',
      },
      republic: {
        intensity: 78,
        trades: ['圩东门大集', '屠宰行', '布摊杂货', '乡间戏台'],
        headline: '东郊乡镇入城第一商贸节点',
        record:
          '圩寨修建后「圩东门」成为东乡农民挑担入城必经卡口，屠桥口肉市与庙会极其兴旺。',
        source: '地方文史记忆',
      },
      modern: {
        intensity: 56,
        trades: ['社区综合体', '生活超市', '教育配套'],
        headline: '老东关融入现代城市生活网',
        record:
          '旧庙与圩门已化为现代街巷地名记忆，转为东城成熟居住与文教区。',
        source: '高德实景街区对照',
      },
    },
  },
  {
    id: 'zone_renmin_modern',
    name: '人民中路 · 中央城市广场现代商圈',
    shortName: '人民中路商圈',
    coord: [118.7768, 34.1278],
    radiusMeters: 360,
    modernAnchor: '人民中路 × 沈阳路—上海中路（蓝天国际商贸城 / 中央城市广场 / 润玛广场）',
    axisDeg: 32,
    elongation: 1.35,
    eras: {
      ming: {
        intensity: 14,
        trades: ['城南农田', '荒荡芦苇'],
        headline: '老城南郊水田与南关荡湿地',
        record:
          '明代尚处前沭河以南郊野农田与水荡地带，仅沿南行官道有零星村舍。',
        source: '明清舆图地貌复原',
      },
      qing: {
        intensity: 26,
        trades: ['南郊菜圃', '零星茶亭', '砖瓦窑'],
        headline: '清末南关外缘渐见民居',
        record:
          '清末人口增至六十万，南关厢逐步向老沭河南岸延展，仍以农圃与城郊作坊为主。',
        source: '《沭阳县志·城乡建设》',
      },
      republic: {
        intensity: 44,
        trades: ['公路客运栈', '新式米厂', '城南货场'],
        headline: '近代公路开辟带动城南初兴',
        record:
          '民国修建县际公路后，南关以南出现货栈与碾米厂，开启沭阳城区向南生长的序幕。',
        source: '《沭阳县志·交通/城建》',
      },
      modern: {
        intensity: 100,
        trades: ['中央城市广场', '润玛时尚广场', '蓝天国际商贸城', '金融总部', '连锁品牌'],
        headline: '当代沭阳商业重心南移后的第一CBD',
        record:
          '改革开放后尤其是2000年以来，人民中路与上海中路、北京中路交汇区全面崛起，成为今日沭城核心区体量最大、人流最密的城市商业中心。',
        source: '高德地图现代POI实测分布',
      },
    },
  },
];

/* ==================== 8. 城墙与古治所修筑文献侧向并排校勘库 ==================== */
export const WALL_DOC_SOURCES: WallDocumentSource[] = [
  {
    id: 'gazetteer_1997',
    name: '1997版《沭阳县志》',
    shortName: '1997县志',
    era: '当代官修标准本（1997）',
    authorityNote: '江苏科学技术出版社，沭阳县地方志编纂委员会编，记事基准权威',
  },
  {
    id: 'qing_republic_gazetteer',
    name: '清乾隆 / 民国《重修沭阳县志》及专题考',
    shortName: '清民旧志/专题',
    era: '清乾隆—民国（1745—1938）',
    authorityNote: '保存大量康熙、乾隆、光绪修城丈尺与捐修银两明细',
  },
  {
    id: 'fangyu_jiyao',
    name: '清代方志舆地考释（《方舆纪要/寰宇记》系）',
    shortName: '古舆地文献',
    era: '明末清初辑录（含用户提供原文）',
    authorityNote: '汇总《太平寰宇记》《水经注》《魏书地形志》《地理志》等早期文献',
  },
  {
    id: 'heritage_2023',
    name: '省级地名文化遗产《城内大街》条目',
    shortName: '2023地名遗产',
    era: '2023年江苏省省级认定',
    authorityNote: '聚焦东关—城内—西关一条主街与现存路网空间对应关系',
  },
];

export const WALL_TIMELINE_COMPARISON: WallComparisonRow[] = [
  {
    id: 'cmp_huaiwen_earth',
    topic: '早期土城始筑年代与城名归属',
    phaseLabel: '南北朝 · 早期土城',
    conflictExplanation:
      '时间线冲突（相差122年）：《方舆纪要》系古籍与2023地名条目记刘宋元嘉四年（427）筑土城（僮县旧城）；1997版《沭阳县志》则记怀文故城始建于东魏武定七年（549）。实则二者均位于老县城南至西南1—2公里一带，存在「刘宋先筑僮县土城、东魏沿址/近址置怀文与下城」的叠压关系。',
    records: {
      gazetteer_1997: {
        timelineKey: '549_wei_huaiwen',
        dateLabel: '东魏武定七年（549）',
        dimensionLabel: '县城西南约一公里',
        text: '怀文故城：县城西南约一公里，始建于东魏孝静帝武定七年（549），道光二十二年因洪水淤垫仅存古井两口。',
        highlightToken: '东魏武定七年（549）',
      },
      qing_republic_gazetteer: {
        timelineKey: '427_and_549_dual',
        dateLabel: '元嘉四年（427）/ 武定七年（549）并存',
        dimensionLabel: '治南三里—西南一公里',
        text: '旧志既载刘宋元嘉中立僮县筑土城于县南，又载东魏武定七年置怀文、下城二县，隋开皇三年迁治入旧僮阳郡（今沭城）。',
        highlightToken: '427僮县与549怀文分记',
      },
      fangyu_jiyao: {
        timelineKey: '427_song_tongxian',
        dateLabel: '南朝宋文帝元嘉四年（427）',
        dimensionLabel: '县南三里（约1.5公里）',
        text: '下城县，在县南三里……其地又有刘宋旧县城，元嘉四年筑土为之，按即僮县也。',
        highlightToken: '元嘉四年（427）筑土为之',
      },
      heritage_2023: {
        timelineKey: '427_song_huaiwen',
        dateLabel: '宋文帝元嘉四年（427）',
        dimensionLabel: '称「筑怀文土城」',
        text: '大街在宋代以前就已成型，至宋文帝元嘉四年（427）筑怀文土城。',
        highlightToken: '427年筑「怀文土城」（将僮县与怀文合称）',
      },
    },
  },
  {
    id: 'cmp_1512_zhengde',
    topic: '明正德七年（1512）筑城 vs 义军攻毁',
    phaseLabel: '明正德七年（1512）',
    conflictExplanation:
      '事件因果冲突：1997县志与旧志均记正德七年知县易瓒因防流寇而「始筑土城」；2023地名文字简述作「正德七年北方义军攻克，城廓被毁」。合参明史可知：当年刘六刘七起义军南掠淮北，旧县无坚城而遭破，遂促成知县易瓒大筑周长894丈土城以御流寇。',
    records: {
      gazetteer_1997: {
        timelineKey: '1512_build_earth',
        dateLabel: '明正德七年（1512）',
        dimensionLabel: '周894丈4尺（约2981米）',
        text: '明正德七年（1512）知县易瓒始筑土城，起于西关柴沂路一带，周长894丈4尺。',
        highlightToken: '知县易瓒始筑土城',
      },
      qing_republic_gazetteer: {
        timelineKey: '1512_build_earth',
        dateLabel: '明正德七年（1512）',
        dimensionLabel: '高一丈六尺、阔二丈',
        text: '正德七年流寇刘六等扰境，县无城垣，知县易瓒始集民夫筑土城，开四门以守。',
        highlightToken: '因流寇扰境始筑土城',
      },
      fangyu_jiyao: {
        timelineKey: '1512_omitted_focus_yuan',
        dateLabel: '仅溯元季军营（未详正德）',
        dimensionLabel: '城南三里小营等',
        text: '元时有西营、新兴、黑军、东营等为王信、董搏霄所筑；明中叶筑城事未入此段辑录。',
        highlightToken: '侧重元代军营与旧址',
      },
      heritage_2023: {
        timelineKey: '1512_destroyed_by_rebels',
        dateLabel: '明正德七年（1512）',
        dimensionLabel: '城廓被毁',
        text: '明正德七年（1512）北方义军攻克，城廓被毁，万历年间筑砖城。',
        highlightToken: '北方义军攻克、城廓被毁',
      },
    },
  },
  {
    id: 'cmp_wanli_brick',
    topic: '明万历「船形砖城」建成时间与四门形制',
    phaseLabel: '明万历间（1596—1616）',
    conflictExplanation:
      '纪年跨度冲突：专题与旧志多记万历二十四年（1596）知县徐可达首易土为砖；1997版《沭阳县志》则系于万历四十四年（1616）知县杜从心「建成砖城」。二者首尾相接，跨度二十年（始砌于1596，大成于1616），且关于门数有「三门（东、西、南）」与「四门（增小南门聚奎门、无北门）」的表述差异。',
    records: {
      gazetteer_1997: {
        timelineKey: '1616_du_4gates',
        dateLabel: '万历四十四年（1616）',
        dimensionLabel: '周840丈（约2520米）· 四门无北门',
        text: '万历四十四年（1616）知县杜从心建成船形砖城，设正东承晖、正西宣义、正南迎薰、小南聚奎四门，北垣无门。',
        highlightToken: '1616杜从心建成 · 四门无北门',
      },
      qing_republic_gazetteer: {
        timelineKey: '1596_xu_to_1616_du',
        dateLabel: '万历二十四年（1596）—四十四年（1616）',
        dimensionLabel: '周840丈 · 船形围墙',
        text: '万历二十四年知县徐可达倡筑砖城，四十四年杜从心续成，吟「而今连堡三门外，一路围墙似航船」。',
        highlightToken: '1596徐可达始筑—1616续成',
      },
      fangyu_jiyao: {
        timelineKey: 'ming_spatial_anchor',
        dateLabel: '明清通纪',
        dimensionLabel: '沭水在城东南七十步（~110米）',
        text: '县治即僮阳郡旧址……志云：沭水在城东南七十步，引东流七十里，入车路湖。',
        highlightToken: '城东南七十步即临沭水（与迎薰门实距吻合）',
      },
      heritage_2023: {
        timelineKey: 'wanli_3gates_summary',
        dateLabel: '明万历年间',
        dimensionLabel: '东至上海北路、西至柴沂北路',
        text: '万历年间筑砖城，东有承晖门、西有宣义门、南有迎薰门，另有文峰塔、大成殿等建筑。',
        highlightToken: '略提三主门（未单列小南门聚奎门）',
      },
    },
  },
  {
    id: 'cmp_qianlong_rebuild',
    topic: '清乾隆大修砖城：主持人、银两与周长',
    phaseLabel: '清乾隆三十一年（1766）',
    conflictExplanation:
      '人名与经费显著冲突：1997版《沭阳县志》记乾隆三十一年知县倪学重修、耗银7,578两；清代旧志及专题考证则记知县钱汝恭（或前后任交接）请帑73,778两（差十倍，疑为「七万三千」与「七千五百」刻本脱误），周长扩至950丈7尺（约3042米）。',
    records: {
      gazetteer_1997: {
        timelineKey: '1766_nixue_7578',
        dateLabel: '乾隆三十一年（1766）',
        dimensionLabel: '知县倪学 · 银7,578两',
        text: '乾隆三十一年知县倪学主持重修县城，动支银7,578两。',
        highlightToken: '倪学 · 7,578两',
      },
      qing_republic_gazetteer: {
        timelineKey: '1766_qianrugong_73778',
        dateLabel: '乾隆三十一年（1766）',
        dimensionLabel: '周950丈7尺（3042米）· 银73,778两',
        text: '康熙七年大震后城屡圮，乾隆三十一年知县钱汝恭奉檄大建砖城，请帑银73,778两，周950丈7尺。',
        highlightToken: '钱汝恭 · 73,778两 · 周3042米',
      },
      fangyu_jiyao: {
        timelineKey: '1766_not_covered',
        dateLabel: '未及乾隆后期',
        dimensionLabel: '清初成书断限之前',
        text: '清初舆地典籍成书早于乾隆三十一年大修，故仅载明末清初城河格局。',
        highlightToken: '成书早于1766大修',
      },
      heritage_2023: {
        timelineKey: '1766_yuanmei_context',
        dateLabel: '清代乾隆年间',
        dimensionLabel: '县衙在紫藤花园内',
        text: '清袁枚（乾隆八—十年）任知县时，县衙位于现紫藤花园内，手植紫藤留存至今。',
        highlightToken: '补充乾隆初年袁枚县衙实址',
      },
    },
  },
  {
    id: 'cmp_demolition_modern',
    topic: '古城墙最终拆除年代与现代复建',
    phaseLabel: '民国—当代（1938—2019）',
    conflictExplanation:
      '拆除节点冲突：地方专题资料多记民国27年（1938）11月抗战期间因防日军盘踞拆毁城墙；1997版《沭阳县志》则载抗战损毁部分、1958年最终拆除残垣。实为「1938年主体拆除、1958年清理残基、1987年仍偶见城砖残段」。',
    records: {
      gazetteer_1997: {
        timelineKey: '1958_final_clear',
        dateLabel: '抗战毁部 / 1958年拆除',
        dimensionLabel: '1987年尚存零星残基',
        text: '抗日战争期间城墙损毁部分，1958年拆除；至1987年旧城仍可辨环城河与局部城基。',
        highlightToken: '1958年最终拆除',
      },
      qing_republic_gazetteer: {
        timelineKey: '1938_nov_demolish',
        dateLabel: '民国27年（1938）11月',
        dimensionLabel: '坚壁清野拆毁城垣',
        text: '1938年11月抗战军兴，为免日伪军据城固守，动员民众拆毁明清砖城主体。',
        highlightToken: '1938年11月拆毁主体',
      },
      fangyu_jiyao: {
        timelineKey: 'pre_modern_na',
        dateLabel: '清初文献无载',
        dimensionLabel: '—',
        text: '清初古籍未涉近代城垣变迁。',
        highlightToken: '无近代记录',
      },
      heritage_2023: {
        timelineKey: '2019_rebuild_yingxun',
        dateLabel: '2019年复建迎薰门 · 2023年入省级名录',
        dimensionLabel: '城内大街×北京北路实址复建',
        text: '2019年在老沭河北岸、紫藤花园东侧复建南门迎薰门与吴印咸故居，2023年城内大街获评省级地名文化遗产。',
        highlightToken: '2019复建迎薰门',
      },
    },
  },
];

/* ==================== 9. 县志人文 · 古建遗迹深入考据档案 ==================== */
export const GAZETTEER_MONUMENTS: GazetteerMonument[] = [
  {
    id: 'mon_wenfengta',
    name: '文峰塔与文峰桥（东南巽位文运格局）',
    era: '明永乐四年（1406）—清代',
    locationNote: '老城正南迎薰门外至东南巽位、老沭河南岸（约 118.7776°E, 34.1312°N 推算旧址）',
    siteId: 'relic_wenfengta',
    summary:
      '明清州县常于城东南「巽位」筑文峰塔（文笔塔）以振科举文风。沭城因形似航船而「无北门、设双南门」，东南文峰塔与小南门聚奎门、南门外文峰桥（明永乐四年建，原名紫阳桥，崇祯四年改迎薰桥）共同构成老沭城「船头向西、桅塔镇东南」的经典空间意象。',
    anecdote:
      '昔日每逢乡试大比之年，沭阳士子常出迎薰门、过文峰桥，远瞻东南文峰塔影以祈高中。虽古塔在清末民国战乱水患中倾圮不存，但「文峰桥」与老城东南文峰地名一路沿用至今。',
    primaryQuotes: [
      {
        book: '江苏省省级地名文化遗产（2023）· 城内大街',
        quote: '万历年间筑砖城，东有承晖门、西有宣义门、南有迎薰门，另有文峰塔、大成殿等建筑。',
      },
      {
        book: '1997版《沭阳县志·城乡建设》',
        quote: '文峰桥明永乐四年（1406）建，原位于南门外，跨前沭河，旧名紫阳桥，崇祯四年改木桥名迎薰桥。',
      },
    ],
    scholarlyNote:
      '结合古籍「沭水在城东南七十步（约110米）」记载，迎薰门（实测 34.1339°N）南行数十步即跨老沭河至文峰桥，再东南望即古文峰塔巽位所在，与高德现存老沭河河道严丝合缝。',
  },
  {
    id: 'mon_dachengdian',
    name: '沭阳文庙 · 大成殿与儒学（前庙后学 · 左庙）',
    era: '明洪武三年（1370）草创 · 清康熙十二年（1673）鼎建',
    locationNote: '城内大街与四老巷交汇处东侧（扬州路北侧、老沭河北岸、聚奎门以北，1948建陵小学旧址）',
    siteId: 'relic_dachengdian',
    summary:
      '明清「庙学合一」，采用「前庙后学」布局——前大成殿（戟门两侧分设名宦祠、乡贤祠），后明伦堂，东西分设教谕署与训导署。明洪武三年冯益草创于城南，嘉靖四年（1525）蒋旸迁城内，万历三十三年（1605）萧鸣盛复迁城南故址（居县治东南契合「左庙」）；康熙七年地震倾圮，康熙十二年（1673）张奇抱鼎建（胡简敬撰碑记）；1948年秋建陵小学（今沭阳实验小学前身）迁入办学。',
    anecdote:
      '康熙七年（1668）郯城大地震使学宫倾圮，康熙十二年知县张奇抱力谋鼎建、规模较旧制更宏，邑人翰林院侍读胡简敬撰《重修儒学碑记》载入《康熙县志》。',
    primaryQuotes: [
      {
        book: '清《康熙重修沭阳县志》/《古今图书集成·职方典》',
        quote: '前庙后学、左庙右社……洪武三年知县冯益草创，万历三十三年复迁城南故址，康熙十二年张奇抱鼎建。',
      },
      {
        book: '江苏省省级地名文化遗产（2023）· 城内大街',
        quote: '大街两侧店铺林立，青砖小瓦，石板铺地，另有文峰塔、大成殿等建筑，一直是全县政治、经济和文化中心。',
      },
    ],
    scholarlyNote:
      '综合《康熙志》《民国志》与建陵小学（今实验小学）1948年迁入四老巷东旁原学宫旧址办学史实，学宫位于县治东南方、城内大街与四老巷交汇处东侧（扬州路北侧、聚奎门北侧），正与「左庙」礼制及聚奎门轴线互印。',
  },
  {
    id: 'mon_xianshu',
    name: '清代沭阳县衙旧址 · 紫藤花园（袁枚手植藤）',
    era: '元明清县治相承 · 清乾隆八年（1743）袁枚植藤',
    locationNote: '今沭城街道紫藤花园小区（城内大街155号北侧、公园西路南侧，老城中轴偏北坐北朝南）',
    siteId: 'relic_xianshu',
    summary:
      '据古志载「县治即僮阳郡旧址」，明清县署稳居老城中轴偏北（仪门东附土地祠、近侧设马神庙）。清乾隆八年（1743）诗人袁枚任沭阳知县，于署内手植紫藤（「袁公藤」），今为宿迁市重点文物保护单位。民国及建国初期沿用为沭阳县政府大院，后改建为紫藤花园小区。',
    anecdote:
      '袁枚在沭阳两载，每遇大旱水患辄轻骑出迎薰门察看灾情、开仓赈济，去官后仍赋诗「去官犹作沭阳梦，十载怀人一叶舟」。民国及建国初县政府皆驻老衙旧址，后县府搬迁开发住宅，因这株近三百年「袁公藤」而定名「紫藤花园」。',
    primaryQuotes: [
      {
        book: '古方志舆地考释（《方舆纪要》系）',
        quote: '职方氏：正东曰青州，其浸沭，即沭河也。今县治在其阳，故名之。志云：县治即僮阳郡旧址。',
      },
      {
        book: '1997版《沭阳县志·文物》',
        quote: '清代袁枚手植紫藤……民国时期县府一直驻此。',
      },
    ],
    scholarlyNote:
      '考据辨正：部分白话网文误将「县治在其阳」译作「在沭河南面」；依中国古地理通例「山南水北为阳」，沭河属水，其阳实指老沭河北岸，正与今紫藤花园、城内大街全在老沭河之北的地理实景吻合。',
  },
  {
    id: 'mon_huaiwen',
    name: '怀文书院 · 招德寺与城内大街商市群',
    era: '明清—民国（2023省级地名文化遗产）',
    locationNote: '城内大街（东起上海北路、西至柴沂北路）及东关、西关延长段',
    siteId: 'relic_zhaode',
    summary:
      '沭城主干道一脉贯通东西，分东关大街、城内大街、西关大街三段。城内北侧聚集怀文书院、招德寺、关帝庙、城北公园，南侧与东西关厢则分布骡马街、东关口、上寺庙、屠桥口、圩东门、鱼市口、三和公药店、染坊、槽坊、皮草行与粮行。',
    anecdote:
      '怀文书院承东魏「怀文县」古名而来，寄托邑人对千年建置的追怀。清末民初城内大街青砖小瓦、石板铺地，吴印咸1923年所摄《晓市》正是东关城门楼外熙攘商市的永恒定格。',
    primaryQuotes: [
      {
        book: '1997版《沭阳县志·建置区划》',
        quote: '城区古建筑：怀文书院、招德寺、关帝庙、城北公园等。',
      },
      {
        book: '老沭城民间歌谣',
        quote: '走过清江到过淮，不如沭阳城内街；东关到西关，十里不转弯。',
      },
    ],
    scholarlyNote:
      '清末广义沭城建成区（内城砖城约0.35km² + 东/西/南关厢）合共约3.5平方公里，几何中心约在东经118.776°、北纬34.130°一带；20世纪末后现代主商圈南移至人民中路与苏州路轴线。',
  },
];
