/* 本轮断言：沙盘铁路常驻标注 / 打卡图色板与图例同源 / 回沙盘 / 全历史介绍 / 5列家乡弹窗 / 区划核对 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8').replace(/\r\n/g, '\n');
const map = read('src/components/CartographicMap.tsx');
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');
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

has('色板同源',roots,'checked ? CHECKED_FILL : UNCHECKED_FILL')
has('到访图例',roots,'rc-green')
has('未到访图例',roots,'rc-grey')
has('回沙盘入口',roots,'回沙盘')
has('同名提示',roots,'h.note')
has('读取实名地标出处',roots,'reading.sources')
has('历史只属于家乡',roots,'isHome ? sharedMatch(word) : []')
has('所在地仅选现行镇街',roots,'搜索现行镇街')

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

has('镇街边界说明',roots,'镇街边界依据 2021 年区划调整后的公开行政界线绘制，仅供游览参考')
has('三模式汉印',roots,'CANONICAL_SEAL_TRADITIONAL[copy.stamp]')
has('外地名录',roots,'OVERSEAS_MAJOR_CITIES')
has('现属关系',roots,'所选今地')
no('不以坐标推断隶属',roots,'dirDesc')

const failed = checks.filter((c) => !c.ok);
console.log(`本轮边界与名片断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.log('  ✗', c.name));
if (failed.length) process.exit(1);
