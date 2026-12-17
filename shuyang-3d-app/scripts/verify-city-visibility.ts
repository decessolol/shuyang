import { strict as assert } from 'node:assert';
import * as THREE from 'three';
import { CityVisibility } from '../src/shipCity3d/cityVisibility';
import { V22LodStreamingController } from '../src/shipCity3d/v22LodStreaming';
import { FramePacing } from '../src/shipCity3d/framePacing';
import { syncUpgradedWalkingPeople, type UpgradedWalkerGroup } from '../src/shipCity3d/charactersAndEcology';

const culling = new CityVisibility();
const cam = new THREE.PerspectiveCamera(50,1,.1,500);
const g = new THREE.BufferGeometry();
// Two distant buildings and one triangle crossing into view from the right.
g.setAttribute('position', new THREE.Float32BufferAttribute([
  -1,0,-10, 1,0,-10, 0,1,-10,
  99,0,-10,101,0,-10,100,1,-10,
  0,0,-10, 258,0,-10, 261,1,-10,
],3));
const ids = Array.from({length: 1100},()=>[0,1,2,3,4,5,6,7,8]).flat();
g.setIndex(ids);
const roof = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
roof.castShadow = true;
culling.addLandmark(roof);
const geom = new THREE.BoxGeometry();
const mats = new THREE.InstancedMesh(geom, new THREE.MeshBasicMaterial(), 3);
const seed = new THREE.InstancedBufferAttribute(new Float32Array([7,8,9]),1);
geom.setAttribute('seed', seed);
for (let i = 0; i < 3; i++) {
  mats.setMatrixAt(i, new THREE.Matrix4().makeTranslation(i * 100,0,-10));
  mats.setColorAt(i, new THREE.Color().setRGB(.1*i,0,0));
}
const hidden = new Uint8Array(3);
culling.addInstances(mats,hidden);
culling.update(cam,0);
assert.equal(g.drawRange.count,6600);
assert.ok(Array.from(g.index!.array.slice(0,6600)).every(i=>i<3 || i>=6));
assert.equal(mats.count,1);
assert.equal(seed.array[0],7);
const version = mats.instanceMatrix.version;
culling.update(cam,0);
assert.equal(mats.instanceMatrix.version,version);
// A light viewing the distant building needs its caster during the shadow pass.
const sun = new THREE.DirectionalLight();
sun.position.set(100,0,0); sun.target.position.set(100,0,-10);
culling.update(cam,0,sun);
assert.equal(g.drawRange.count,9900);
culling.update(cam,0);
assert.equal(g.drawRange.count,6600);
cam.position.x = 100;
culling.update(cam,0);
assert.equal(mats.count,1);
assert.equal(seed.array[0],8);
assert.equal(mats.instanceMatrix.array[12],100);
assert.ok(Math.abs(mats.instanceColor!.array[0]-.1)<.001);
hidden[1] = 1;
culling.update(cam,1);
assert.equal(mats.count,0);
cam.position.x = 0;
hidden[1] = 0;
culling.update(cam,2);
assert.equal(seed.array[0],7);
cam.lookAt(0,0,10);
culling.update(cam,2);
assert.equal(mats.count,0);
assert.equal(g.drawRange.count,0);
cam.lookAt(0,0,-10);
culling.update(cam,2);
assert.equal(mats.count,1);
assert.equal(g.drawRange.count,6600);

const groups = {
  residentialGroup: new THREE.Group(), treesGroup: new THREE.Group(),
  lanternsGroup: new THREE.Group(), staticLivingGroup: new THREE.Group(),
  livingGroup: new THREE.Group(), crenellationsGroup: new THREE.Group(),
};
const layers = { residential:true, trees:true, lanterns:true, crenellations:true };
const market = new THREE.Group();
market.visible = false;
market.userData.marketBounds = new THREE.Box3(new THREE.Vector3(-19,0,91),new THREE.Vector3(3,6,165));
groups.residentialGroup.add(market);
const lod = new V22LodStreamingController(false);
let elapsed = 0;
function descend(y:number,z:number,flight=true) {
  cam.position.set(-8,y,z);
  return lod.update(elapsed+=.2,cam,new THREE.Vector3(-8,0,z-30),groups,layers,[],false,flight);
}
assert.equal(descend(550,1000),'LOD2');
assert.equal(descend(146,188),'LOD1');
assert.equal(descend(64,184),'LOD0');
assert.equal(market.visible,false);
descend(17,266,false);
assert.equal(market.visible,false);
descend(3,147,false);
assert.equal(market.visible,true);
layers.residential = false;
descend(3,147,false);
assert.equal(market.visible,false);

const actor = new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),2);
const group: UpgradedWalkerGroup = {
  slot:0, stride:1, count:2, selected:new Int32Array(2).fill(-1),
  chosen:new Int32Array(2), scores:new Float32Array(2), meshes:[actor],
  buf:new Float32Array(32), phaseBuf:new Float32Array(2), ampBuf:new Float32Array(2),
  phaseAttrs:[],ampAttrs:[],
};
const people = new Float32Array(4*16);
for (const [i,x] of [90,2,80,4].entries()) new THREE.Matrix4().makeTranslation(x,0,-5).toArray(people,i*16);
const feet:number[] = [];
function walk(x:number) {
  feet.length=0;
  syncUpgradedWalkingPeople([group],people,new Float32Array([0,1,2,3]),new Float32Array(4),4,
    new THREE.Vector3(x,0,-5), px=>feet.push(px));
  assert.equal(actor.count,feet.length);
  assert.deepEqual(feet,[actor.instanceMatrix.array[12],actor.instanceMatrix.array[28]]);
}
walk(0);
assert.deepEqual(feet,[2,4]);
assert.deepEqual(Array.from(group.phaseBuf),[1,3]);
walk(100);
assert.deepEqual(feet,[90,80]);

for (const hz of [60,90,120,144]) {
  const pacing = new FramePacing();
  let count=0;
  for(let i=0;i<hz*4;i++) if (pacing.shouldDraw(i*1000/hz,true)) count++;
  assert.ok(Math.abs(count-120)<=1);
  assert.ok(pacing.shouldDraw(5000,false));
}
const adaptive = new FramePacing();
for (let t=1;t<=4400;t+=50) adaptive.sample(t);
assert.equal(adaptive.ratio,.85);
for (let t=4401;t<13500;t+=16) adaptive.sample(t);
assert.equal(adaptive.ratio,1);
console.log('City visibility, off-screen shadows, LOD masks, walker selection and frame pacing passed.');
