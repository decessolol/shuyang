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
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, needle: string) => checks.push({ name, ok: roots.includes(needle) });
const no = (name: string, needle: string) => checks.push({ name, ok: !roots.includes(needle) });
const ok = (name: string, cond: boolean, extra = '') => checks.push({ name, ok: cond });

has('自定义多级菜单','国内 · 省市区县')
has('海外选择','海外及其他地区')
has('外地名称确认','placeLabel(p)')
has('区县选择','区县 ›')
no('无默认苏州','320500')

// ===== 覆盖度：全国地级行政区 + 全球国家 =====
ok('地级行政区全覆盖(>=333)', CITY_COORDS.length >= 333, `实际 ${CITY_COORDS.length}`);
ok('全球国家地区全覆盖(>=190)', OVERSEAS_PLACES.length >= 190, `实际 ${OVERSEAS_PLACES.length}`);
ok('国内省级分组>=30', groupPlaces(CITY_COORDS).length >= 30, `实际 ${groupPlaces(CITY_COORDS).length}`);
ok('全球大洲分组>=6', groupPlaces(OVERSEAS_PLACES).length >= 6, `实际 ${groupPlaces(OVERSEAS_PLACES).length}`);
ok('全部条目唯一', new Set(ALL_HOMETOWN_PLACES.map((c) => c.id)).size === ALL_HOMETOWN_PLACES.length);
ok('港澳台标注为中国', ['中国香港', '中国澳门', '中国台湾'].every((n) => OVERSEAS_PLACES.some((c) => c.name === n && c.group === '中国港澳台地区')));
ok('含沭阳宿迁', CITY_COORDS.some((c) => c.name === '宿迁'));
ok('苏州城市条目可解析', placeLabel(CITY_COORDS.find((c) => c.name === '苏州')!) === '江苏省苏州');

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
has('自动署名','card.signature')
has('选择历史乡镇','旧乡旧镇')
has('不接受双外地','至少一处在沭阳')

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
has('汉印绘制','drawHanWhiteSeal(')
has('移动端保存','下载图片')
has('无定位不虚构所在地','我的家乡，')

const failed = checks.filter((c) => !c.ok);
console.log(`本轮下拉/拦截/四字章断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.log('  ✗', c.name));
if (failed.length) process.exit(1);
