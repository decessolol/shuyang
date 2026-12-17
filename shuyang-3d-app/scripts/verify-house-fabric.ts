import { strict as assert } from 'node:assert';
import * as THREE from 'three';
import { mountArchVariants1766 } from '../src/shipCity3d/archAndLandscape';
import { fabricFor } from '../src/shipCity3d/houseFabric';
import { CityVisibility } from '../src/shipCity3d/cityVisibility';
import { makeGroundWear, imprintYards, MAP_H, MAP_W } from '../src/shipCity3d/groundWear';

// The road mask follows transformed triangles. An interior diagonal and
// overlapping streets must not create additional verges.
const streets=new THREE.Group();
for(const [w,d] of [[18,4],[4,14]]) {
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2));
  plane.name=w===18 ? 'TW_road_cobble_inset' : 'LM_road_stone';
  streets.add(plane);
}
streets.position.set(55,0,-70);
const mask=makeGroundWear(streets);
const at=(x:number,z:number,ch=0)=>mask.image.data![2*((z+MAP_H/2)*MAP_W+x+MAP_W/2)+ch];
for(let x=46;x<64;x++) for(let z=-77;z<-63;z++)
  assert.equal(at(x,z), x>=53&&x<57 || z>=-72&&z<-68 ? 255 : 0);
imprintYards(mask,[{x:55,z:-70,yaw:Math.PI/2,w:6,d:8}]);
assert.equal(at(55,-70,1),255);
assert.equal(at(55,-70),255);
assert(at(61,-70,1)>at(48,-70,1));
mask.dispose();

assert.equal(fabricFor('VAR_rural_thatch_hut',.99,true),5);
assert.equal(fabricFor('VAR_rural_tile_barn',.89,true),10);
assert.equal(fabricFor('VAR_shop_brick_corner',.04,false),7);
const kit=new THREE.Group(),parent=new THREE.Group(), visibility=new CityVisibility();
kit.name='VAR_rural_thatch_hut';
function part(name:string,w:number,h:number,d:number,x:number,y:number,z:number) {
  const m=new THREE.MeshStandardMaterial({name:'M_City_'+name});
  kit.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d).translate(x,y,z),m));
}
part('RammedAdobe',6,2.6,4,0,1.3,0);
part('ThatchRoof',7,.23,5,0,2.72,0);
part('WoodAged',1,2,.07,0,1,2);
part('WarmWindow',.72,.64,.05,-1.7,1.48,2);
part('WarmWindow',.72,.64,.05,1.7,1.48,2);
const chunks=mountArchVariants1766(kit,new Map([[kit.name,[[0,0,0,0,1],[170,0,0,0,1]]]]),
  parent,false,undefined,{uTime:{value:0},uWetness:{value:0}},false,visibility);
const shells=parent.children.filter((x):x is THREE.InstancedMesh=>x instanceof THREE.InstancedMesh);
assert.equal(shells.length,1);
const house=shells[0], g=house.geometry;
assert.equal(house.name,'Fabric_'+kit.name);
const parts=g.getAttribute('aPart'),roles=new Map<number,number>();
assert(g.index && g.index.count>parts.count);
for(let i=0;i<g.index.count;i++) {
  const role=parts.getX(g.index.getX(i));
  roles.set(role,(roles.get(role)||0)+1);
}
assert(roles.has(0)&&roles.has(2)&&roles.has(8)&&roles.has(9));
assert(roles.has(14));
assert.equal(g.getAttribute('aSashUV').count,parts.count);
assert.equal(roles.get(9),12); // two openings, one quad each
const camera=new THREE.PerspectiveCamera(53,1,.12,1500);
for(let step=0;step<32;step++) {
  const angle=step*Math.PI/16, d=12+Math.abs(Math.sin(angle))*340;
  camera.position.set(d*Math.sin(angle),.2*d,d*Math.cos(angle));
  camera.lookAt(0,1,0);
  const fine=step%2===0;
  if(fine) chunks[0].ensureLod0!();
  chunks[0].lod0Group.visible=fine;
  chunks[0].setLod2Visible?.(!fine);
  visibility.update(camera,step);
  assert(house.visible && house.count>=1);
  assert.equal(house.geometry,g);
  assert.equal(g.getAttribute('aSurfaceRole').getX(0),5);
  assert.equal(house.instanceMatrix.array[15],1);
  assert.equal(g.getAttribute('aPart'),parts);
}
console.log('Road unions, yard falloff, opaque boards, sash openings and permanent house geometry passed.');

// Zoom through both simplification thresholds. Verify exact source indices
// on the way back and stable instance attributes at each range.
const originalIndex=g.index.array.slice(), material=house.material;
const originalSurface=g.getAttribute('aSurfaceRole');
const originalSeed=g.getAttribute('aVariationSeed').getX(0);
const sample=(height:number)=>{
  camera.far=2600;
  camera.position.set(0,height,12);
  camera.lookAt(0,1,0);camera.updateProjectionMatrix();
  visibility.update(camera,99);
  assert(house.count>=1);
  assert.equal(house.material,material);
  assert.equal(g.getAttribute('aSurfaceRole'),originalSurface);
  assert.equal(g.getAttribute('aVariationSeed').getX(0),originalSeed);
  assert.deepEqual(g.index!.array,originalIndex);
  assert.equal(g.drawRange.count%3,0);
  const roleSet=new Set<number>();
  for(let i=0;i<g.drawRange.count;i++) roleSet.add(parts.getX(g.index!.getX(i)));
  assert(roleSet.has(0) && roleSet.has(2));
  return g.drawRange.count;
};
const full=sample(12),mid=sample(280),far=sample(960);
assert(far>0 && far<=mid && mid<full);
assert.equal(sample(12),full);
visibility.setViewportHeight(2160);
assert.equal(sample(280),full);
console.log('Roof and wall envelope, pixel scale, full index restoration and stable finishes passed.');
