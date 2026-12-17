import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { CROSS_STREET, CITY_CAMERA_PRESETS, CITY_LANDMARKS, FEATURED_CAMERA_PRESET_IDS } from '../src/shipCity3d/types';
import { marketZ, buildStreetPlan } from '../src/shipCity3d/streetPlan';
import { traceLanes, layLanes } from '../src/shipCity3d/wallLanes';
import { marketGroups,marketWalks } from '../src/shipCity3d/marketCrowd';
import { marketRoof } from '../src/shipCity3d/marketRoofs';
import { roofVolumes } from '../src/shipCity3d/roofscape';
import { mountArchVariants1766, type TransformTuple } from '../src/shipCity3d/archAndLandscape';
import { CityVisibility } from '../src/shipCity3d/cityVisibility';

const model=JSON.parse(readFileSync(new URL('../public/models/ship_city/ship_city_instances.json',import.meta.url),'utf8'));
const {x,z}=CROSS_STREET;
assert.equal(marketZ(x),z);
const lm=CITY_LANDMARKS.find(item=>item.id==='lm_cross_street')!;
assert.deepEqual([lm.anchor[0],lm.anchor[2]],[x,z]);
assert.deepEqual(CITY_CAMERA_PRESETS.find(p=>p.id==='crossStreet')!.target,lm.cameraTarget);
for(const id of ['crossStreet','streetPlan'] as const) assert(FEATURED_CAMERA_PRESET_IDS.includes(id));
const paths=model.animated.paths;
for(const path of paths.slice(0,2)) {
  const i=path.findIndex(([px,pz]: number[])=>px===x && pz===z);
  assert(i>0 && i<path.length-1,'both primary streets must continue across the marker');
}
assert.equal(model.gates.length,4);
const wall:TransformTuple[]=model.instances.KIT_crenellation;
const before=JSON.stringify(wall);
const lanes=traceLanes(wall);
assert.equal(JSON.stringify(wall),before);
for(const lane of lanes) {
  const pts=lane.points;
  for(const [i,v] of pts.entries()){
    if(i) assert(v.distanceTo(pts[i-1])<2.1);
    assert(Number.isFinite(v.x+v.z));
    const side=wall.filter(p=>Math.abs(p[0]-v.x)<23);
    const top=Math.min(...side.map(p=>p[2])),bottom=Math.max(...side.map(p=>p[2]));
    assert(v.z>top+lane.width && v.z<bottom-lane.width,'street stays inside the city');
  }
}
const terrain=new THREE.Group();
function surface(name:string,y:number) {
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1480,640).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial());
  mesh.name=name;mesh.position.y=y;terrain.add(mesh);
  return mesh;
}
surface('TW_city_ground',0);
surface('TW_water',-1.35);
const sample=surface('TW_road_cobble',.09);
sample.geometry.scale(.001,1,.001);
layLanes(terrain,lanes);
const plan=buildStreetPlan(terrain,new THREE.Group());
const lots=new Map<string,TransformTuple[]>([['VAR_house_brick_lean',[[-8,0,-32,0,1]]]]);
const moved=plan.fit(lots,lanes);
assert.equal(moved.affected,1);
assert(moved.moved>0);
assert(roofVolumes('VAR_yard_brick_gate').length>=3);
for (const key of ['brick_corner','gallery_stilt','hip_tall','2story_narrow']) {
  const g=marketRoof('VAR_shop_'+key);
  assert(g.attributes.position.array.every(Number.isFinite));
  assert.equal(g.attributes.position.count,g.attributes.color.count);
}
const variant=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial());
variant.name='VAR_yard_u_shape';
variant.material.name='M_City_QingBrick';
const parent=new THREE.Group(), vis=new CityVisibility();
const chunks=mountArchVariants1766(variant,new Map([[variant.name,[[0,0,0,0,1]]]]),parent,false,undefined,undefined,false,vis);
const camera=new THREE.PerspectiveCamera(42,1,.5,8000);
const shells=parent.children.filter((n):n is THREE.InstancedMesh=>n instanceof THREE.InstancedMesh);
assert.equal(shells.length,2);
for(const [i,zoom] of [300,50,150,1050,1950,60,400].entries()){
  camera.position.set(0,zoom,zoom*.5);camera.lookAt(0,0,0);
  const near=zoom<100;
  if(near)chunks[0].ensureLod0!();
  chunks[0].lod0Group.visible=near;
  chunks[0].setLod2Visible!(!near);
  vis.update(camera,i);
  assert(shells.every(mesh=>mesh.count===(near?0:3)),'wings and hall must switch together');
}
for(const mobile of [true,false]) {
  const crowd=marketWalks(paths,mobile);
  assert(crowd.walkers.length>55);
  assert(crowd.walkers.every(([i,t,,offset])=> i>=paths.length && crowd.paths[i] && Math.abs(offset)>3.7 && t>0 && t<1));
  assert.deepEqual(crowd,marketWalks(paths,mobile));
}
assert(marketGroups().every(p=>Math.hypot(p.x-x,p.z-z)>8));
console.log('Crossing, wall clearances, shop geometry, street occupancy, near/far courtyards and market traffic passed.');
