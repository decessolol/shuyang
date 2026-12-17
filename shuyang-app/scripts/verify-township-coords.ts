import { HISTORICAL_SITES, MODERN_SUBDISTRICT_POLYGONS, SHUYANG_RIVERS } from '../src/data/shuyangData';
import { SHUYANG_30_TOWNSHIP_SEEDS } from '../src/data/shuyangTownshipsGeoJson';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, extra = '') => {
  if (cond) { pass++; console.log('PASS', name, extra); }
  else { fail++; console.log('FAIL', name, extra); }
};

// 权威坐标表：ku51 沭阳县镇街驻地经纬度，与腾讯地图抽核（章集/龙庙/扎下/马厂/胡集/塘沟）一致
const AUTHORITATIVE: Record<string, [number, number]> = {
  geo_sub_shucheng: [118.779, 34.124],
  geo_sub_mengxi: [118.848, 34.096],
  geo_sub_nanhu: [118.772, 34.088],
  geo_sub_shizi: [118.808, 34.061],
  geo_sub_qixiong: [118.893, 34.129],
  geo_sub_zhangji: [118.914, 34.077],
  geo_town_tongyang: [118.626, 34.269],
  geo_town_yanji: [118.579, 34.159],
  geo_town_xinhe: [118.660, 34.182],
  geo_town_zhaxia: [118.757, 34.161],
  geo_town_miaotou: [118.704, 34.208],
  geo_town_longmiao: [118.853, 34.193],
  geo_town_xianguan: [118.774, 34.240],
  geo_town_hanshan: [118.983, 34.228],
  geo_town_huachong: [118.872, 34.266],
  geo_town_yuelai: [118.621, 34.083],
  geo_town_qingyihu: [118.898, 34.319],
  geo_town_sangxu: [118.822, 34.310],
  geo_town_gaoxu: [119.011, 34.343],
  geo_town_liheng: [119.055, 34.138],
  geo_town_gengxu: [118.687, 34.081],
  geo_town_yitao: [119.115, 34.064],
  geo_town_wuji: [119.044, 34.205],
  geo_town_qianji: [118.915, 33.916],
  geo_town_tanggou: [118.970, 33.984],
  geo_town_huji: [118.864, 33.990],
  geo_town_machang: [119.023, 34.069],
  geo_town_liuji: [118.614, 34.001],
  geo_town_longji: [118.675, 34.030],
  geo_township_xixu: [119.053, 34.281],
};

ok('镇街种子数=30', SHUYANG_30_TOWNSHIP_SEEDS.length === 30);
ok('权威坐标表键数=30', Object.keys(AUTHORITATIVE).length === 30);

for (const seed of SHUYANG_30_TOWNSHIP_SEEDS) {
  const expected = AUTHORITATIVE[seed.id];
  const actual = seed.center;
  ok(
    `坐标 ${seed.name}`,
    !!expected && Math.abs(actual[0] - expected[0]) < 1e-9 && Math.abs(actual[1] - expected[1]) < 1e-9,
    `实际 ${actual.join(',')} / 权威 ${expected ? expected.join(',') : '缺失'}`,
  );
}

// 六街道历史遗址站点与镇街种子同源
for (const siteId of ['sub_shucheng', 'sub_mengxi', 'sub_nanhu', 'sub_shizi', 'sub_qixiong', 'sub_zhangji']) {
  const seed = SHUYANG_30_TOWNSHIP_SEEDS.find((s) => s.id === `geo_${siteId}`);
  const site = HISTORICAL_SITES[siteId];
  ok(
    `站点与镇街同源 ${siteId}`,
    !!seed && !!site && Math.abs(site.coord[0] - seed.center[0]) < 1e-9 && Math.abs(site.coord[1] - seed.center[1]) < 1e-9,
    site ? `站点 ${site.coord.join(',')}` : '站点缺失',
  );
}

// 章集的方位纠错必须落到坐标、叙述、边界几何三处
const zhangji = SHUYANG_30_TOWNSHIP_SEEDS.find((s) => s.id === 'geo_sub_zhangji')!;
ok('章集在县城东南（经度>118.88、纬度<34.11）', zhangji.center[0] > 118.88 && zhangji.center[1] < 34.11, zhangji.center.join(','));
ok('章集不再落在龙庙/扎下一带（旧118.810,34.200）', !(zhangji.center[0] < 118.85 && zhangji.center[1] > 34.18));
ok('章集叙述不再说城北/新沂河北岸', !zhangji.ancientLineage.includes('北岸') && !zhangji.modernFeature.includes('北部重镇'));
const zhangjiSite = HISTORICAL_SITES.sub_zhangji;
ok('章集站点叙述改为县城东南', zhangjiSite.eraLabel.includes('东南') && zhangjiSite.intro.includes('东小店乡'));
const zhangjiPoly = MODERN_SUBDISTRICT_POLYGONS.find((p) => p.siteId === 'sub_zhangji')!;
ok('章集街道边界画在县城东南', zhangjiPoly.labelAt[0] > 118.88 && zhangjiPoly.labelAt[1] < 34.11, zhangjiPoly.labelAt.join(','));

// 旧误标方位的镇街叙述同步纠正
const seedText = (id: string) => SHUYANG_30_TOWNSHIP_SEEDS.find((s) => s.id === id)!;
ok('悦来不再写作东北部', !seedText('geo_town_yuelai').ancientLineage.includes('东北部'));
ok('耿圩不再写作东乡', !seedText('geo_town_gengxu').ancientLineage.includes('东乡'));
ok('吴集不再写作东南乡', !seedText('geo_town_wuji').ancientLineage.includes('东南乡'));
ok('西圩不再写作西境', !seedText('geo_township_xixu').ancientLineage.includes('西境'));
ok('马厂地标不再写作县城西南', !HISTORICAL_SITES.cult_machang.modernRef.includes('西南'));

// 八庙地名遗存不外推至整条渠线
const baiqu = SHUYANG_RIVERS.find((r) => r.id === 'river_baiqu_jiuyan')!;
ok('百渠九堰为单个示意点', baiqu.path.length===1 &&  baiqu.source.coord[0] > 118.79 && baiqu.source.coord[1] < 34.13);
ok('八庙街定位', Math.abs(baiqu.mouth.coord[0] - 118.958) < 1e-9 && Math.abs(baiqu.mouth.coord[1] - 34.091) < 1e-9, baiqu.mouth.coord.join(','));
ok('百渠九堰source=path首点', Math.abs(baiqu.source.coord[0] - baiqu.path[0][0]) < 1e-9 && Math.abs(baiqu.source.coord[1] - baiqu.path[0][1]) < 1e-9);
ok('百渠九堰mouth=path尾点', Math.abs(baiqu.mouth.coord[0] - baiqu.path[baiqu.path.length - 1][0]) < 1e-9 && Math.abs(baiqu.mouth.coord[1] - baiqu.path[baiqu.path.length - 1][1]) < 1e-9);
ok('沈括遗存站点对齐八庙街', Math.abs(HISTORICAL_SITES.cult_shenkuo.coord[0] - 118.958) < 1e-9 && Math.abs(HISTORICAL_SITES.cult_shenkuo.coord[1] - 34.091) < 1e-9);

console.log(`\n结果: ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
