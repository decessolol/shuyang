import {riversAt,southAt} from '../src/data/hydrology';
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

// 2. 河线与拓扑。整段含县外上下游，不能以县志统计长度代替空间校核。
const get=(id:string)=>SHUYANG_RIVERS.find(r=>r.id==='river_'+id)!;
const has=(id:string,y:number)=>riversAt(y).includes(get(id));
const north=get('beiliutang'),huai=get('huaishu');
ok('钱集南弯与东北向下游',north.path.length>=100&&north.path.some(([x,y])=>x>118.88&&x<118.92&&y<33.894)&&north.path.some(([x,y])=>x>119.07&&y>33.98));
ok('南北六塘河分列',get('nanliutang').source.coord[0]>119&&north.source.coord[0]<118.9);
const same=(a:number[],b:number[])=>a.every((v,i)=>Math.abs(v-b[i])<1e-7);
for(const r of SHUYANG_RIVERS){
  ok(r.name+' · 图起、图止、标注及出处',!!r.sourceRef&&!!r.flowNote&&same(r.path[0],r.source.coord)&&same(r.path.at(-1)!,r.mouth.coord)&&r.path.includes(r.labelAt)&&r.path.every(p=>p.every(Number.isFinite)));
}
for(const m of WATER_CROSSING_MARKS){
  const lines=riversAt(2026).filter(r=>r.path.some(p=>same(p,m.at)));
  ok(m.label+' · 交叉点落在相关河线上',lines.length>=2,lines.map(r=>r.name).join(','));
}
ok('两涵共用节点',huai.path.some(p=>same(p,north.source.coord))&&huai.path.some(p=>same(p,get('chaimihe').source.coord))&&same(get('dajian').mouth.coord,get('chaimihe').source.coord));
ok('淮沭河、沭新河分列两岸',!same(huai.mouth.coord,get('shuxin').source.coord)&&get('shuxin').mouth.coord[1]>34.36);
ok('南界分期且不闭合',[1700,1922].every(y=>{const p=southAt(y)!.path;return p.length>4&&!same(p[0],p.at(-1)!);})&&!southAt(1766)&&!southAt(2026)&&southAt(1700)!.path!==southAt(1922)!.path);
// 3. 工程、地名与历史水道分别验证
for(const [id,year] of [['baiqu_jiuyan',1054],['chai_old',1760],['xinyihe',1950],['chainan',1951],['shuxin',1958],['huaishu',1958]] as const)
  ok(id+' 年份切换',!has(id,year-1)&&has(id,year));
ok('百渠九堰仅为地名线索',get('baiqu_jiuyan').geometry==='area'&&!get('baiqu_jiuyan').flowDirectional);
ok('前沭河两说均无动画',['front_e','front_s'].every(id=>!get(id).flowDirectional&&get(id).dashed));
ok('旧河退场且不提前出现涵洞',!has('shuhe',1950)&&has('chai_transition',1950)&&!has('chai_transition',1958)&&!has('chaimihe',1950));
ok('今图至少25条，编号唯一',riversAt(2026).length>=25&&new Set(SHUYANG_RIVERS.map(r=>r.id)).size===SHUYANG_RIVERS.length);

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
