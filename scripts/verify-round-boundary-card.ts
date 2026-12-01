/* 本轮断言：沙盘铁路常驻标注 / 打卡图色板与图例同源 / 回沙盘 / 全历史介绍 / 5列家乡弹窗 / 区划核对 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8').replace(/\r\n/g, '\n');
const map = read('src/components/CartographicMap.tsx');
const roots = read('src/components/RootsCardView.tsx');
const seeds = read('src/data/shuyangTownshipsGeoJson.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, src: string, needle: string) =>
  checks.push({ name, ok: src.includes(needle) });
const no = (name: string, src: string, needle: string) =>
  checks.push({ name, ok: !src.includes(needle) });

// ===== 1. 铁路灰虚线按定稿移除（数据保留备用，沙盘不再绘制） =====
has('铁路折线不再绘制', map, "REGIONAL_ROADS.filter((road) => road.kind !== 'railway')");
no('铁路灰虚线色值移除', map, "'#595046'");
no('铁路标注移除', map, 'isRailway || isHighway');
has('铁路数据仍在（不删源数据）', read('src/data/shuyangData.ts'), "id: 'road_xinchang'");

// ===== 2. 打卡图色板与图例同源 =====
has('已打卡色板常量', roots, "const CHECKED_FILL = '#256644'");
has('未打卡色板常量', roots, "const UNCHECKED_FILL = '#e8e2d6'");
has('地图填充用色板（含考据态）', roots, 'fill={checked ? CHECKED_FILL : explored ? EXPLORED_FILL : UNCHECKED_FILL}');
has('图例已打卡方块同色', roots, 'w-2.5 h-2.5 bg-[#256644]');
has('图例未打卡方块同色', roots, 'w-2.5 h-2.5 bg-[#e8e2d6]');

// ===== 3. 回沙盘 / 图例行 / 足迹 / 定位 =====
has('预览弹窗保留回沙盘', roots, 'aria-label="回沙盘"');
no('打卡图回沙盘按钮已移除', roots, 'title="回沙盘并高亮当前镇街"');
no('地图叠加看沙盘按钮已移除', roots, 'title={`在沙盘高亮 ${town.name}`}');
no('全屏放大弹窗已移除', roots, '县域打卡图全屏放大');
no('Maximize2 导入已移除', roots, 'Maximize2');
has('足迹与图例同行', roots, '足迹 {checkedInIds.length}/{allProfiles.length}');
has('定位按钮并入图例行', roots, 'narration-inline-btn w-6 h-6 shrink-0');
no('定位浮动按钮已移除', roots, 'fixed right-3 bottom-[76px]');

// ===== 4. 镇街介绍：点选后展示历代全部内容 =====
for (const [label, field] of [
  ['春秋战国', 'chunqiu'],
  ['秦汉隶属', 'han'],
  ['南北朝', 'nanbeichao'],
  ['明清', 'mingqing'],
  ['故土风物', 'story'],
  ['地标风物', 'landmarkNote'],
] as [string, string][]) {
  has(`介绍含${label}`, roots, `['${label}', town.${field}]`);
}

// ===== 5. 家乡弹窗：靠右缩小、挂按钮下方、5列 =====
has('展开按钮靠右', roots, 'relative ml-auto shrink-0');
has('展开按钮缩小', roots, 'min-h-[26px] px-1.5');
has('弹窗挂按钮下方', roots, 'absolute right-0 top-[calc(100%+6px)] z-50');
has('弹窗5列-搜索', roots, '<div className="grid grid-cols-5 gap-1">{renderTownButtons(filteredProfiles)}</div>');
has('弹窗5列-常用', roots, '<div className="grid grid-cols-5 gap-1">{renderTownButtons(commonProfiles)}</div>');
has('弹窗5列-其余', roots, '<div className="grid grid-cols-5 gap-1">{renderTownButtons(remainingProfiles)}</div>');
has('按钮缩小到30px', roots, 'min-h-[30px] px-0.5 rounded border text-[10px]');
has('家乡弹窗单一入口', roots, 'aria-label="展开家乡选择"');

// ===== 6. 县域镇街实际划分核对（官方 6街道+23镇+1乡=30）=====
const names = [...seeds.matchAll(/name: '([^']*(?:街道|镇|乡))'/g)].map((m) => m[1]);
checks.push({ name: '镇街总数30', ok: names.length === 30 });
checks.push({ name: '街道6', ok: names.filter((n) => n.endsWith('街道')).length === 6 });
checks.push({ name: '镇23', ok: names.filter((n) => n.endsWith('镇')).length === 23 });
checks.push({ name: '乡1', ok: names.filter((n) => n.endsWith('乡')).length === 1 });
for (const official of [
  '沭城街道', '南湖街道', '梦溪街道', '十字街道', '七雄街道', '章集街道',
  '陇集镇', '胡集镇', '钱集镇', '塘沟镇', '马厂镇', '沂涛镇', '庙头镇', '韩山镇',
  '华冲镇', '桑墟镇', '悦来镇', '刘集镇', '李恒镇', '扎下镇', '颜集镇', '潼阳镇',
  '龙庙镇', '高墟镇', '耿圩镇', '新河镇', '贤官镇', '吴集镇', '青伊湖镇', '西圩乡',
]) checks.push({ name: `官方镇街在册-${official}`, ok: names.includes(official) });

// Voronoi 示意边界：几何由 Power Diagram 裁切生成，非实测行政边界
has('镇街几何为算法示意', seeds, 'Power Diagram');
has('打卡图明示真实界线口径', roots, '镇街边界依据 2021 年区划调整后的公开行政界线绘制，仅供游览参考');
// ===== 7. 本轮：来自其他 / 回家了 / 撤并乡镇折叠 / 印鉴 =====
no('标题去掉叫什么', roots, '我的家乡在古代叫什么');
has('标题改为我的家乡在古代', roots, '我的家乡在古代');
has('搜索框右侧来自其他', roots, 'aria-label="来自其他"');
has('切换其他国家与地区', roots, "setHometownKind((v) => (v === 'shuyang' ? 'external' : 'shuyang'))");
has('境外地点数据', read('src/data/cityCoords.ts'), 'export const OVERSEAS_PLACES');
has('含中国香港', read('src/data/cityCoords.ts'), "name: '中国香港'");
has('统一地点展示名', read('src/data/cityCoords.ts'), 'export function placeLabel');
has('来自与定位一致显示回家了', roots, '`我在${hereLabel}，我回家了`');
has('撤并乡镇数据', read('src/data/canonicalFacts.ts'), 'export const ABOLISHED_TOWNSHIPS_POST1949');
has('撤并乡镇默认折叠', roots, '曾撤并的乡镇 · 1949 年后');
has('镇街介绍列旧乡新属', roots, '旧乡新属 · 1949 年后撤并');
no('同名旧称数据已移除', read('src/data/canonicalFacts.ts'), 'SAME_DOMAIN_OLD_NAMES');
no('同名旧称入口已移除', roots, '同名旧称 · 旧地即今地');
has('印鉴方形双框', roots, 'ctx.strokeRect(-half + 8, -half + 8, seal - 16, seal - 16)');
has('金句题跋带上移至标题下', roots, 'drawWrappedText(ctx, `「${shareLine}」`, 84, 274, w - 168, 30);');

const failed = checks.filter((c) => !c.ok);
console.log(`本轮边界与名片断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.log('  ✗', c.name));
if (failed.length) process.exit(1);
