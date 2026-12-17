/* 知识库全量整合断言（升级覆盖 v2.5.1 全 10 模块 / 16 种关系 / 59 配图实存 / 分包 / 红线 UI） */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'path';
import { CULTURE_HERITAGE } from '../src/data/cultureKB';
import { CULTURE_LANDMARKS } from '../src/data/cultureKBExtended';
import { QING_CORE_BUILDING_CONTRASTS, SHUYANG_RITUAL_TEMPLES } from '../src/data/ritualTemples';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const kbSrc = read('src/data/cultureKB.ts');
const kbExtSrc = read('src/data/cultureKBExtended.ts');
const gaz = read('src/components/GazetteerView.tsx');
const mapSrc = read('src/components/CartographicMap.tsx');
const json = JSON.parse(read('public/data/shuyang_history_culture_kb.json'));
const gen = read('scripts/build-culture-kb.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });
const ok = (name: string, cond: boolean) => checks.push({ name, ok: cond });

// 1. 数据文件版本与 10 模块规模
ok('JSON 版本 v2.5.1', json.metadata.version === '2.5.1');
ok(
  'JSON 十模块齐全',
  [
    'timeline_divisions',
    'historical_figures',
    'cultural_heritage',
    'geo_features',
    'debates_and_events',
    'landmark_geodata',
    'measurement_log',
    'primary_source_excerpts',
    'errata_log',
  ].every((k) => Array.isArray(json[k])) && Boolean(json.city_wall_ship_city),
);
ok('建制 18 期（含 SY-00）', json.timeline_divisions.length === 18 && json.timeline_divisions[0].id === 'SY-00');
ok('人物 13 位', json.historical_figures.length === 13);
ok('遗产 28 项', json.cultural_heritage.length === 28);
ok('地理节点 6 条', json.geo_features.length === 6);
ok('考据事件 6 条', json.debates_and_events.length === 6);
ok('地标节点 28 处', json.landmark_geodata.length === 28);
ok('实测校验 3 条', json.measurement_log.length === 3);
ok('县志原文 9 条', json.primary_source_excerpts.length === 9);
ok('刊误记录 15 条', json.errata_log.length === 15);
ok('船城年表 25 条', json.city_wall_ship_city.chronology.length === 25);

// 2. 本体与关系：全部主节点有 node_type / tags / edges
const taggedNodes = [
  ...json.timeline_divisions,
  ...json.historical_figures,
  ...json.cultural_heritage,
  ...json.geo_features,
  ...json.debates_and_events,
  ...json.landmark_geodata,
  ...json.measurement_log,
];
ok('全部主节点含 node_type', taggedNodes.every((n: any) => typeof n.node_type === 'string' && n.node_type.length > 0));
ok('全部主节点含 edges', taggedNodes.every((n: any) => Array.isArray(n.edges)));
const RELS = new Set<string>();
taggedNodes.forEach((n: any) => n.edges.forEach((e: any) => RELS.add(e.relation)));
['BELONGS_TO_ERA', 'LOCATED_IN_SPACE', 'CONNECTED_BY_ROUTE', 'CAUSED_OR_SHIFTED_BY', 'ASSOCIATED_WITH_PERSON', 'DEBATED_IN', 'REPRESENTS', 'CORRECTS'].forEach((r) =>
  ok(`关系类型 ${r}`, RELS.has(r)),
);
ok('建制补 modern_townships（≥17 非空）', json.timeline_divisions.filter((n: any) => n.modern_townships?.length).length >= 17);

// 3. 五维正交标签
const AXES = ['era_tag', 'space_tag', 'theme_tag', 'evidence_tag', 'lens_tag'];
ok('全部主节点含五维标签', taggedNodes.every((n: any) => AXES.every((a) => Array.isArray(n.tags?.[a]))));

// 4. 关键节点与 v2.5.1 刊误要点
const geoNames = json.geo_features.map((g: any) => g.name).join('|');
ok('水系群节点', geoNames.includes('硕项湖') && geoNames.includes('桑墟湖') && geoNames.includes('青伊湖'));
ok('河网节点', geoNames.includes('新沂河') && geoNames.includes('老沭河') && geoNames.includes('柴米河'));
ok('城池街巷节点', geoNames.includes('船形砖城') && geoNames.includes('迎恩桥'));
ok('驿道商道节点', geoNames.includes('海淮官驿') && geoNames.includes('马陵古道'));
ok('古潼水与五湖十八荡节点', geoNames.includes('潼水') && geoNames.includes('五湖十八荡'));

const evNames = json.debates_and_events.map((e: any) => e.title).join('|');
ok('既有四考据事件保留', evNames.includes('黄河夺淮') && evNames.includes('中城之辩') && evNames.includes('洪武赶散') && evNames.includes('书院') && evNames.includes('社学文脉'));
ok('新增两考据事件', evNames.includes('潼水') && evNames.includes('江淮次方言'));

// 5. 配图文件物理实存（59 张 + 立面图）
const allMediaFiles = new Set<string>();
json.landmark_geodata.forEach((l: any) => l.media?.items?.forEach((i: any) => allMediaFiles.add(i.file)));
json.cultural_heritage.forEach((h: any) => h.media?.items?.forEach((i: any) => allMediaFiles.add(i.file)));
const missingMedia = [...allMediaFiles].filter((f) => !existsSync(resolve(process.cwd(), 'public/kb-media', f)));
ok(`全部配图物理存在（共 ${allMediaFiles.size} 张）`, allMediaFiles.size >= 59 && missingMedia.length === 0);
ok('迎薰门立面 SVG 存在', existsSync(resolve(process.cwd(), 'public/kb-media/assets/立面示意_带尺寸.svg')));
ok('双坐标系 GeoJSON 存在', existsSync(resolve(process.cwd(), 'public/data/landmark_geodata_gcj02.geojson')) && existsSync(resolve(process.cwd(), 'public/data/landmark_geodata_wgs84.geojson')));

// 6. cultureKB.ts + cultureKBExtended.ts 分包生成产物
has('导出版本常量', kbSrc, 'export const KB_VERSION = "2.5.1"');
has('导出五维标签类型', kbSrc, 'export interface KbTagAxes');
has('导出关系类型', kbSrc, 'export type KbRelation =');
has('导出地理节点模块', kbSrc, 'export const CULTURE_GEO_FEATURES: CultureGeoFeature[]');
has('导出考据事件模块', kbSrc, 'export const CULTURE_DEBATES_EVENTS: CultureDebateEvent[]');
has('导出节点反查表含船城专题', kbSrc, '"CITY-WALL-SHIP-CITY"');
has('建制带 modernTownships 字段', kbSrc, 'modernTownships: string[];');
has('扩展模块导出船城专题', kbExtSrc, 'export const CULTURE_CITY_WALL: CultureCityWall');
has('扩展模块导出 28 地标', kbExtSrc, 'export const CULTURE_LANDMARKS: CultureLandmark[]');
has('扩展模块导出实测校验', kbExtSrc, 'export const CULTURE_MEASUREMENTS: CultureMeasurement[]');
has('扩展模块导出县志原文', kbExtSrc, 'export const CULTURE_PRIMARY_SOURCES: CulturePrimarySource[]');
has('扩展模块导出刊误清单', kbExtSrc, 'export const CULTURE_ERRATA: CultureErrata[]');
has('生成器存在', gen, 'build-culture-kb.ts');

// 7. GazetteerView & CartographicMap UI 与红线落地
has('导入地理节点', gaz, 'CULTURE_GEO_FEATURES');
has('导入考据事件', gaz, 'CULTURE_DEBATES_EVENTS');
has('导入扩展模块', gaz, '../data/cultureKBExtended');
has('五维轴定义', gaz, "key: 'era_tag', label: '朝代'");
has('轴内 OR 轴间 AND', gaz, '轴内任选其一，多轴叠加收窄');
has('筛选命中计数', gaz, '命中 {filteredTagIds.size} / {allTagNodes.length} 个节点');
has('清除筛选按钮', gaz, '清除筛选（{activeFilterCount}）');
has('关系标签映射', gaz, "BELONGS_TO_ERA: '隶属时期'");
has('关系边渲染函数', gaz, 'const renderEdges = (edges: KbEdge[])');
has('新增六至十模块标题', gaz, '六、明清船城城池专题');
has('地标与图库模块含 ERR-12 红线', gaz, '使用红线（ERR-12）');
has('实测校验模块', gaz, '八、实测形制与坐标校验记录');
has('县志原文模块', gaz, '九、1997 版《沭阳县志》原文摘录');
has('刊误与红线模块', gaz, '十、校勘刊误与使用红线');
no('无旧版文案 v2.1.0', gaz, 'v2.1.0');
no('无旧版文案 v2.0.0', gaz, 'v2.0.0');
no('无旧版文案 v1.0.0', gaz, 'v1.0.0');
has('沙盘接入历史人文地标层', mapSrc, 'CULTURAL_LANDMARK_IDS.forEach');
has('地标卡片保留参考坐标未实测声明', gaz, '参考坐标（未实测）：');

// 8. 数据结构行为校验：ERR-07 沭阳胡家花园与新河周圈花园统一归属新河镇周圈村（严禁误归塘沟或冒称省保）
const syL13 = CULTURE_LANDMARKS.find((l) => l.id === 'SY-L-13');
const syC08 = CULTURE_HERITAGE.find((h) => h.id === 'SY-C-08');
const syC20 = CULTURE_HERITAGE.find((h) => h.id === 'SY-C-20');
ok(
  'SY-L-13 胡家花园地标归新河周圈且非省保/不误归塘沟',
  Boolean(syL13) &&
    syL13!.locationText.includes('新河') &&
    syL13!.locationText.includes('周圈') &&
    !syL13!.locationText.includes('塘沟') &&
    !syL13!.heritageLevel.includes('省级文物保护单位') &&
    syL13!.tagAxes.space_tag.includes('新河镇') &&
    !syL13!.tagAxes.space_tag.includes('塘沟镇'),
);
ok(
  'SY-C-08 胡家花园遗产归新河周圈且不误归塘沟',
  Boolean(syC08) &&
    syC08!.coreArea.includes('新河') &&
    syC08!.coreArea.includes('周圈') &&
    !syC08!.coreArea.includes('塘沟') &&
    !syC08!.heritageLevel.includes('省级文物保护单位'),
);
ok(
  'SY-C-20 周圈花园遗产归新河周圈且不混写塘沟',
  Boolean(syC20) &&
    syC20!.coreArea.includes('新河') &&
    syC20!.coreArea.includes('周圈') &&
    !syC20!.coreArea.includes('塘沟'),
);

// 9. 明清礼制十八处坛庙全录 + 文庙/城隍庙/1743袁公藤校准断言
const syC11 = CULTURE_HERITAGE.find((h) => h.id === 'SY-C-11');
const syC18 = CULTURE_HERITAGE.find((h) => h.id === 'SY-C-18');
const syL08 = CULTURE_LANDMARKS.find((l) => l.id === 'SY-L-08');
const REQUIRED_18_NAMES = [
  '社稷坛',
  '风云雷雨山川坛',
  '邑厉坛',
  '城隍庙',
  '名宦祠',
  '乡贤祠',
  '文昌祠',
  '𧈢蜡庙',
  '土地祠',
  '马神庙',
  '旗纛庙',
  '楚王庙',
  '龙王庙',
  '关帝庙',
  '清源真君庙',
  '东岳庙',
  '泰山行宫',
  '三官庙',
];
ok(
  '明清十八处坛庙祠祀全录与四大礼制古建今昔对照表齐全',
  SHUYANG_RITUAL_TEMPLES.length === 18 &&
    QING_CORE_BUILDING_CONTRASTS.length === 4 &&
    REQUIRED_18_NAMES.every((name) => SHUYANG_RITUAL_TEMPLES.some((t) => t.name === name)),
);
ok(
  'SY-C-11 袁公藤校准为清乾隆八年（1743）与宿迁市重点文保',
  Boolean(syC11) && syC11!.originPeriod.includes('1743') && syC11!.heritageLevel.includes('市重点'),
);
ok(
  'SY-L-08 文庙学宫校准为城内大街与四老巷东侧（前庙后学、建陵小学）',
  Boolean(syL08) &&
    syL08!.locationText.includes('四老巷') &&
    syL08!.summary.includes('前庙后学') &&
    syL08!.summary.includes('建陵小学'),
);
ok(
  'SY-C-18 收录城隍庙与十八处坛庙考据',
  Boolean(syC18) && syC18!.description.includes('城隍庙') && syC18!.description.includes('泰山行宫'),
);

const failed = checks.filter((c) => !c.ok);
console.log(`[verify-kb-v251] ${checks.length - failed.length}/${checks.length} passed`);
failed.forEach((c) => console.log(`  FAIL: ${c.name}`));
if (failed.length) process.exit(1);
