import * as THREE from 'three';
import type { CityVisibility } from './cityVisibility';
import { shopFrame } from './marketRoofs';
import type { Plot } from './streetPlan';

type Volume = [number,number,number,number,number,number?];

// Local coordinates in each architectural kit, including the open space
// between its wings. All pieces of a house switch together with their owner.
// [offset across, offset toward front, width, depth, ridge, rotation]
export function roofVolumes(key: string): Volume[] {
  if (key.startsWith('VAR_yard_')) {
    const big = key.includes('grand'), entrance = key.includes('gate');
    const result: Volume[] = [
      [0,-2.92,10.8,5.36,big ? 7.57 : 5.78],
      [-3.86,2.22,5.8,3.12,4.48,Math.PI/2],
      [3.86,2.22,5.8,3.12,4.26,-Math.PI/2],
    ];
    if (entrance || big) result.push([0,4.32,4.64,2.15,3.22]);
    return result;
  }
  if (key.startsWith('VAR_shop_')) {
    const {half,center,mid,run,top}=shopFrame(key), width=2*half+.84;
    return [[center,mid,width,run*2+1.34,top+.38],[center,mid+run,width*.96,1.85,3.36]];
  }
  switch (key) {
    case 'VAR_house_brick_wing': return [[0,-.96,9.15,5.7,5.31],[-2.83,3.16,3.37,3.31,3.87,Math.PI/2]];
    case 'VAR_house_brick_step': return [[0,-1.6,8.6,5.62,5.4],[1.84,2.72,4.83,3.48,4.3]];
    case 'VAR_house_brick_long': return [[0,0,11.56,6.03,5.6]];
    case 'VAR_house_brick_2story': return [[0,0,8.62,6,7.54],[0,3.08,7.98,1.62,3.07]];
    case 'VAR_house_plaster_matou': return [[0,0,8.5,6.12,7.14]];
    case 'VAR_house_plaster_gable': return [[0,0,8.64,5.95,5.2],[-5.25,-.58,2.38,4.4,3.6]];
    case 'VAR_house_brick_lean': return [[0,0,8.57,6,5.35],[4.35,0,1.86,5.13,3.48]];
    case 'VAR_rural_adobe_yard': return [[0,-1.42,8.47,5.48,4.57],[2.62,2.72,2.82,3.28,3.29]];
    case 'VAR_rural_tile_barn': return [[0,0,7.88,5.7,4.55]];
    case 'VAR_rural_thatch_hut': return [[0,0,7.47,5.37,4.52]];
    case 'VAR_house_brick_simple': return [[0,0,8.92,5.93,5.1],[5.32,-.64,2.51,4.12,3.55]];
    default: return [[0,0,8.65,6.1,5.25]];
  }
}

// Shallow concave pitches, a raised ridge and a solid fascia at the drip
// line. Vertical gable ends belong to the wall material, not the tile shader.
export function roofTemplates() {
  type Point = [number,number,number];
  const walls:number[]=[], tiles:number[]=[];
  function face(a:number[],p:Point,q:Point,r:Point,s?:Point) {
    a.push(...p,...q,...r);
    if(s) a.push(...p,...r,...s);
  }
  for(const sign of [-1,1]) {
    const w=3.61*sign, d=2.84*sign;
    face(walls,[-w,-.09,d],[w,-.09,d],[w,3.086,d],[-w,3.086,d]);
    face(walls,[w,-.09,d],[w,-.09,-d],[w,3.086,-d],[w,3.086,d]);
    // The gable stops just inside the lower pitch.
    face(walls,[w,3.086,d],[w,3.086,-d],[w,3.30,-1.83],[w,3.30,1.83]);
    face(walls,[w,3.30,1.83],[w,3.30,-1.83],[w,4.23,0]);
    const slope = [[3.35,2.79,4],[3.35,2.96,4],[1.83,3.37,3.95],[.135,4.27,3.92],[.135,4.45,3.99]];
    for(let i=1;i<slope.length;i++){
      const [a,y,b]=slope[i-1], [c,h,f]=slope[i];
      face(tiles,[-b*sign,y,a*sign],[b*sign,y,a*sign],[f*sign,h,c*sign],[-f*sign,h,c*sign]);
    }
  }
  face(tiles,[-3.99,4.45,.135],[3.99,4.45,.135],[3.99,4.45,-.135],[-3.99,4.45,-.135]);
  function geometry(positions:number[]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));
    g.computeVertexNormals();
    return g;
  }
  return { wall: geometry(walls), roof: geometry(tiles) };
}

// Keep the same contact footprint when the detailed geometry is swapped in.
// Multiply the existing earth grain rather than covering it with a solid slab.
export function mountCourts(parent: THREE.Group, houses: Plot[], walls: Plot[], visibility: CityVisibility, textures: THREE.Texture[]) {
  const mat = new THREE.Matrix4();
  const rotation = new THREE.Quaternion(), up=new THREE.Vector3(0,1,0);
  const pos=new THREE.Vector3(), size=new THREE.Vector3();
  function place(mesh:THREE.InstancedMesh,i:number,p:Plot,w:number,h:number,d:number,y:number) {
    rotation.setFromAxisAngle(up,p.yaw);
    mesh.setMatrixAt(i,mat.compose(pos.set(p.x,y,p.z),rotation,size.set(w,h,d)));
  }
  function mount(mesh:THREE.InstancedMesh,name:string) {
    mesh.name=name;
    mesh.frustumCulled=false;
    parent.add(mesh);
    visibility.addInstances(mesh);
  }
  if (walls.length) {
    const wall=new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({color:0xbdb097}),walls.length);
    const cap=new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({color:0x3a4140}),walls.length);
    for (const [i,p] of walls.entries()) {
      place(wall,i,p,p.w,1.84,p.d,.91);
      place(cap,i,p,p.w+.16,.19,p.d+.24,1.9);
    }
    wall.receiveShadow=true;
    mount(wall,'CourtyardWalls');
    mount(cap,'CourtyardTiles');
  }
  if (!houses.length) return;
  const side=64, data=new Uint8Array(side*side*4);
  for(let j=0; j<side; j++) for(let i=0; i<side; i++) {
    const u=Math.max(0,Math.abs((i+.5)/side-.5)-.18), v=Math.max(0,Math.abs((j+.5)/side-.5)-.16);
    const q=4*(i+j*side);
    data[q]=data[q+1]=data[q+2]=0;
    data[q+3]=Math.round(135*(1-THREE.MathUtils.smoothstep(Math.hypot(u,v),.005,.32)));
  }
  const map=new THREE.DataTexture(data,side,side);
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipMapLinearFilter;
  map.needsUpdate=true;
  textures.push(map);
  const floor=new THREE.InstancedMesh(new THREE.PlaneGeometry().rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    houses.length);
  houses.forEach((p,i)=>place(floor,i,p,p.w+7,1,p.d+6,.045));
  mount(floor,'RoofContact');
}
