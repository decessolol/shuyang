// Run from shuyang-3d-app with node node_modules/tsx/dist/cli.mjs scripts/verify-near-props.ts
import { mountArchVariants1766, type TransformTuple } from '../src/shipCity3d/archAndLandscape';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { V22LodStreamingController } from '../src/shipCity3d/v22LodStreaming';

function fixture(mobile: boolean) {
  const lod = new V22LodStreamingController(mobile);
  const camera = new THREE.PerspectiveCamera();
  const groups = {
    residentialGroup: new THREE.Group(), treesGroup: new THREE.Group(),
    lanternsGroup: new THREE.Group(), staticLivingGroup: new THREE.Group(),
    livingGroup: new THREE.Group(), crenellationsGroup: new THREE.Group(),
  };
  const layers = { residential: true, trees: true, lanterns: true, crenellations: true };
  const make = () => {
    const geometry = new THREE.BoxGeometry();
    geometry.setAttribute('aVariationSeed', new THREE.InstancedBufferAttribute(new Float32Array([11,22,33]), 1));
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial(), 3);
    mesh.userData.__v22SmallProp = true;
    for (const [i,x] of [0,140,420].entries()) {
      mesh.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,0,0));
      mesh.setColorAt(i,new THREE.Color(i,0,0));
    }
    mesh.computeBoundingSphere();
    return mesh;
  };
  const home = make(), wall = make(), boat = make();
  delete boat.userData.__v22SmallProp;
  groups.residentialGroup.add(home,boat);
  groups.crenellationsGroup.add(wall);
  let time = 0;
  const move = (x: number, y = 10) => {
    camera.position.set(x,y,0);
    return lod.update(time += 0.2,camera,new THREE.Vector3(x,0,-30),groups,layers,[],false);
  };
  const expect = (mesh: THREE.InstancedMesh, ...indices: number[]) => {
    assert.equal(mesh.visible,indices.length > 0);
    assert.equal(mesh.count,indices.length);
    for (const [slot,i] of indices.entries()) {
      assert.equal(mesh.instanceMatrix.array[slot*16+12],[0,140,420][i]);
      assert.equal(mesh.instanceColor!.getX(slot),i);
      assert.equal(mesh.geometry.getAttribute('aVariationSeed').getX(slot),[11,22,33][i]);
    }
  };
  return {home, wall, boat, move, expect, layers};
}

const {home,wall,boat,move,expect,layers} = fixture(false);
assert.equal(move(0,680),'LOD2');
assert(!home.visible && !wall.visible);
assert.equal(move(0),'LOD0');
expect(home,0,1);
expect(wall,0,1);
const version = home.instanceMatrix.version;
move(-55); // 195 m to the second prop, within the exit band
expect(home,0,1);
assert.equal(home.instanceMatrix.version,version);
move(-65);
expect(home,0);
move(-55); // do not flicker back on at 195 m
expect(home,0);
move(400);
expect(home,2);
expect(wall,2);
move(1000);
expect(home);
expect(wall);
expect(boat,0,1,2);
layers.crenellations = false;
move(0);
assert(!wall.visible);
expect(home,0,1);
layers.crenellations = true;
move(0);
expect(wall,0,1);
const mobile = fixture(true);
mobile.move(0);
mobile.expect(mobile.home,0);
mobile.move(135);
mobile.expect(mobile.home,0,1);
console.log('Near props OK: distance, hysteresis, layer visibility, restoration, transform, tint, seed and mobile radius.');

// Do not allocate the entire town on startup. Revisit a chunk after eviction and
// verify that the per-house geometry and the paired LOD2 visibility still agree.
const variant = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
variant.name = 'VAR_house_test';
variant.material.name = 'M_City_Brick';
const houses: TransformTuple[] = [];
for (let i=0; i<22; i++) {
  houses.push([i*168,0,0,0,1],[i*168+4,0,0,0,1]);
}
const parent = new THREE.Group();
const chunks = mountArchVariants1766(variant, new Map([[variant.name, houses]]), parent, false, undefined,
  { uTime: {value: 0}, uWetness: {value: 0} });
assert.equal(chunks.length,22);
assert(chunks.every(c=>c.lod0Group.children.length===0));
const shells = parent.children.filter((x): x is THREE.InstancedMesh => x instanceof THREE.InstancedMesh);
assert.equal(shells.length,2);
const first = chunks[0];
first.ensureLod0!();
assert.equal(first.lod0Group.children.length,1);
const original = (first.lod0Group.children[0] as THREE.Mesh).geometry;
assert.equal(original.index!.count,72);
const attributes = ['position','normal','uv','aWallColor','aRoofColor','aVertexAO','aVariationSeed'];
const before = attributes.map(name => original.getAttribute(name).array.slice());
let disposed = false;
original.addEventListener('dispose',()=>{disposed=true;});
first.setLod2Visible!(false);
assert(shells.every(x=>x.instanceMatrix.array[15]===0 && x.instanceMatrix.array[31]===0));
first.setLod2Visible!(true);
assert(shells.every(x=>x.instanceMatrix.array[15]===1 && x.instanceMatrix.array[31]===1));
for (const c of chunks.slice(1)) c.ensureLod0!();
assert(disposed);
assert(chunks.filter(c=>c.lod0Group.children.length).length<=16);
first.ensureLod0!();
const rebuilt = (first.lod0Group.children[0] as THREE.Mesh).geometry;
attributes.forEach((name,i) => assert.deepEqual(rebuilt.getAttribute(name).array,before[i],name));
console.log('Chunk cache OK: lazy build, merge, LOD2 switching, eviction and deterministic rebuild.');
