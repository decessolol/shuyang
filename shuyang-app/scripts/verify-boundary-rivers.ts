import { MODERN_COUNTY_POLYGON, SHUYANG_RIVERS, WATER_CROSSING_MARKS } from '../src/data/shuyangData';
import { BUILTIN_TOWNSHIPS_GEOJSON } from '../src/data/shuyangTownshipsGeoJson';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, extra = '') => {
  if (cond) { pass++; console.log('PASS', name, extra); }
  else { fail++; console.log('FAIL', name, extra); }
};

// 1. 县界为高德真实边界
ok('县界点数=586', MODERN_COUNTY_POLYGON.length === 586, `实际${MODERN_COUNTY_POLYGON.length}`);
const lngs = MODERN_COUNTY_POLYGON.map(p=>p[0]), lats = MODERN_COUNTY_POLYGON.map(p=>p[1]);
ok('县界东界达119.17', Math.max(...lngs) > 119.15, `max=${Math.max(...lngs)}`);
ok('县界南界达33.885', Math.min(...lats) < 33.90, `min=${Math.min(...lats)}`);
ok('县界无相邻重复点', MODERN_COUNTY_POLYGON.every((p,i,a)=> i===0 || (p[0]!==a[i-1][0]||p[1]!==a[i-1][1])));

// 2. 北六塘河：只画沭阳境内段（约39km），不再把整条58.8km干流塞进县境
const blt = SHUYANG_RIVERS.find(r=>r.id==='river_beiliutang')!;
const rad = (x:number)=>x*Math.PI/180;
let bltKm = 0;
for (let i=1;i<blt.path.length;i++) {
  const a=blt.path[i-1], b=blt.path[i];
  const dlat=rad(b[1]-a[1]), dlng=rad(b[0]-a[0]);
  const h=Math.sin(dlat/2)**2+Math.cos(rad(a[1]))*Math.cos(rad(b[1]))*Math.sin(dlng/2)**2;
  bltKm += 2*6371*Math.asin(Math.sqrt(h));
}
ok('北六塘河境内段约39km', bltKm >= 36 && bltKm <= 43, `实际${bltKm.toFixed(1)}km`);
ok('北六塘河不再是20点长线', blt.path.length >= 7 && blt.path.length <= 15, `实际${blt.path.length}`);
ok('北六塘河东端在县界内', Math.max(...blt.path.map(p=>p[0])) <= Math.max(...lngs));
ok('北六塘河不再贴最南U形弯', Math.min(...blt.path.map(p=>p[1])) > Math.min(...lats)+0.03);
ok('北六塘河考据含干流58.8km', blt.flowNote.includes('58.8') && blt.flowNote.includes('39'));
ok('北六塘河源头为钱集入境', blt.source.name.includes('钱集'));
ok('北六塘河尾闾为沂涛新沟', blt.mouth.name.includes('沂涛'));

// 3. 9条河源头字段齐全
ok('9条河', SHUYANG_RIVERS.length === 9);
ok('全部有source', SHUYANG_RIVERS.every(r=>r.source?.name && r.source.coord));
ok('全部有mouth', SHUYANG_RIVERS.every(r=>r.mouth?.name && r.mouth.coord));
ok('全部有flowNote', SHUYANG_RIVERS.every(r=>r.flowNote && r.flowNote.length>6));
ok('仅浸灌水道非定向', SHUYANG_RIVERS.filter(r=>r.flowDirectional===false).map(r=>r.id).join()==='river_qingyi_link');
ok('source.coord==path首点', SHUYANG_RIVERS.every(r=>{const a=r.source.coord,b=r.path[0];return Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;}));
ok('mouth.coord==path尾点', SHUYANG_RIVERS.every(r=>{const a=r.mouth.coord,b=r.path[r.path.length-1];return Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;}));

// 4. 30镇街在新县界下重算无越界
const feats = BUILTIN_TOWNSHIPS_GEOJSON.features;
ok('镇街数=30', feats.length === 30, `实际${feats.length}`);
let outCount = 0;
for (const f of feats) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const ring of polys) for (const [lng,lat] of ring[0]) {
    if (lng < Math.min(...lngs)-0.002 || lng > Math.max(...lngs)+0.002 || lat < Math.min(...lats)-0.002 || lat > Math.max(...lats)+0.002) outCount++;
  }
}
ok('镇街面域无越出县界包围盒', outCount===0, `越界点${outCount}`);

console.log(`\n结果: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);
