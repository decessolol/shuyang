/* 撤并乡镇完整逻辑断言：一对多承接 / 统一选择入口 / 名片文案规则 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  ABOLISHED_TOWNSHIPS_POST1949,
  abolishedKindLabel,
} from '../src/data/canonicalFacts';
import { SHUYANG_30_TOWNSHIP_SEEDS } from '../src/data/shuyangTownshipsGeoJson';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8').replace(/\r\n/g, '\n');
const roots = read('src/components/RootsCardView.tsx');
const facts = read('src/data/canonicalFacts.ts');

const checks: { name: string; ok: boolean }[] = [];
const ok = (name: string, pass: boolean) => checks.push({ name, ok: pass });
const has = (name: string, needle: string) => ok(name, roots.includes(needle));
const no = (name: string, needle: string) => ok(name, !roots.includes(needle));

const byName = (name: string) => ABOLISHED_TOWNSHIPS_POST1949.find((t) => t.name === name)!;
const validIds = new Set(SHUYANG_30_TOWNSHIP_SEEDS.map((s) => s.id));

// ===== 1. 数据结构：承接者一对多、类型分类、年份语义 =====
ok('撤并条目 12 条', ABOLISHED_TOWNSHIPS_POST1949.length === 12);
ok('每条都有承接者', ABOLISHED_TOWNSHIPS_POST1949.every((t) => t.successors.length > 0));
ok('承接者均为现行 30 镇街', ABOLISHED_TOWNSHIPS_POST1949.every((t) => t.successors.every((id) => validIds.has(id))));
ok('沭城镇分设 6 街道', byName('沭城镇').successors.length === 6 && byName('沭城镇').kind === 'split');
ok('南关乡分属 2 街道', byName('南关乡').successors.length === 2 && byName('南关乡').successors.includes('geo_sub_nanhu'));
ok('撤并类型仅保留 merge/split', ['merge', 'split'].every((k) => ABOLISHED_TOWNSHIPS_POST1949.some((t) => t.kind === k)));
ok('类型中文口径正确', abolishedKindLabel('split') === '拆分' && abolishedKindLabel('merge') === '撤并');
ok('旧字段已移除', !facts.includes('successorId:'));
ok('数据文件定义 successors 与 kind', facts.includes('successors: string[];') && facts.includes('kind: AbolishedKind;'));
ok('同名旧称表已移除', !facts.includes('SAME_DOMAIN_OLD_NAMES') && !facts.includes('SameDomainOldName'));
ok('撤并表不含同名旧地与农场', ['青伊湖农场', '七雄镇', '章集镇', '十字镇'].every((n) => !ABOLISHED_TOWNSHIPS_POST1949.some((t) => t.name === n)));

// ===== 2. 统一镇街选择入口：所有改 selectedId 的路径都经过它 =====
has('统一入口定义', 'const selectTownship = useCallback(');
has('统一入口清旧名', 'if (!options?.keepLegacy) clearLegacy()');
has('统一清理含细分状态', 'setLegacySuccessorChoice(null);\n    setLegacySplitFor(null);');
const calls = roots.match(/selectTownship\(/g) ?? [];
ok('统一入口覆盖 6 处以上调用', calls.length >= 6);
has('镇街按钮走统一入口', 'selectTownship(item.townshipId, { closePicker: true })');
has('GPS 打卡走统一入口', 'selectTownship(target.townshipId)');
has('地图点选走统一入口', 'onSelect={(id) => selectTownship(id, { closePicker: true })}');
has('一键切定位地走统一入口', 'selectTownship(locTownId, { closePicker: true })');
has('初始镇街走统一入口', 'selectTownship(initialTownshipId)');
has('切换外地清旧名', 'clearLegacy();\n    setPickerOpen(false)');
has('拦截弹窗回沭阳清旧名', "clearLegacy();\n                  setPickerOpen(true)");
no('无残留旧状态名', 'legacyHometownName');

// ===== 3. 一对多展示 =====
has('旧乡新属按全部承接者匹配', 't.successors.includes(town.townshipId)');
has('保留完整撤并信息', 'useState<AbolishedTownship | null>(null)');
has('一对多不自动跳镇街', 'if (old.successors.length === 1)');
has('一对多承接表', '今分属 · 点选查看沿革');
has('承接表点选保留旧名', 'selectTownship(id, { keepLegacy: true })');
has('按钮标题不写「撤销」', '${abolishedKindLabel(old.kind)}');
has('拆分用「分设」口径', "old.kind === 'split' ? '分设' : '今属'");
has('地图注记按类型显示今属/分设', '${legacyRelationLabel(legacyHometown)}${successorLabel}');
has('页脚列全部承接镇街', '旧乡${legacyRelationLabel(legacyHometown)}${successorLabel}');
has('页脚不随细分变承接名单', '列出全部承接镇街（不随细分点选变化）');

// ===== 3b. 一对多点选即弹窗强选今地（用户自行细分）=====
has('细分状态定义', 'useState<AbolishedTownship | null>(null)');
has('细分选择状态已简化', 'useState<string | null>(null)');
has('一对多弹窗强选', 'setLegacySplitFor(old)');
has('选定前不落地旧名', '选定前不写入 legacyHometown');
has('细分弹窗', '细分今地 · {legacySplitFor.name}');
has('细分面板列出今地', 'legacySplitFor.successors.map((id) =>');
has('细分给今地提示', 'successor.subtitle.split(\' · \')[0]');
has('选今地同步细分状态', 'setLegacySuccessorChoice(id)');
has('一对一直接跳承接者', 'setLegacySuccessorChoice(old.successors[0])');
has('页脚据今地', '沿革据今${town.name}');
has('取消细分不落地', 'onClick={() => setLegacySplitFor(null)}');
no('县志通稿状态已移除', "'generic'");
no('县志通稿派生已移除', 'legacyGeneric');
no('县志通稿文案已移除', '县志通稿');
no('通稿沿革话术已移除', '不指向任何单一今地');

// ===== 4. 海报文案规则 =====
has('未定位一律用一镇一签或镇介绍金句', 'locCoord === null\n    ? (CANONICAL_TOWN_POETIC_LINES[town.townshipId] || introShareLine(town.story))');
no('未定位不再写来自沭阳', '`我在${townPosterName(town.name)}，来自沭阳`');
has('县镇叠字去前缀', "short.startsWith('沭') ? short : `沭阳${short}`");
has('旧名通用副题', 'export const LEGACY_TOWN_SUBTITLE');
has('海报用旧名副题', '? LEGACY_TOWN_SUBTITLE');
has('署名统一短名', 'const signBase = (s: string) => townPosterName(shortOf(s));');
has('旧名署名用旧名', '`${signBase(legacyActive && legacyName ? legacyName : town.name)}人`');
has('小注明示非旧乡独立建制史', '非旧乡独立建制史');

// ===== 5. 同名旧地入口已移除，同名今地直接走现行 30 镇街选择 =====
no('同名旧称选择器入口已移除', '同名旧称 · 旧地即今地');
no('同名旧称别名跳转已移除', 'selectTownship(old.townId, { closePicker: true })');
no('同名旧称详情块已移除', 'sameDomainHere');
no('撤并表不含农场条目', "{ name: '青伊湖农场', year: 2021, successors:");

const failed = checks.filter((c) => !c.ok);
console.log(`撤并逻辑断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
