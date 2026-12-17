/* 本轮断言：境外下拉菜单 / 双非沭阳拦截 / 四字章 / 署名标签 / 下载按钮 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  ALL_HOMETOWN_PLACES,
  CHINA_HOMETOWN_PLACES,
  CITY_COORDS,
  OVERSEAS_PLACES,
  posterPlaceLabel,
  findCity,
  groupAdminPlaces,
  groupPlaces,
  placeLabel,
  type CityCoord,
} from '../src/data/cityCoords';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8').replace(/\r\n/g, '\n');

// Node 环境下同步加载按需分包的全国四级行政区划 JSON，与浏览器端 loadChinaAdminPlaces() 逻辑保持一致
const adminPlaces = JSON.parse(read('public/data/china-admin-places.json')) as CityCoord[];
const existingAdminIds = new Set(CHINA_HOMETOWN_PLACES.map((c) => c.id));
const extraAdminCities: CityCoord[] = [];
const extraAdminDistricts: CityCoord[] = [];
for (const p of adminPlaces) {
  if (p.level === 'city') {
    if (!existingAdminIds.has(p.id)) {
      extraAdminCities.push(p);
      existingAdminIds.add(p.id);
    }
  } else if (p.level === 'district') {
    extraAdminDistricts.push(p);
  }
}
CHINA_HOMETOWN_PLACES.push(...extraAdminCities, ...extraAdminDistricts);
ALL_HOMETOWN_PLACES.length = 0;
ALL_HOMETOWN_PLACES.push(...CHINA_HOMETOWN_PLACES, ...OVERSEAS_PLACES);
const roots = read('src/components/RootsCardView.tsx');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, needle: string) => checks.push({ name, ok: roots.includes(needle) });
const no = (name: string, needle: string) => checks.push({ name, ok: !roots.includes(needle) });
const ok = (name: string, cond: boolean, extra = '') => checks.push({ name, ok: cond });

// ===== 1. 自定义多级家乡菜单：每级独立按钮面板，不使用系统原生下拉框 =====
has('自定义多级菜单入口', 'aria-label="选择家乡：按国家省市区县逐级选择"');
has('逐级面板-区县', "placeMenuLevel === 'district'");
has('逐级面板-洲', "placeMenuLevel === 'continent'");
has('面包屑回退', 'placeCrumbs.map((crumb, i) =>');
has('海外层排除中国与港澳台', "p.group !== '中国港澳台地区' && p.name !== '中国'");
has('统一按钮样式', 'const menuBtnClass = (active: boolean) =>');
has('按钮用唯一区划代码', 'choosePlace(p.id)');
has('菜单选择后设为外地家乡', 'setHometownCity(id);');
no('原生下拉框已移除', '<select');
no('原生分组选项已移除', '<optgroup');
no('境外按钮网格函数已移除', 'renderPlaceButtons');
has('搜索框仅用于镇街', 'placeholder="输入镇街名，如「沭城」「颜集」"');

// ===== 覆盖度：全国地级行政区 + 全球国家 =====
ok('地级行政区全覆盖(>=333)', CITY_COORDS.length >= 333, `实际 ${CITY_COORDS.length}`);
ok('全球国家地区全覆盖(>=190)', OVERSEAS_PLACES.length >= 190, `实际 ${OVERSEAS_PLACES.length}`);
ok('国内省级分组>=30', groupPlaces(CITY_COORDS).length >= 30, `实际 ${groupPlaces(CITY_COORDS).length}`);
ok('全球大洲分组>=6', groupPlaces(OVERSEAS_PLACES).length >= 6, `实际 ${groupPlaces(OVERSEAS_PLACES).length}`);
ok('全部条目唯一', new Set(ALL_HOMETOWN_PLACES.map((c) => c.id)).size === ALL_HOMETOWN_PLACES.length);
ok('港澳台标注为中国', ['中国香港', '中国澳门', '中国台湾'].every((n) => OVERSEAS_PLACES.some((c) => c.name === n && c.group === '中国港澳台地区')));
ok('含沭阳宿迁', CITY_COORDS.some((c) => c.name === '宿迁'));
ok('默认家乡苏州可解析', placeLabel(CITY_COORDS.find((c) => c.name === '苏州')!) === '江苏省苏州');

// ===== 1b. 国家/省/市/区四级与金句短地名 =====
const districts = CHINA_HOMETOWN_PLACES.filter((c) => c.level === 'district');
ok('区县覆盖(>=3000)', districts.length >= 3000, `实际 ${districts.length}`);
ok('国家省市分组(>=380)', groupAdminPlaces().length >= 380, `实际 ${groupAdminPlaces().length}`);
const suqian = groupAdminPlaces().find((g) => g.label === '中国 · 江苏省 · 宿迁市');
ok('宿迁组存在', Boolean(suqian));
ok('宿迁下无沭阳', Boolean(suqian) && !suqian!.items.some((c) => c.fullName === '沭阳县'));
ok('全国名录无沭阳县', !CHINA_HOMETOWN_PLACES.some((c) => c.fullName === '沭阳县'));
ok('区县选项唯一代码', new Set(CHINA_HOMETOWN_PLACES.map((c) => c.id)).size === CHINA_HOMETOWN_PLACES.length);
const citySuzhou = findCity('320500');
const districtSuyu = findCity('321311');
ok('苏州代码 320500 可解析', Boolean(citySuzhou));
ok('宿豫代码 321311 可解析', Boolean(districtSuyu));
ok('金句市级短名', Boolean(citySuzhou) && posterPlaceLabel(citySuzhou!) === '苏州');
ok('金句区级短名', Boolean(districtSuyu) && posterPlaceLabel(districtSuyu!) === '宿豫');
ok(
  '金句不含省市字样',
  Boolean(citySuzhou) &&
    Boolean(districtSuyu) &&
    !/省|市/.test(posterPlaceLabel(citySuzhou!)) &&
    !/省|市/.test(posterPlaceLabel(districtSuyu!)),
);
has('金句调用短地名', 'const fromCopyLabel = homeCity ? posterPlaceLabel(homeCity)');
has('区县按钮显示全称', '{p.fullName}');
has('省名只在眉题', 'ctx.fillText(`江苏沭阳 · ${copy.eyebrow}`');
no('金句不再写江苏沭阳', '来自${fromPlaceLabel}');
no('地图注记不再写江苏沭阳', 'ctx.fillText(`江苏沭阳 · ${hometownName}`');

// ===== 1c. 撤并乡镇旧名可直接设为故乡（完整信息 + 一对多承接表）=====
has('撤并旧名设为故乡', 'setLegacyHometown(old)');
has('名片显示旧名', 'const hometownName = legacyActive && legacyName');
has('海报标题用故乡名并防撞印章', 'ctx.fillText(hometownName, 64, 164, headerMaxW)');
has('金句沿用故乡名', '来自${hometownName}');
has('沿革按承接镇街', '以下沿革据今${town.name}');
has('选现行镇街清除旧名', 'selectTownship(item.townshipId, { closePicker: true })');

// ===== 2. 定位与家乡都不在沭阳时拦截生成 =====
has('提交前双非判断', 'if (isVisitorAway) {');
has('双非拦截置位', 'setBlockedPosterOpen(true)');
has('拦截弹窗标题', '暂不能生成寻根名片');
has('拦截说明沭阳一端', '缺少可追溯的沭阳一端');
has('建议一键选沭阳家乡', '选沭阳镇街作家乡');
has('拦截弹窗可跳过定位', '跳过定位，用沭阳默认名片继续');
has('跳过定位后自动生成', 'setPendingPreview(true)');
has('未定位默认可生成', 'const hereLabel = locPlace ?? townPosterName(town.name)');

// ===== 3. 四字章：两汉满白文铸铜官印（正体繁体缪篆矢量 + #982418 朱砂 + multiply 正片叠底）=====
const sealMod = read('src/utils/hanSealRenderer.ts');
for (const [name, stamp] of [
  ['本地', '沭阳之印'],
  ['游子', '沭水归心'],
  ['访客', '问俗沭阳'],
] as [string, string][]) {
  has(`${name}四字章`, `stamp: '${stamp}'`);
}
ok('印面放大到118', sealMod.includes('const seal = options?.sealSize ?? 118;'));
ok('传统朱砂色 #982418', sealMod.includes("export const HAN_SEAL_COLOR = '#982418';"));
ok('2×2 回文槽位', sealMod.includes('const slots: Array<[number, number]> = ['));
has('汉印正体繁体映射', 'CANONICAL_SEAL_TRADITIONAL[copy.stamp]');
ok('汉印缪篆纯矢量字库含9正字', ['沭', '陽', '之', '印', '水', '歸', '心', '問', '俗'].every((ch) => sealMod.includes(`${ch}: [`)));
ok('汉印不规则细纹离屏蚀刻与正片叠底', sealMod.includes("sctx.globalCompositeOperation = 'destination-out';") && sealMod.includes("ctx.globalCompositeOperation = 'multiply';"));
has('逐字绘制只在 Canvas 一处', 'drawHanWhiteSeal(ctx, w - 114, 152');
no('旧竖排二字公式移除', '(i - (sealChars.length - 1) / 2) * 29');

// ===== 4. 署名前标签换成「我是：」 =====
has('海报署名标签我是', "signLabel: '我是'");
has('输入框标签我是', '我是：');
no('旧标签寻根人移除', "signLabel: '寻根人'");

// ===== 5. 下载按钮文案精简 =====
has('下载按钮精简', "downloaded ? '已下载' : '保存海报'");
no('旧确认并下载图片移除', '确认并下载图片');

const failed = checks.filter((c) => !c.ok);
console.log(`本轮下拉/拦截/四字章断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.log('  ✗', c.name));
if (failed.length) process.exit(1);
