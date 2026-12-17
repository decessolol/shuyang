import { details, posterDetail } from '../src/data/hometownDetails';
import { motifs } from '../src/roots/art';
import { readdirSync } from 'node:fs';
// 以运行时数据做校验，独立构建不需要把协作原稿放进 public。
import { strict as assert } from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { readings, sharedMatch, sharedNames, matchKeyword } from '../src/data/hometownReading';
import { BUILTIN_TOWNSHIPS_GEOJSON as county } from '../src/data/shuyangTownshipsGeoJson';
import { assertNoStaleWording } from '../src/data/canonicalFacts';
import { NARRATION_ITEMS } from '../src/data/narrationManifest';
import { TOWN_ROOT_PROFILES } from '../src/data/shuyangData';

const json = (f:string) => JSON.parse(readFileSync(resolve(f),'utf8'));
const profiles:{geoId:string;townCode:string;name:string;category:string;welcomeSubtitle:string}[] = json('public/data/town_profiles.json').towns;
const tags={street:'街道',town:'镇',township:'乡'};
const byId=new Map(county.features.map(f=>[f.properties.id,f.properties]));
assert.equal(profiles.length,30);
assert.equal(new Set(profiles.map(p=>p.townCode)).size,30);
assert.equal(new Set(profiles.map(p=>p.geoId)).size,30);
assert.deepEqual(Object.keys(readings).sort(),[...byId.keys()].sort());
const codes=profiles.map(p=>p.townCode).sort();
assert.deepEqual(Object.keys(details).sort(),codes);
assert.deepEqual(Object.keys(motifs).sort(),codes);
assert.deepEqual(readdirSync('src/roots/paintings').filter(f=>f.endsWith('.webp')).sort(),codes.map(code=>code+'.webp').sort());
for(const code of codes){
  const image=readFileSync('src/roots/paintings/'+code+'.webp');
  assert.equal(image.toString('ascii',8,12),'WEBP',code);
  assert.ok(image.length>10000,code);
  assert.ok(posterDetail(code).length<=32 && posterDetail(code).length>5,code);
  assertNoStaleWording(JSON.stringify(details[code])+motifs[code][0],code);
}
for(const p of profiles){
  const geo=byId.get(p.geoId), note=readings[p.geoId];
  assert.ok(geo,p.geoId);
  assert.equal(geo.name,p.name);
  assert.equal(tags[geo.kind],p.category);
  assert.equal(note.townCode,p.townCode);
  assert.ok(note.title && note.passage && note.keywords.length && note.question && note.sources.length,p.name);
  for (const [label,href] of note.sources) assert.ok(label && new URL(href).protocol==='https:',p.name);
  assertNoStaleWording(JSON.stringify(note)+p.welcomeSubtitle,p.name);
}
for (const entry of sharedNames){
  assert.equal(new Set(entry.places).size,entry.places.length);
  for(const id of entry.places) assert.ok(byId.has(id),id);
  assert.ok(entry.ref[0] && /^(https:\/\/|#)/.test(entry.ref[1]));
}
for (const [key,codes] of Object.entries({
  沭城镇:['shucheng','mengxi','nanhu','qixiong','shizi','zhangji'],南关乡:['shucheng','nanhu'],
  十字街:['shucheng'],十字桥:['shizi'],九孔闸:['shucheng'],'25 孔沭阳闸':['shizi'],
  小胡庄:['tanggou'],胡家花园:['xinhe'],八庙:['zhangji'],花厅:['longmiao'],
  汉坊:['longmiao','zhaxia'],马厂:['machang','gengxu'],仲湾:['qixiong','longmiao'],
  周集:['tanggou','liuji'],张圩:['qianji','shizi'],黄军营:['nanhu','shizi'],尚武乡:['xinhe','yanji'],
  西周集村:['liuji'],厚丘县:['sangxu'],建陵镇:['shucheng'],仲湾村:['longmiao']
})){
  assert.deepEqual(sharedMatch(key).flatMap(s=>s.places.map(id=>readings[id].townCode)).sort(),codes.sort(),key);
}
for(const [key,id] of Object.entries({周圈村:'xinhe',朝牌:'yanji',万北:'xianguan',阴平乡:'tongyang',厚邱村:'sangxu',厚丘:'sangxu'})){
  assert.deepEqual(Object.keys(readings).filter(geo=>matchKeyword(geo,key)),['geo_town_'+id]);
}
assert.equal(byId.get('geo_town_sangxu')?.linkedSiteId,'site_houqiu');
assert.equal(byId.get('geo_town_tongyang')?.linkedSiteId,'site_yinping');
assert.notEqual(byId.get('geo_town_xianguan')?.linkedSiteId,'site_houqiu');
assert.ok(!TOWN_ROOT_PROFILES.some(p=>p.id==='zhaxia' && p.focusSiteId==='site_houqiu'));
const audio = new Map(NARRATION_ITEMS.map(x=>[x.id,x.file]));
const texts=json('scripts/narration-items.json');
assert.equal(audio.size,texts.length);
for(const item of texts){
  assert.equal(item.file,audio.get(item.id));
  assert.ok(existsSync(resolve('public',item.file.slice(1))),item.file);
  assert.doesNotMatch(item.text,/嘉靖进士胡琏|新沂河后因河得名|颜集亦以周圈花卉|桑墟镇，东南水乡|扎下镇，花木重镇 · 厚丘故城/);
}
console.log('30 个镇街，'+sharedNames.length+' 条地名提示，'+audio.size+' 条讲解已核对。');
