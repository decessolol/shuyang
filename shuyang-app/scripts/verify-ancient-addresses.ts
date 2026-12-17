import { CULTURE_FIGURES, CULTURE_HERITAGE } from '../src/data/cultureKB';
import {
  HISTORICAL_SITES,
  SONG_JIANG_PATH,
  TOWN_ROOT_PROFILES,
} from '../src/data/shuyangData';
import { SHUYANG_30_TOWNSHIP_SEEDS } from '../src/data/shuyangTownshipsGeoJson';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, extra = '') => {
  if (cond) { pass++; console.log('PASS', name, extra); }
  else { fail++; console.log('FAIL', name, extra); }
};

const rad = (x: number) => (x * Math.PI) / 180;
const km = (a: [number, number], b: [number, number]) => {
  const dlat = rad(b[1] - a[1]);
  const dlng = rad(b[0] - a[0]);
  const h = Math.sin(dlat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dlng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const townCoord = (id: string) => SHUYANG_30_TOWNSHIP_SEEDS.find((s) => s.id === id)!.center;
const distToTown = (coord: [number, number], id: string) => km(coord, townCoord(id));

// 1. 阴平故城归位潼阳镇阴平街（原阴平乡驻地）
ok('阴平故城距潼阳镇<2km', distToTown(HISTORICAL_SITES.site_yinping.coord, 'geo_town_tongyang') < 2,
  `${distToTown(HISTORICAL_SITES.site_yinping.coord, 'geo_town_tongyang').toFixed(2)}km`);
ok('阴平故城今地写明潼阳镇阴平街', HISTORICAL_SITES.site_yinping.modernRef.includes('潼阳镇政府驻地')
  && HISTORICAL_SITES.site_yinping.modernRef.includes('原阴平乡'));

// 2. 厚丘故城：两说（桑墟厚邱村/茆圩厚邱村）2021年后同属桑墟镇
ok('厚丘故城今地写明桑墟镇（原茆圩乡）', HISTORICAL_SITES.site_houqiu.modernRef.includes('桑墟镇')
  && HISTORICAL_SITES.site_houqiu.modernRef.includes('原茆圩乡'));
ok('厚丘故城距桑墟镇<6km', distToTown(HISTORICAL_SITES.site_houqiu.coord, 'geo_town_sangxu') < 6,
  `${distToTown(HISTORICAL_SITES.site_houqiu.coord, 'geo_town_sangxu').toFixed(2)}km`);

// 3. 桑墟湖区节点与宋江路线第三站同步归位
ok('桑墟湖区距桑墟镇<5km', distToTown(HISTORICAL_SITES.sj_sangxu.coord, 'geo_town_sangxu') < 5,
  `${distToTown(HISTORICAL_SITES.sj_sangxu.coord, 'geo_town_sangxu').toFixed(2)}km`);
ok('桑墟今地写明古桑墟湖片区', HISTORICAL_SITES.sj_sangxu.modernRef.includes('桑墟镇古桑墟湖片区'));
ok('宋江路线第三站与桑墟节点同源',
  SONG_JIANG_PATH[2][0] === HISTORICAL_SITES.sj_sangxu.coord[0]
  && SONG_JIANG_PATH[2][1] === HISTORICAL_SITES.sj_sangxu.coord[1],
  SONG_JIANG_PATH[2].join(','));
ok('桑墟节点不再落在旧误标（119.055,34.236）', !(HISTORICAL_SITES.sj_sangxu.coord[0] > 119));

// 4. 已撤销乡镇名只作历史括注，今地一律用现行镇街
const wutang = CULTURE_FIGURES.find((f) => f.id === 'SY-P-05')!;
ok('吴棠今地改为耿圩镇（原北丁集乡）', wutang.nativePlace.includes('耿圩镇（原北丁集乡）')
  && !wutang.nativePlace.includes('今沭阳县北丁集镇'));
const houqiuHeritage = CULTURE_HERITAGE.find((h) => h.id === 'SY-C-14')!;
ok('秦汉故城遗产今地含潼阳镇（原阴平乡）', houqiuHeritage.coreArea.includes('潼阳镇（原阴平乡）'));
ok('秦汉故城遗产今地含桑墟镇（原茆圩乡）', houqiuHeritage.coreArea.includes('桑墟镇（原茆圩乡厚邱村）'));
ok('秦汉故城遗产不再写已撤销的阴平镇', !houqiuHeritage.coreArea.includes('、阴平镇、'));

// 5. 寻根名片地标与镇街对应
const profile = (id: string) => TOWN_ROOT_PROFILES.find((p) => p.id === id)!;
ok('扎下名片不再挂厚镇故址', !profile('zhaxia').landmarkNote.includes('厚镇故址'));
ok('桑墟名片挂古桑墟湖与厚丘故城', profile('sangxu').landmarkNote.includes('古桑墟湖')
  && profile('sangxu').landmarkNote.includes('厚丘故城'));
ok('潼阳名片保留阴平城址', profile('tongyang').landmarkNote.includes('阴平城址'));

// 6. 民国曲界单独标识，避免与钱集镇区混读
ok('民国曲界点位与康熙河界分开', HISTORICAL_SITES.lm_qianji_liuji.modernRef.includes('曲界示意点') && HISTORICAL_SITES.lm_kangxi_south.eraLabel==='康熙年间');

// 7. 县内遗址坐标不得越出县域包围盒（县外历史州军/界标除外）
const OUTSIDE = new Set(['sj_huaiyang', 'sj_haizhou', 'lm_jianlingshan', 'lm_anfengshan', 'lm_gaogou', 'lm_qianji_liuji']);
let outsideCount = 0;
for (const [id, site] of Object.entries(HISTORICAL_SITES)) {
  if (OUTSIDE.has(id)) continue;
  const [lng, lat] = site.coord;
  if (lng < 118.28 || lng > 119.18 || lat < 33.86 || lat > 34.46) outsideCount++;
}
ok('县内历史遗址坐标均在县域包围盒内', outsideCount === 0, `越界${outsideCount}处`);

console.log(`\n结果: ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
