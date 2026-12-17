export type AtmosphereMode = 'day' | 'mist' | 'dusk';

export interface AtmosphereConfig {
  id: AtmosphereMode;
  label: string;
  swatch: string;
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  sunColor: string;
  sunDir: [number, number, number];
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  fogColor: string;
  fogDensity: number;
  lanternGlow: number;
  windowGlow: number;
  waterDeep: string;
  waterShallow: string;
  waterSpec: string;
  wetness: number;
  exposure: number;
  particleMode: 'pollen' | 'firefly' | 'mist';
}

export const ATMOSPHERE_CONFIGS: Record<AtmosphereMode, AtmosphereConfig> = {
  day: {
    id: 'day',
    label: '晴日青绿',
    swatch: '#4c8e83',
    skyTop: '#4581b0',
    skyHorizon: '#e6ebdf',
    skyBottom: '#e6e2d3',
    sunColor: '#fff4dc',
    sunDir: [-0.81, 0.77, 0.49],
    sunIntensity: 2.45,
    hemiSky: '#d7e7fa',
    hemiGround: '#e2cbb5',
    hemiIntensity: 2.08,
    rimColor: '#d9eae3',
    rimIntensity: 0.33,
    fogColor: '#d8e0d6',
    fogDensity: 0.0028,
    lanternGlow: 0.0,
    windowGlow: 0.0,
    waterDeep: '#164b4e',
    waterShallow: '#3b847c',
    waterSpec: '#fff6df',
    wetness: 0.0,
    exposure: 1.03,
    particleMode: 'pollen',
  },
  mist: {
    id: 'mist',
    label: '烟雨微茫',
    swatch: '#7ea39d',
    skyTop: '#768d8c',
    skyHorizon: '#d6dfd8',
    skyBottom: '#cfd7cf',
    sunColor: '#eef2ec',
    sunDir: [0.35, 0.58, 0.68],
    sunIntensity: 1.58,
    hemiSky: '#cfdbd5',
    hemiGround: '#b9bab0',
    hemiIntensity: 2.34,
    rimColor: '#e2ebe6',
    rimIntensity: 0.45,
    fogColor: '#d2dcd5',
    fogDensity: 0.0068,
    lanternGlow: 0.12,
    windowGlow: 0.04,
    waterDeep: '#224143',
    waterShallow: '#4e716d',
    waterSpec: '#e6efeb',
    wetness: 1.0,
    exposure: 1.04,
    particleMode: 'mist',
  },
  dusk: {
    id: 'dusk',
    label: '暮色灯市',
    swatch: '#c97843',
    skyTop: '#2f4463',
    skyHorizon: '#e5a16d',
    skyBottom: '#936e56',
    sunColor: '#ffa55e',
    sunDir: [-0.78, 0.24, 0.58],
    sunIntensity: 2.85,
    hemiSky: '#93a6c0',
    hemiGround: '#a07d70',
    hemiIntensity: 1.72,
    rimColor: '#ffc894',
    rimIntensity: 0.88,
    fogColor: '#bd967d',
    fogDensity: 0.0038,
    lanternGlow: 2.4,
    windowGlow: 1.45,
    waterDeep: '#1a2f39',
    waterShallow: '#584e46',
    waterSpec: '#ffb36c',
    wetness: 0.15,
    exposure: 1.08,
    particleMode: 'firefly',
  },
};

export type CityCameraPresetId =
  | 'overview'
  | 'southMoat'
  | 'yingxun'
  | 'chenghui'
  | 'xuanyi'
  | 'jukui'
  | 'yamen'
  | 'lyufu'
  | 'chengjia'
  | 'northWall'
  | 'marketDetail'
  | 'hamlet'
  | 'village'
  | 'streetPlan'
  | 'crossStreet'
  | 'streetWalk'
  | 'aerialTour';

export interface CityCameraPreset {
  id: CityCameraPresetId;
  label: string;
  shortLabel?: string;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export interface CityLandmarkInfo {
  id: string;
  kbId: string;
  /** 对应主 App shuyangData.ts 中的 HistoricalSite.id（有则支持联动 2D 档案与语音解说） */
  siteId?: string;
  /** 无独立配音的礼制/古迹地标，对应 2D HistoricalSite.id（仅跳转 2D 考据详档，不要求语音文件） */
  site2dId?: string;
  name: string;
  subtitle: string;
  category: '城门城防' | '官署文教' | '塔祠寺观' | '水陆街市';
  anchor: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  eraSummary: string;
  dimensionNote: string;
}

/** 60/30/10 宋式宣纸与矿彩美学色板 */
export const SHIP_CITY_UI_PALETTE = {
  paperBg: '#f4efe4',
  cardBg: '#fbf8f0',
  inkText: '#2c3436',
  slateMid: '#6b7780',
  woodMid: '#7d7265',
  ochreAccent: '#b85d3b',
  vermilionSeal: '#a8382b',
} as const;

export interface CityLayerVisibility {
  landmarks: boolean;
  residential: boolean;
  crenellations: boolean;
  trees: boolean;
  labels: boolean;
}

export interface CityLoadStats {
  perimeterMeters: number;
  crenellationCount: number;
  houseCount: number;
  treeCount: number;
  lanternCount: number;
  drawCalls: number;
}

export interface ProjectedLandmarkMarker {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  distance: number;
}

// Three.js 场景坐标。南街与宣义门—承晖门大街的共同节点，北面县署前另有丁字路。
export const CROSS_STREET = {
  x: -8, z: 72,
  eye: [10, 51, 120] as [number, number, number],
  target: [-8, 1.5, 72] as [number, number, number],
};

export const FEATURED_CAMERA_PRESET_IDS: CityCameraPresetId[] = [
  'overview',
  'yingxun',
  'crossStreet',
  'streetPlan',
  'marketDetail',
  'hamlet',
  'village',
  'yamen',
  'jukui',
  'chengjia',
  'streetWalk',
];

export const CITY_CAMERA_PRESETS: CityCameraPreset[] = [
  { id: 'overview', label: '船城·东西土圩全景', shortLabel: '全景', position: [60, 680, 1020], target: [40, 8, 55], fov: 42 },
  { id: 'southMoat', label: '前沭河·南关紫阳观', shortLabel: '南关', position: [65, 220, 760], target: [45, 10, 210], fov: 42 },
  { id: 'yingxun', label: '迎薰门·文峰桥', shortLabel: '迎薰门', position: [20, 17, 266], target: [-8, 11.5, 200], fov: 40 },
  { id: 'crossStreet', label: '十字街 · 城关市心', shortLabel: '十字街', position: CROSS_STREET.eye, target: CROSS_STREET.target, fov: 43 },
  { id: 'chenghui', label: '承晖·富庶东关土圩', shortLabel: '承晖门', position: [1080, 145, 420], target: [820, 10, 70], fov: 42 },
  { id: 'xuanyi', label: '宣义·朴素西关土圩', shortLabel: '宣义门', position: [-960, 125, 360], target: [-740, 10, 55], fov: 42 },
  { id: 'jukui', label: '聚奎·文庙·文峰塔', shortLabel: '文庙·文峰塔', position: [268, 49, 173], target: [224, 6, 89], fov: 44 },
  { id: 'yamen', label: '沭阳县衙·城隍庙', shortLabel: '县衙·城隍', position: [-91, 47, 33], target: [-115, 5, -61], fov: 43 },
  { id: 'lyufu', label: '吕府·王字街双院', shortLabel: '吕府', position: [318, 76, 88], target: [244, 6, -14], fov: 42 },
  { id: 'chengjia', label: '程家大院·渡来佛庵', shortLabel: '东关·程宅', position: [936, 184, 147], target: [766, 4, -7], fov: 42 },
  { id: 'northWall', label: '船底宽水系·荷池', shortLabel: '北垣荷池', position: [140, 175, -520], target: [165, 8, -210], fov: 42 },
  { id: 'marketDetail', label: '十字街 · 沿街铺面', shortLabel: '铺面', position: [4.8, 4.05, 72.4], target: [6.6, 3.04, 61.2], fov: 53 },
  { id: 'village', label: '城外 · 村落田园', shortLabel: '村落', position: [-184, 36, -355], target: [-184, 1.8, -406], fov: 52 },
  { id: 'hamlet', label: '城外 · 泥草民居', shortLabel: '村居', position: [299.8, 3.85, 425.2], target: [297.3, 1.92, 413.8], fov: 52 },
  { id: 'streetPlan', label: '街巷俯瞰', shortLabel: '街巷俯瞰', position: [-12, 1075, 0], target: [-12, 0, -20], fov: 42 },
  { id: 'streetWalk', label: '入城漫步 · 沉浸巡街', shortLabel: '入城漫步', position: [-8, 3.3, 242], target: [-8, 5.2, 199], fov: 50 },
  { id: 'aerialTour', label: '环城巡航', shortLabel: '环城巡航', position: [680, 320, 620], target: [40, 12, 30], fov: 42 },
];

export const CITY_LANDMARKS: CityLandmarkInfo[] = [
  {
    id: 'gate_yingxun',
    kbId: 'SY-L-01',
    siteId: 'gate_yingxun',
    name: '迎薰门',
    subtitle: '正南门 · 跨文峰桥望南关紫阳观',
    category: '城门城防',
    anchor: [-8, 22, 199],
    cameraPos: [20, 17, 266],
    cameraTarget: [-8, 11.5, 200],
    eraSummary:
      '船城正南门，寓意迎纳和薰之风。按 1921 实测《沭阳县城厢图》居南垣中偏西，面向东西贯通的前沭河，门外沿城门轴线跨「文峰桥」直通南关临河街市与紫阳观（南关临南关荡多水患，未筑封闭土城墙）。',
    dimensionNote: '按清乾隆大砖城三券重檐城楼形制复原，三孔石券南接文峰桥，复建总高并列口径 21.05 m / 20.7 m。',
  },
  {
    id: 'gate_jukui',
    kbId: 'SY-L-04',
    siteId: 'gate_jukui',
    name: '聚奎门',
    subtitle: '小南门 · 通学宫望文峰塔',
    category: '城门城防',
    anchor: [325, 16, 100],
    cameraPos: [380, 48, 240],
    cameraTarget: [325, 10, 100],
    eraSummary:
      '志载「沿迎薰门东数十步，小南门曰聚奎门」，奎宿象征文运聚集。门内直通乾隆十六年（1751）新建之学宫文庙与厚丘书院，门外跨聚奎石桥遥对升仙墩七层文峰塔。',
    dimensionNote: '单孔石券门洞 + 单檐歇山小门楼，门外跨前沭河石桥。',
  },
  {
    id: 'gate_chenghui',
    kbId: 'SY-L-02',
    siteId: 'gate_chenghui',
    name: '承晖门',
    subtitle: '正东门（船尾）· 连东关厢土圩',
    category: '城门城防',
    anchor: [621, 22, 59],
    cameraPos: [760, 66, 195],
    cameraTarget: [640, 10, 59],
    eraSummary:
      '船城正东门，紧邻东南尖收船尾。门外跨东护城河「东兴桥」（今长荣桥一带），直连 1921 实测图中最为繁华绵长的东关厢夯土圩大街与东郊迎恩桥。',
    dimensionNote: '重檐三券城楼，城内侧附建东城房（守城兵舍）。',
  },
  {
    id: 'gate_xuanyi',
    kbId: 'SY-L-03',
    siteId: 'gate_xuanyi',
    name: '宣义门',
    subtitle: '正西门（船首）· 连西关厢土圩',
    category: '城门城防',
    anchor: [-649, 22, 59],
    cameraPos: [-800, 66, 195],
    cameraTarget: [-649, 10, 59],
    eraSummary:
      '船城正西门，居 1921 实测西端微斜方壁偏北处，西方属金，寓意宣扬礼义、金汤永固。门外跨西护城河「柴沂桥」，西连带夯土圩墙护卫的西关厢街市。',
    dimensionNote: '重檐三券城楼，城内侧附建西城房，外跨柴沂石桥。',
  },
  {
    id: 'north_enemy_platform',
    kbId: 'CITY-WALL-SHIP-CITY',
    name: '北垣敌台（船底无北门）',
    subtitle: '1921 实测高拱船底 · 无北门',
    category: '城门城防',
    anchor: [60, 14, -254],
    cameraPos: [60, 108, -420],
    cameraTarget: [60, 8, -240],
    eraSummary:
      '县志明载「以如船形，故无北门」——北侧城垣弯曲隆起如船底，在船底开门被认为会引水入船，故终明清两代不开北门，于中段筑突出砖砌马面敌台并配五座窝铺巡守。',
    dimensionNote: '按 1921《沭阳县城厢图》21 控制点重绘，周长归一 3,042 m，高 6.0 m，设 1,880 城垛。',
  },
  {
    id: 'lm_yamen',
    kbId: 'SY-L-07',
    siteId: 'relic_xianshu',
    name: '沭阳县署 · 袁公藤院',
    subtitle: '大门三间 · 中堂五间 · 土地祠与马神庙',
    category: '官署文教',
    anchor: [-115, 18, -86],
    cameraPos: [-56, 54, 18],
    cameraTarget: [-115, 6, -76],
    eraSummary:
      '千年县治行政中枢，坐北朝南（今城内大街155号北侧、公园西路南侧紫藤花园小区）。严格按清代县衙规制精细复原：八字照壁与旌善/申明榜亭、大门三间、仪门三间（东附土地祠）、「公生明」戒石坊、东西六房、中堂（大堂）五间带卷棚抱厦及左右书房各一间，后接二堂三堂、马神庙与清乾隆八年（1743）知县袁枚手植「袁公藤」（宿迁市重点文物保护单位）。',
    dimensionNote: '占地约 96 m × 118 m，参照明清县衙实存规制并融合署内土地祠/马神庙礼制构件。',
  },
  {
    id: 'lm_wenmiao',
    kbId: 'SY-L-08',
    siteId: 'relic_dachengdian',
    name: '沭阳学宫 · 文庙与儒学',
    subtitle: '前庙后学 · 四老巷东侧 · 名宦乡贤二祠',
    category: '官署文教',
    anchor: [224, 18, 89],
    cameraPos: [262, 56, 178],
    cameraTarget: [224, 8, 89],
    eraSummary:
      '契合明清州县「前庙后学、左庙右社」礼制，位于县治东南方、今城内大街与四老巷交汇处东侧（扬州路北侧、老沭河北岸、聚奎门北侧，1948年建陵小学曾设于此）。洪武三年（1370）冯益草创、洪武八年马希颜（《职方典》作冯希颜）初修、嘉靖四年（1525）蒋旸迁入城内、万历三十三年（1605）萧鸣盛复迁城南、康熙十二年（1673）张奇抱鼎建（胡简敬撰碑记）、道光十一年重修。中轴前为大成殿与戟门（两侧名宦祠、乡贤祠），后为明伦堂，东西分设教谕署与训导署，东南耸立魁星楼与文昌祠。',
    dimensionNote: '「前庙后学」礼制文枢，与聚奎门、升仙墩文峰塔形成城东南文运轴线。',
  },
  {
    id: 'lm_houqiu_shuyuan',
    kbId: 'SY-L-09',
    site2dId: 'site_houqiu',
    name: '厚丘书院（怀文书院前身）',
    subtitle: '1764始建学宫明伦堂侧 · 科举讲堂',
    category: '官署文教',
    anchor: [286, 12, 82],
    cameraPos: [318, 42, 134],
    cameraTarget: [286, 6, 82],
    eraSummary:
      '清乾隆二十九年（1764）知县钱汝恭捐俸始建于学宫明伦堂侧隙地，紧邻城东南学宫文庙，为沭阳最高科举讲学之所；道光十三年（1833）更名怀文书院并迁县署西北后街。',
    dimensionNote: '粉墙黛瓦二进讲堂配东西斋舍，紧依学宫与聚奎街。',
  },
  {
    id: 'lm_lyufu',
    kbId: 'SY-L-22',
    siteId: 'relic_lyufu',
    name: '吕府 · 王字街双大院',
    subtitle: '一门三知府 · 门口八棵槐 · 王字街格局',
    category: '官署文教',
    anchor: [244, 18, -14],
    cameraPos: [318, 76, 88],
    cameraTarget: [244, 6, -14],
    eraSummary:
      '清代沭阳「一门三知府」（吕又祥、吕昌际、吕士淑）望族府第。前临城内大街（忠武街），北接城内后街（公园路/城北公园后花园），西至四老爷巷，东抵大元头巷。分为东西两大三进四合院，府间十字青石街与前后大街交错呈「王」字形（俗称王字街），门前对称植八棵古槐。',
    dimensionNote: '占地约 112 m × 108 m，还原东西双府门楼、照壁、五间正堂、二层后楼及「一门三知府」牌坊。',
  },
  {
    id: 'lm_chenghuang',
    kbId: 'SY-C-18',
    site2dId: 'relic_chenghuangmiao',
    name: '沭阳城隍庙',
    subtitle: '治南半里 · 城内大街中段南侧 · 两庑厢楼',
    category: '塔祠寺观',
    anchor: [-88, 16, 134],
    cameraPos: [-138, 60, 214],
    cameraTarget: [-88, 6, 134],
    eraSummary:
      '据《康熙重修沭阳县志》及《古今图书集成·职方典》载位于「县治南半里」（今老城区城内大街中段南侧、原老沭城派出所及老公安局驻地一带）。明洪武初封「鉴察司民城隍显佑伯」，凡新任知县到任前须先斋宿城隍庙；清中期地方绅商捐资扩建后大殿及东西两庑前的厢楼，同治十年（1871）知县万叶封主持重修；1920年前后通俗教育馆曾借戏台编演文明新戏。',
    dimensionNote: '占地约 68 m × 76 m，还原二层戏台山门、重檐城隍大殿、东西两庑前二层厢楼与后大殿。',
  },
  {
    id: 'lm_shejitan',
    kbId: 'SY-C-18',
    site2dId: 'relic_shejitan',
    name: '沭阳社稷坛（右社）',
    subtitle: '治西三里 · 宣义门外西郊五色土方坛',
    category: '塔祠寺观',
    anchor: [-1280, 12, 20],
    cameraPos: [-1326, 42, 82],
    cameraTarget: [-1280, 4, 20],
    eraSummary:
      '明洪武初奉诏建立，契合《周礼》「左庙右社」之右西方位，方志载「在县治西三里」（宣义门外西郊，今沭城街道西关片区）。建方形露天五色土石坛、四出陛石阶与壝墙棂星石门，每年春秋仲月上戊日知县亲往致祭五土之神与五谷之神。',
    dimensionNote: '方形壝墙 + 四向棂星石门 + 五色土方坛四出陛台阶。',
  },
  {
    id: 'lm_shanchuantan',
    kbId: 'SY-C-18',
    site2dId: 'relic_shanchuantan',
    name: '风云雷雨山川坛（南坛）',
    subtitle: '治西南半里 · 春秋祈求风调雨顺',
    category: '塔祠寺观',
    anchor: [-335, 12, 375],
    cameraPos: [-382, 42, 438],
    cameraTarget: [-335, 4, 375],
    eraSummary:
      '俗称「南坛」，明洪武初建，方志载「在县治西南半里」（前沭河南岸西南郊）。合祀境内风云雷雨、山川及城隍神位，祈求风调雨顺、无水旱之灾。',
    dimensionNote: '露天青石方坛、四出陛石阶、壝墙与神厨亭。',
  },
  {
    id: 'lm_yilitan',
    kbId: 'SY-C-18',
    site2dId: 'relic_yilitan',
    name: '沭阳邑厉坛',
    subtitle: '1376陈本立建 · 城北/治西一里并存考',
    category: '塔祠寺观',
    anchor: [-95, 12, -365],
    cameraPos: [-52, 42, -425],
    cameraTarget: [-95, 4, -365],
    eraSummary:
      '明洪武九年（1376）知县陈本立建，方志载有「治北半里」（《职方典》）与「县治西一里」两说并存。清明、中元（七月十五）、十月朔日祭祀境内无主孤魂，祭祀时迎请城隍神主坛监察。',
    dimensionNote: '城北护城河外露天青石祭坛，古柏环守。',
  },
  {
    id: 'lm_qingyuan_temple',
    kbId: 'SY-C-18',
    site2dId: 'relic_qingyuan',
    name: '清源真君庙',
    subtitle: '治西六十余步 · 县署西侧古祠',
    category: '塔祠寺观',
    anchor: [-255, 14, -58],
    cameraPos: [-298, 44, 10],
    cameraTarget: [-255, 6, -58],
    eraSummary:
      '《古今图书集成·职方典》卷748载「清源真君庙在治西六十余步」，恰居沭阳县署西侧街坊，主祀清源妙道真君以护佑河渠水土平安。',
    dimensionNote: '二进砖木青瓦庙宇，居中正殿配东西厢。',
  },
  {
    id: 'lm_guandi_temple',
    kbId: 'SY-C-18',
    site2dId: 'relic_guandi',
    name: '城内关帝庙',
    subtitle: '城内东北草巷口街北 · 明清武庙官祀',
    category: '塔祠寺观',
    anchor: [488, 14, -32],
    cameraPos: [530, 44, 30],
    cameraTarget: [488, 6, -32],
    eraSummary:
      '方志载在城内东北草巷口街北，与文庙文运相呼应，为明清沭阳城内重要的武庙官祀与忠义香火所系。',
    dimensionNote: '红柱琉璃顶武庙二进院落，带铜鼎香炉与东西配厢。',
  },
  {
    id: 'lm_bala_temple',
    kbId: 'SY-C-18',
    site2dId: 'relic_bala',
    name: '𧈢蜡庙（八蜡庙）',
    subtitle: '岁末合祭农神 · 见载《职方典》祠庙考',
    category: '塔祠寺观',
    anchor: [520, 14, 395],
    cameraPos: [562, 42, 452],
    cameraTarget: [520, 5, 395],
    eraSummary:
      '即八蜡庙，见载于《古今图书集成·职方典》与《淮安府志》沭阳县祠庙考。明清州县于岁末腊月合祭先啬、司啬、百种、农、邮表畷等八位农神，祈佑田稼丰稔、虫害不兴。',
    dimensionNote: '城东南农田旁传统砖木二进农神祠庙。',
  },
  {
    id: 'lm_north_garden',
    kbId: 'SY-L-07',
    siteId: 'relic_chengbei',
    name: '城北水塘荷池园林',
    subtitle: '1921实测东北方池 · 今城北公园前身',
    category: '塔祠寺观',
    anchor: [210, 14, -168],
    cameraPos: [220, 74, -48],
    cameraTarget: [210, 6, -168],
    eraSummary:
      '严格对应 1921《沭阳县城厢图》东北弧背内侧的方形大水塘与林园绿地（今「城北公园」前身，志称城内唯一园林），与南中城密集坊巷形成真实「南密北疏」肌理。',
    dimensionNote: '曲岸荷塘占地约 176 m × 88 m，配九曲石桥与湖心八角水榭。',
  },
  {
    id: 'lm_wenfeng_pagoda',
    kbId: 'SY-L-11',
    siteId: 'relic_wenfengta',
    name: '升仙墩文峰塔',
    subtitle: '1601建 · 城南七层八角青砖塔',
    category: '塔祠寺观',
    anchor: [410, 36, 310],
    cameraPos: [480, 64, 400],
    cameraTarget: [410, 18, 310],
    eraSummary:
      '明万历二十九年（1601）知县李化春建于前沭河南岸升仙墩高台之七层八角密檐砖塔，与城内聚奎门、奎星楼遥相呼应，构成船城东南天际线制高点。',
    dimensionNote: '夯土高台 + 青石须弥座 + 七层八角密檐砖塔 + 铜刹，总高约 35 m。',
  },
  {
    id: 'lm_ziyang',
    kbId: 'SY-L-15',
    siteId: 'relic_ziyangguan',
    name: '南关紫阳观',
    subtitle: '宋建明修 · 南关临河无土圩开放聚落',
    category: '塔祠寺观',
    anchor: [-65, 15, 425],
    cameraPos: [-135, 58, 515],
    cameraTarget: [-65, 6, 425],
    eraSummary:
      '始建于宋代，明初张三丰曾于此修真，天顺、嘉靖间重修。坐落于迎薰门南跨文峰桥后的南关紫阳巷一带；因南关紧邻前沭河与南关荡、多水患，历史上未筑封闭土城墙，呈开阔临河街市风貌。',
    dimensionNote: '二进庭院式歇山道观，周围为疏朗临河民居与古柳河岸。',
  },
  {
    id: 'lm_yingen_bridge',
    kbId: 'SY-G-03',
    name: '东郊迎恩桥',
    subtitle: '1375建 · 东关圩内上寺镇何家口跨上寺河',
    category: '水陆街市',
    anchor: [960, 10, 62],
    cameraPos: [996, 32, 110],
    cameraTarget: [960, 3, 62],
    eraSummary:
      '据 1997 版《沭阳县志》载，明洪武八年（1375）建于东关圩内上寺镇何家口，跨上寺河，为钦差接诏、迎候上官之首站；由迎恩桥西行经东关大街、跨东兴桥入承晖门。史料辨正：迎恩为县东之桥，非城北之门。',
    dimensionNote: '单孔石拱桥，长 10 米、宽 4 米，两侧石栏望柱，连接东关大街与海州官道。',
  },
  {
    id: 'lm_chengjia',
    kbId: 'SY-L-23',
    siteId: 'relic_chengjia',
    name: '程家大院 · 震泰故宅',
    subtitle: '今县招待所旧址 · 临宽阔水泊 · 凉亭渡来佛庵',
    category: '水陆街市',
    anchor: [766, 18, -28],
    cameraPos: [936, 184, 147],
    cameraTarget: [766, 4, -7],
    eraSummary:
      '今沭阳老县招待所旧址，位于东关大街北侧、西侧紧挨东北宽阔大水泊（无土墙阻隔，后院西南处临河凉亭与水泊凉厅六角亭均可乘乌篷船横渡大水泊直抵对岸来佛庵）。以七道天井分西、中、东三院，腰墙相隔而侧门互通；前排临街自西向东为震泰粮店、油盐酱醋店、震泰布店、当铺、烟店；中院影壁后设可容350人之大厅堂（门前上方带顶长廊嵌海贝壳明瓦，灾年架设16口大锅赈粥），后接东西绵延十一间的二层木构雕梁画栋「转厢楼」（中间通廊、东西各三间厢房、楼角木梯、四周扶手栏杆）；北跨东西道路为皇上御赐「程氏祠堂」（内有蝴蝶厅）、水泊凉厅曲廊六角亭、马头墙西侧大戏院及东侧仆役亲戚居所、骡马厩与荷花池。',
    dimensionNote: '占地约 152 m × 160 m，紧贴东北大水泊东岸精雕海贝明瓦长廊、十一间转厢楼、蝴蝶厅、六角亭与渡船码头。',
  },
  {
    id: 'lm_laifoan',
    kbId: 'SY-L-23',
    name: '来佛庵 · 水泊彼岸古庵',
    subtitle: '东北宽水泊北岸 · 程宅凉亭乘舟直达',
    category: '塔祠寺观',
    anchor: [614, 16, -264],
    cameraPos: [728, 74, -142],
    cameraTarget: [622, 6, -246],
    eraSummary:
      '坐落于船城东北宽阔大水泊西北高阜之上，青石台阶自古庵拾级而下直通临水木石码头。昔日程家大院后院西南临河凉亭与水泊凉厅六角亭皆备有小船，宾客与家眷可乘舟穿行百余米碧波大水泊，直抵彼岸来佛庵进香赏景。',
    dimensionNote: '临水青石码头 + 四级登岸石阶 + 高台歇山古佛庵 + 禅房与苍松垂柳，水面有实时往返渡船。',
  },
  {
    id: 'lm_cross_street',
    kbId: 'SY-L-20',
    siteId: 'relic_silao',
    name: '十字街 · 城关市心',
    subtitle: '东西南北商业主轴中枢 · 沭阳总铺旧址一带',
    category: '水陆街市',
    anchor: [CROSS_STREET.x, 12, CROSS_STREET.z],
    cameraPos: CROSS_STREET.eye,
    cameraTarget: CROSS_STREET.target,
    eraSummary:
      '东西大街（宣义门—承晖门）与迎薰门大街交汇之全城商业心脏，周边一带亦为《沭阳县志》邮驿篇所载「沭阳总铺」所在（邮驿机构，并非坊表）。按方志实录不杜撰街心牌楼，还原四通青石十字街口、二层木楼商肆与酒旗招幌连檐排布之盛景。',
    dimensionNote: '参照《沭阳县城厢图》的街巷关系。图绘年代晚于所示场景，街宽、铺面、招幌与人群均为复原示意。',
  },
];

/** 2D 沙盘遗址 ID → 3D 船城地标 ID 映射表（支持从 SiteInspector 档案卡一键飞抵 3D 实景） */
export const SITE_ID_TO_3D_LANDMARK: Record<string, string> = {
  gate_yingxun: 'gate_yingxun',
  gate_jukui: 'gate_jukui',
  gate_chenghui: 'gate_chenghui',
  gate_xuanyi: 'gate_xuanyi',
  relic_xianshu: 'lm_yamen',
  relic_lyufu: 'lm_lyufu',
  relic_dachengdian: 'lm_wenmiao',
  relic_wenfengta: 'lm_wenfeng_pagoda',
  relic_chengbei: 'lm_north_garden',
  relic_wenfeng: 'gate_yingxun',
  relic_dongxing: 'gate_chenghui',
  relic_chengjia: 'lm_chengjia',
  relic_xiguan: 'gate_xuanyi',
  relic_silao: 'lm_cross_street',
  relic_chenghuangmiao: 'lm_chenghuang',
  relic_shejitan: 'lm_shejitan',
  relic_shanchuantan: 'lm_shanchuantan',
  relic_yilitan: 'lm_yilitan',
  relic_qingyuan: 'lm_qingyuan_temple',
  relic_guandi: 'lm_guandi_temple',
  relic_bala: 'lm_bala_temple',
};
