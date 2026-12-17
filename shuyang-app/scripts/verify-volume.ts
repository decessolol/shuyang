import {strict as assert} from 'node:assert';
import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {ABOLISHED_TOWNSHIPS_POST1949} from '../src/data/canonicalFacts';
import {BUILTIN_TOWNSHIPS_GEOJSON} from '../src/data/shuyangTownshipsGeoJson';
import {NARRATION_ITEMS} from '../src/data/narrationManifest';
import {SHUYANG_BAJING} from '../src/data/bajingData';
import {HISTORICAL_STORYLINES} from '../src/data/storyTheaterData';
import {BOAT_CITY_WALL_1616, HISTORICAL_SITES, SHUYANG_ERAS} from '../src/data/shuyangData';
import {directions,gateIds,readerBack} from '../src/volume/navigation';

import { wallOnArt, artWidth, artHeight } from '../src/volume/shipPlate';

function asset(url:string) {
  assert.ok(url.startsWith('/') && !url.includes('..') && existsSync(resolve('public',url.slice(1))),url);
}
const manifest=new Map(NARRATION_ITEMS.map(a=>[a.id,a.file]));
function audio(id:string) {
  const url=manifest.get(id);
  assert.ok(url,'Missing narration '+id);
  asset(url);
}
assert.deepEqual([...gateIds].sort(),['gate_chenghui','gate_jukui','gate_xuanyi','gate_yingxun']);
assert.equal(new Set(gateIds.map(id=>directions[id].index)).size,4);
for(const id of gateIds){
  const g=directions[id],site=HISTORICAL_SITES[id];
  assert.equal(site.category,'gate');
  assert.ok(site.name.includes(g.name));
  assert.ok(BOAT_CITY_WALL_1616[g.index]?.every(Number.isFinite));
  assert.equal(id,'gate_'+g.preset);
  assert.equal(readerBack({mode:'city',id,origin:'',act:0})[0],'#wall/'+id);
  assert.equal(readerBack({mode:'debate',id,origin:'',act:0})[0],'#wall/'+id);
}
const today=new Set(BUILTIN_TOWNSHIPS_GEOJSON.features.map(f=>f.properties.id));
assert.equal(today.size,30);
for(const id of today) audio('township_'+id);
for(const old of ABOLISHED_TOWNSHIPS_POST1949) {
  assert.ok(old.successors.length>0 && old.successors.every(id=>today.has(id)),old.name);
  if(old.kind==='split') assert.ok(old.successors.length>1,old.name);
}
for(const scene of SHUYANG_BAJING){
  asset(scene.imageUrl);
  assert.ok(today.has(scene.townshipId));
  audio(scene.narrationId);
}
for(const story of HISTORICAL_STORYLINES) {
  asset(story.stageBg);
  for(const act of story.acts) audio('story_'+story.id+'_'+act.id);
}
for(const year of [1127,1911,2026]) assert.ok(SHUYANG_ERAS.some(era=>era.endYear===year));
asset('/assets/ship-city-scroll.webp');
const original=readFileSync('public/art/ship-city-scroll-original.png');
assert.equal(original.readUInt32BE(16),artWidth);
assert.equal(original.readUInt32BE(20),artHeight);
assert.equal(wallOnArt.length,BOAT_CITY_WALL_1616.length);
for(const [x,y] of wallOnArt) assert.ok(x>=0 && y>=0 && x<=artWidth && y<=artHeight);
const anchor=(id:keyof typeof directions)=>wallOnArt[directions[id].index];
assert.ok(anchor('gate_xuanyi')[0]<anchor('gate_yingxun')[0] && anchor('gate_yingxun')[0]<anchor('gate_jukui')[0] && anchor('gate_jukui')[0]<anchor('gate_chenghui')[0]);
assert.ok(Math.min(anchor('gate_yingxun')[1],anchor('gate_jukui')[1]) > Math.max(anchor('gate_chenghui')[1],anchor('gate_xuanyi')[1]));
asset('/kb-media/media/迎薰门/历史资料/D03_清嘉庆十六年沭阳古城图_640x496.jpg');
asset('/kb-media/media/迎薰门/正面实景/A08_正面雾景_1000x750.jpg');
const kb=readFileSync('public/data/shuyang_history_culture_kb.json','utf8');
assert.ok(kb.includes('以如船形，故無北門。'));
console.log('Volume OK:',gateIds.length,'gates,',today.size,'towns,',ABOLISHED_TOWNSHIPS_POST1949.length,'former names,',SHUYANG_BAJING.length,'scenes,',HISTORICAL_STORYLINES.length,'stories');
