import { strict as assert } from 'node:assert';
import * as THREE from 'three';
import { MAP_W, MAP_H, imprintYards, makeGroundWear } from '../src/shipCity3d/groundWear';
import { linkFarmsteads, loosenHamlets, homesteadSites } from '../src/shipCity3d/hamlets';
import { RoofClearance } from '../src/shipCity3d/roofClearance';
import type { TransformTuple } from '../src/shipCity3d/archAndLandscape';
import { FEATURED_CAMERA_PRESET_IDS } from '../src/shipCity3d/types';

for(const key of ['village','marketDetail','hamlet'] as const) assert(FEATURED_CAMERA_PRESET_IDS.includes(key));
function layout() {
  const land=new THREE.Group();
  const lane=new THREE.Mesh(new THREE.PlaneGeometry(6,150).rotateX(-Math.PI/2));
  lane.position.set(15,0,423);
  lane.name='TW_road_dirt';
  land.add(lane);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(9,19).rotateX(-Math.PI/2));
  water.position.set(71,.08,411);
  water.name='LM_water';land.add(water);
  const wear=makeGroundWear(land);
  const rows:TransformTuple[]=[];
  for(let i=0;i<9;i++) for(let j=0;j<6;j++) rows.push([i*15,0,380+j*15,0,1]);
  const protectedSites:TransformTuple[]=[[3,0,40,0,1],[799,0,96,0,1]];
  const bucket=new Map([['VAR_rural_tile_barn',[...rows,...protectedSites]],['VAR_shop_gallery_stilt',[[100,0,400,0,1] as TransformTuple]]]);
  const originals=rows.map(t=>[t[0],t[2]]);
  const {adjusted,clearings,clusters}=loosenHamlets(bucket,wear);
  const placed=bucket.get('VAR_rural_tile_barn')!;
  assert(placed.length+clearings.length===rows.length+2 && adjusted>0 && clearings.length>0);
  assert.deepEqual(placed.slice(-2),[[3,0,40,0,1],[799,0,96,0,1]]);
  assert.deepEqual(bucket.get('VAR_shop_gallery_stilt'),[[100,0,400,0,1]]);
  for(let j=0;j<6;j++)assert(placed.some(([x,,z])=>x===15 && z===380+j*15));
  const moved=placed.filter(([x,,z])=>z>340 && !originals.some(([a,b])=>x===a && z===b));
  assert(clusters>=1 && moved.length===adjusted);
  for(const [x,,z] of moved) {
    assert(Math.abs(x-15)>7);
    assert(Math.abs(x-71)>9 || Math.abs(z-411)>14);
    for(const [u,,v] of placed) if(x!==u || z!==v) assert(Math.hypot(x-u,z-v)>9);
  }
  const lots=placed.map(([x,,z,yaw])=>({x,z,w:7,d:6,yaw}));
  imprintYards(wear,lots);
  const {paths,walks}=linkFarmsteads(wear,lots);
  assert(paths>0 && walks.length>0);
  const garden=homesteadSites(wear,lots,clearings);
  const road=(x:number,z:number)=>wear.image.data![2*((Math.floor(z)+MAP_H/2)*MAP_W+Math.floor(x)+MAP_W/2)];
  for(const line of walks) for(const [x,z] of line) {
    assert.equal(road(x,z),0);
    for(const p of lots) {
      const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
      assert(Math.abs(dx*c-dz*s)>p.w*.5-.2 || Math.abs(dx*s+dz*c)>p.d*.5-.2);
    }
  }
  for(const list of Object.values(garden)) for(const [x,,z] of list) assert.equal(road(x,z),0);
  wear.dispose();
  return {placed,walks,garden};
}
assert.deepEqual(layout(),layout());

const roof=new THREE.InstancedMesh(new THREE.BoxGeometry(4,.3,6),new THREE.MeshBasicMaterial(),2);
roof.setMatrixAt(0,new THREE.Matrix4().makeTranslation(5,4,0));
roof.setMatrixAt(1,new THREE.Matrix4().makeRotationY(.47).setPosition(-6,6,0));
const clearance=new RoofClearance();
clearance.add(roof);
roof.count=0;
roof.instanceMatrix.array.fill(0);
assert(clearance.floorAt(5,0)>4);
assert(clearance.floorAt(-6,0)>6);
assert.equal(clearance.floorAt(0,0),0);
assert(clearance.minimumEye(new THREE.Vector3(4,2,0),new THREE.Vector3(6,1,0))>4.8);
clearance.clear();
assert.equal(clearance.floorAt(5,0),0);
console.log('Village lots, fixed sites, path/road separation, deterministic work yards and camera clearance passed.');
