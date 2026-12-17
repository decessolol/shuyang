/* 名片两步逻辑断言：2 核心设置（定位 GPS + 家乡选择器）、四象限自动派生、新金句、古迹/人物/地标并列 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const roots = read('src/components/RootsCardView.tsx');
const city = read('src/data/cityCoords.ts');
const facts = read('src/data/canonicalFacts.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });
const count = (name: string, text: string, needle: string, expected: number) =>
  checks.push({ name, ok: text.split(needle).length - 1 === expected });

// ===== 两个核心设置：定位（只读 GPS）+ 家乡（选择器），无手填城市/区县、无手动模式按钮 =====
has('家乡类型状态', roots, "const [hometownKind, setHometownKind] = useState<HometownKind>('shuyang')");
has('家乡城市状态', roots, "const [hometownCity, setHometownCity] = useState('320500')");
has('定位坐标状态', roots, 'const [locCoord, setLocCoord] = useState<[number, number] | null>(null)');
has('县内命中镇街状态', roots, 'const [locTownId, setLocTownId] = useState<string | null>(null)');
has('定位只读GPS', roots, 'navigator.geolocation.getCurrentPosition');
no('无手填所在城市输入', roots, 'list="remote-city-options"');
no('无手填区县输入', roots, 'placeholder="如 姑苏区"');
no('无手动三态按钮', roots, "(['local', 'homecomer', 'visitor'] as const).map((mode)");
no('无旧模式切换函数', roots, 'setPosterMode');
no('无旧 remoteCity 状态', roots, 'const [remoteCity');

// ===== 四象限自动派生 =====
has('定位县外判定', roots, 'locCoord !== null && locTownId === null');
has('模式派生-家乡外地即访客', roots, "hometownKind === 'external'\n      ? 'visitor'");
has('模式派生-县外游子', roots, "locatedOutside\n        ? 'homecomer'");
has('访客变体(第四象限)', roots, 'const isVisitorAway = posterMode === \'visitor\' && locatedOutside');
has('定位县外离线反查', roots, 'resolveOfflinePlace(gcj02)');
has('家乡外地用自定义多级菜单', roots, 'renderPlaceMenu()');
no('不使用系统原生下拉框', roots, '<select');

// ===== 离线地点反查：城市→省→境外，不外发、不伪造国名 =====
has('离线反查函数', city, 'export function resolveOfflinePlace');
has('城市级阈值', city, 'nearestKm <= 180');
has('省份回退', city, "return { label: nearest?.province ?? '中国', level: 'province' }");
has('境外如实标注', city, "return { label: '境外', level: 'country' }");

// ===== 新金句：只讲清我在哪/来自哪，去限制性口吻 =====
has('本地金句', roots, '`我在${townPosterName(town.name)}，来自${hometownName}`');
has('游子金句', roots, '`我在${hereLabel}，来自${shuyangFrom(hometownName)}`');
has('访客金句-定位县内用定位镇', roots, '`我在${shuyangFrom(townPosterName(hereLabel))}，来自${fromCopyLabel}`');
has('访客变体金句-双方异地沿用旧设定', roots, '`我在${hereLabel}，来自${fromCopyLabel}`');
has('未定位金句走一镇一签与镇介绍兜底', roots, 'locCoord === null\n    ? (CANONICAL_TOWN_POETIC_LINES[town.townshipId] || introShareLine(town.story))');
has('未定位介绍金句函数', roots, 'export function introShareLine');
has('介绍金句取方志首句', roots, "const first = clean.split(/[。；;]/)[0] || clean;");
has('介绍金句内层引号改书名号', roots, "line.replace(/「/g, '『').replace(/」/g, '』')");
no('未定位不再写来自沭阳', roots, '`我在${townPosterName(town.name)}，来自沭阳`');
no('去初识', roots, '初识江苏沭阳');
no('去跨越', roots, '跨越 ${Math.round(distanceKm)}');
no('去根在', roots, '根在江苏沭阳');
no('去异地手填提示', roots, '填城市与区县即可生成');

// ===== 本轮：未定位默认可生成 / 短名双层 / 题跋带上移与视觉减法 =====
has('未定位短名兜底', roots, 'const hereLabel = locPlace ?? townPosterName(town.name)');
has('拦截弹窗可跳过定位', roots, '跳过定位，用沭阳默认名片继续');
has('跳过定位后自动生成', roots, 'setPendingPreview(true)');
has('定位按钮标注可选', roots, '定位打卡（可选');
has('海报短名助手', roots, 'export function townPosterName');
no('标题不再用法定全称', roots, 'ctx.fillText(town.name, 64, 164)');
has('来源保留法定全称', roots, '${hometownFullName}　沭阳县全域');
has('金句题跋带上移并自适应高度', roots, 'ctx.fillRect(64, quoteTop, w - 128, quoteH)');
has('金句自动换行不压缩', roots, 'measureWrappedLines(ctx, `「${shareLine}」`');
no('整页竖线纹理移除', roots, 'for (let x = 68; x < w - 50; x += 72)');
has('四角角标替代内框', roots, 'CORNER_MARKS.forEach');
has('沿革含南北朝定名与镇域脉络', roots, '补全南北朝定名沭阳 + 镇域专属脉络 + 故土风物');
has('注记收成小签', roots, 'const chips: string[] = []');
has('页脚品牌印记与折行防撞字', roots, "ctx.fillText('沭阳时空舆图 · 方志可考', 64, footLineY + 26, sourceMaxW)");

// ===== 古迹/人物/地标并列，胡集换南六塘河，废除二选一 =====
has('胡集换南六塘河', roots, "geo_town_huji: '南六塘河 · 康熙《沭阳县志》县境南界'");
has('沈括归章集', roots, "geo_sub_zhangji: [{ id: 'fig_shenkuo'");
no('胡集不再挂沈括', roots, 'geo_town_huji: { id: \'fig_shenkuo\'');
has('沭城三人物', roots, "id: 'fig_wuyinxian'");
has('地标兜底映射', roots, 'const LANDMARK_FALLBACK_BY_TOWN');
has('注记并列函数', roots, 'function getTownNotes');
has('Canvas人物多位循环', roots, 'notes.figures.forEach((f) => {');
no('桌面 DOM 注记随预览移除', roots, '{notes.figures.map((f) => (');
no('废除Canvas二选一', roots, '} else if (figures.length) {');

// ===== 三态文案同源（印章/落款/眉题不变） =====
has('三态类型定义', roots, "export type PosterMode = 'local' | 'homecomer' | 'visitor';");
has('眉题去寻根避免与印章重复', roots, "eyebrow: '乡土名片'");
no('眉题不再写乡土寻根名片', roots, "eyebrow: '乡土寻根名片'");
has('本地四字章', roots, "stamp: '沭阳之印'");
has('游子四字章', roots, "stamp: '沭水归心'");
has('访客四字章', roots, "stamp: '问俗沭阳'");
// 桌面预览已移除，印章只在导出 Canvas 渲染一处
has('印章 Canvas 满白文缪篆渲染', roots, 'drawHanWhiteSeal(ctx, w - 114, 152, CANONICAL_SEAL_TRADITIONAL[copy.stamp] ?? copy.stamp)');
no('DOM 印章重复渲染移除', roots, '{copy.stamp}');
has('下载文件名三态', roots, 'link.download = `${copy.file}-${hometownName}.png`');
count('来源分隔符统一', roots, '1997 / 2013《沭阳县志》', 1);

// ===== 史实不回流 =====
const historyBlock = facts.slice(
  facts.indexOf('CANONICAL_HISTORY_LINES'),
  facts.indexOf('export type CanonicalHistoryKey'),
);
has('明清句维持定稿', historyBlock, "mingqing: '明代属淮安府，清雍正后属海州'");
no('定稿不得加直隶州', historyBlock, '海州直隶州');

const failed = checks.filter((c) => !c.ok);
console.log(`名片两步逻辑断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
