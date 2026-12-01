/* 本轮断言：知识库 v2.1.0 全量整合（本体/关系/五维标签/两新模块/五维筛选 UI） */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const kbSrc = read('src/data/cultureKB.ts');
const gaz = read('src/components/GazetteerView.tsx');
const json = JSON.parse(read('public/data/shuyang_history_culture_kb.json'));
const gen = read('scripts/build-culture-kb.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });
const ok = (name: string, cond: boolean) => checks.push({ name, ok: cond });

// 1. 数据文件版本与模块
ok('JSON 版本 v2.1.0', json.metadata.version === '2.1.0');
ok('JSON 五模块齐全', ['timeline_divisions', 'historical_figures', 'cultural_heritage', 'geo_features', 'debates_and_events'].every((k) => Array.isArray(json[k])));
ok('建制 17 期', json.timeline_divisions.length === 17);
ok('人物 7 位', json.historical_figures.length === 7);
ok('遗产 14 项', json.cultural_heritage.length === 14);
ok('地理节点 4 条', json.geo_features.length === 4);
ok('考据事件 4 条', json.debates_and_events.length === 4);

// 2. 本体与关系：全部节点有 node_type / tags / edges
const allNodes = [...json.timeline_divisions, ...json.historical_figures, ...json.cultural_heritage, ...json.geo_features, ...json.debates_and_events];
ok('全部节点含 node_type', allNodes.every((n: any) => typeof n.node_type === 'string' && n.node_type.length > 0));
ok('全部节点含 edges', allNodes.every((n: any) => Array.isArray(n.edges)));
const RELS = new Set<string>();
allNodes.forEach((n: any) => n.edges.forEach((e: any) => RELS.add(e.relation)));
['BELONGS_TO_ERA', 'LOCATED_IN_SPACE', 'CONNECTED_BY_ROUTE', 'CAUSED_OR_SHIFTED_BY', 'ASSOCIATED_WITH_PERSON', 'DEBATED_IN'].forEach((r) =>
  ok(`关系类型 ${r}`, RELS.has(r)),
);
ok('建制补 modern_townships（≥16 非空）', json.timeline_divisions.filter((n: any) => n.modern_townships?.length).length >= 16);

// 3. 五维正交标签
const AXES = ['era_tag', 'space_tag', 'theme_tag', 'evidence_tag', 'lens_tag'];
ok('全部节点含五维标签', allNodes.every((n: any) => AXES.every((a) => Array.isArray(n.tags?.[a]))));

// 4. 新模块条目齐全
const geoNames = json.geo_features.map((g: any) => g.name).join('|');
ok('水系群节点', geoNames.includes('硕项湖') && geoNames.includes('桑墟湖') && geoNames.includes('青伊湖'));
ok('河网节点', geoNames.includes('新沂河') && geoNames.includes('老沭河') && geoNames.includes('柴米河'));
ok('城池街巷节点', geoNames.includes('船形砖城') && geoNames.includes('迎恩桥'));
ok('驿道商道节点', geoNames.includes('海淮官驿') && geoNames.includes('马陵古道'));
const evNames = json.debates_and_events.map((e: any) => e.title).join('|');
ok('夺淮事件', evNames.includes('黄河夺淮'));
ok('中城之辩', evNames.includes('中城之辩'));
ok('洪武赶散', evNames.includes('洪武赶散'));
ok('书院文脉', evNames.includes('书院文脉'));

// 5. cultureKB.ts 生成产物
has('导出五维标签类型', kbSrc, 'export interface KbTagAxes');
has('导出关系类型', kbSrc, "export type KbRelation =");
has('导出地理节点模块', kbSrc, 'export const CULTURE_GEO_FEATURES: CultureGeoFeature[]');
has('导出考据事件模块', kbSrc, 'export const CULTURE_DEBATES_EVENTS: CultureDebateEvent[]');
has('导出节点反查表', kbSrc, 'export const KB_NODE_INDEX: Record<string, KbNodeMeta>');
has('建制带 modernTownships 字段', kbSrc, 'modernTownships: string[];');
has('生成器存在', gen, 'build-culture-kb.ts');

// 6. GazetteerView 五维筛选 UI 与新模块展示
has('导入地理节点', gaz, 'CULTURE_GEO_FEATURES');
has('导入考据事件', gaz, 'CULTURE_DEBATES_EVENTS');
has('导入节点反查表', gaz, 'KB_NODE_INDEX');
has('五维轴定义', gaz, "key: 'era_tag', label: '朝代'");
has('空间轴', gaz, "key: 'space_tag', label: '空间'");
has('功能轴', gaz, "key: 'theme_tag', label: '功能'");
has('考据轴', gaz, "key: 'evidence_tag', label: '考据'");
has('视角轴', gaz, "key: 'lens_tag', label: '视角'");
has('轴内 OR 轴间 AND', gaz, '轴内任选其一，多轴叠加收窄');
has('筛选命中计数', gaz, '命中 {filteredTagIds.size} / {allTagNodes.length} 个节点');
has('清除筛选按钮', gaz, '清除筛选（{activeFilterCount}）');
has('关系标签映射', gaz, "BELONGS_TO_ERA: '隶属时期'");
has('关系边渲染函数', gaz, 'const renderEdges = (edges: KbEdge[])');
has('地理模块标题', gaz, '四、地理与水陆节点（4 条）');
has('考据模块标题', gaz, '五、考据与历史进程（4 条）');
has('版本文案 v2.1.0', gaz, 'v2.1.0');
no('无旧版文案 v2.0.0', gaz, 'v2.0.0');
no('无旧版文案 v1.0.0', gaz, 'v1.0.0');

const failed = checks.filter((c) => !c.ok);
console.log(`[verify-kb-v21] ${checks.length - failed.length}/${checks.length} passed`);
failed.forEach((c) => console.log(`  FAIL: ${c.name}`));
if (failed.length) process.exit(1);
