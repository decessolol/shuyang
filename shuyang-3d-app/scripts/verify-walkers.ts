import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { restoreBridgeDecks, WalkSurface } from '../src/shipCity3d/walkSurface';

const data=readFileSync('public/models/ship_city/ship_city_characters_1766.glb');
const model=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
const roles=new Set<string>();
for(const node of model.nodes) {
  if(!node.name.startsWith('CHAR_N')) continue;
  roles.add(node.name);
  const prim=model.meshes[node.mesh].primitives[0];
  const points=model.accessors[prim.attributes.POSITION];
  assert(Math.abs(points.min[1])<.002, node.name+' sole origin');
  assert(prim.attributes.TEXCOORD_0!=null && model.materials[prim.material].pbrMetallicRoughness.baseColorTexture);
  // Guard against accidentally restoring the broken 360-triangle export.
  assert(model.accessors[prim.indices].count/3>1000, node.name+' lost surface detail');
}
assert.equal(roles.size,14);

const root=new THREE.Group();
function panel(name:string, z0:number, z1:number, y0:number, y1:number) {
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([
    -2,y0,z0, 2,y0,z0, -2,y1,z1, 2,y1,z1,
  ],3));
  g.setIndex([0,2,1,1,2,3]);
  const m=new THREE.Mesh(g);
  m.name=name;
  root.add(m);
  return m;
}
const deck=panel('TW_road_stone',-5,0,.11,1.537);
panel('TW_road_cobble',-5,5,.09,.09);
panel('TW_road_cobble_inset',2,4,.16,.16);
panel('TW_road_curbs',-5,5,1,1).visible=false;
panel('TW_bridges_refined',-5,5,2,2);
restoreBridgeDecks(root,[{cx:0,cz:0,width:4,length:10,archRise:.85,yaw:0}]);
const floor=new WalkSurface(root);
deck.geometry.setDrawRange(0,0);
assert(Math.abs(floor.height(0,-2.5)-.535)<1e-5);
assert(Math.abs(floor.footing(0,-2.5,0,1).dz-.17)<1e-5);
assert(Math.abs(floor.height(0,1)-.09)<1e-5);
assert(Math.abs(floor.height(0,3)-.16)<1e-5);
const step=floor.footing(0,1.6,0,1);
assert(step.y+.45*step.dz>=.16);
assert.equal(floor.height(50,50,.02),.02);
console.log('14 textured characters, sole origins, road overlap, edge contact and bridge slopes passed.');
