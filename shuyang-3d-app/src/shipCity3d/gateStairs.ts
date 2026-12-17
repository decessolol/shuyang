import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Local +Z points out of the city. These dimensions match the existing GLB
// landings, not historical measurements. Leave the towers and arches intact.
const gates = [
  { x:-8.05, z:199.90, dir:0, inner:11.55, outer:15.1, rear:5.48, landing:8.10, rise:6.18 },
  { x:324.81, z:99.45, dir:0, inner:8.05, outer:10.96, rear:4.58, landing:7.20, rise:5.00 },
  { x:621.75, z:59.32, dir:1, inner:11.55, outer:15.1, rear:5.2, landing:7.89, rise:5.92 },
  { x:-649.30, z:59.32, dir:-1, inner:11.55, outer:15.1, rear:5.2, landing:7.84, rise:5.92 },
];

type Gate = typeof gates[number];

// Lower stair blocks and their stone caps are baked into two city-wide meshes.
// Remove only triangles wholly inside a flight, before spatial batching.
function removeFlight(g: THREE.BufferGeometry, gate: Gate) {
  const ids = g.index;
  if (!ids) return 0;
  const p = g.getAttribute('position');
  const side = new Int8Array(p.count);
  for(let i=0;i<p.count;i++) {
    const dx=p.getX(i)-gate.x, dz=p.getZ(i)-gate.z;
    const u=gate.dir ? -gate.dir*dz : dx;
    const v=gate.dir ? gate.dir*dx : dz;
    if (Math.abs(u)>=gate.inner && Math.abs(u)<=gate.outer &&
        v>=-gate.rear && v<=4 && p.getY(i)<=gate.rise+.06) side[i]=Math.sign(u);
  }
  const keep:number[]=[];
  for(let i=0;i<ids.count;i+=3) {
    const a=ids.getX(i), b=ids.getX(i+1), c=ids.getX(i+2);
    if(side[a] && side[a]===side[b] && side[a]===side[c]) continue;
    keep.push(a,b,c);
  }
  if(keep.length!==ids.count) g.setIndex(keep);
  return (ids.count-keep.length)/3;
}

export function restoreGateStairs(root: THREE.Object3D) {
  const brick=root.getObjectByName('LM_brick'), stone=root.getObjectByName('LM_stone');
  if(!(brick instanceof THREE.Mesh) || !(stone instanceof THREE.Mesh)) return;
  const masonry:THREE.BufferGeometry[]=[], caps:THREE.BufferGeometry[]=[];
  for (const gate of gates) {
    const oldBrick=brick.geometry.index, oldStone=stone.geometry.index;
    const blocks=removeFlight(brick.geometry,gate), slabs=removeFlight(stone.geometry,gate);
    // Skip unrelated future exports rather than cutting into a different gate.
    if(blocks<180 || slabs<180 || blocks>300 || slabs>300) {
      brick.geometry.setIndex(oldBrick);
      stone.geometry.setIndex(oldStone);
      continue;
    }
    for (const sign of [-1,1]) {
      const box=(parts:THREE.BufferGeometry[],center:number,z:number,width:number,depth:number,base:number,top:number)=>{
        const g=new THREE.BoxGeometry(width,top-base,depth);
        const uv=g.getAttribute('uv'), p=g.getAttribute('position'), n=g.getAttribute('normal');
        for(let i=0;i<p.count;i++) {
          const u=Math.abs(n.getX(i))>.5 ? p.getZ(i)+z : p.getX(i)+sign*center;
          const v=Math.abs(n.getY(i))>.5 ? p.getZ(i)+z : p.getY(i)+.5*(top+base);
          uv.setXY(i,u/1.25,v/1.25);
        }
        g.translate(sign*center,(base+top)/2,z);
        g.rotateY(gate.dir*Math.PI/2);
        g.translate(gate.x,0,gate.z);
        parts.push(g);
      };
      // Close the old exterior stairwell between the tower and the wall end.
      const end=gate.x===324.81 ? 13.95 : gate.dir ? 16.2 : 15.6;
      const start=gate.inner-.42, wallTop=Math.min(5.76,gate.rise+.32);
      box(masonry,(start+end)/2,-.45,end-start,8.8,-.08,wallTop);
      box(caps,(start+end)/2,-.45,end-start+.05,8.84,wallTop,wallTop+.10);
      const steps=Math.ceil(gate.rise/.195), tread=.3;
      const center=(gate.inner+gate.outer)/2, width=gate.outer-gate.inner-.32;
      // A stone edging follows both sides of the run and ends at the landing.
      const run=(steps-1)*tread;
      for (const edge of [-1,1]) {
        const trim=new THREE.BoxGeometry(.16,.21,Math.hypot(run,gate.rise));
        trim.rotateX(-Math.atan2(gate.rise,run));
        trim.translate(sign*center+edge*(width/2-.045),gate.rise/2+.15,-gate.landing-run/2);
        trim.rotateY(gate.dir*Math.PI/2);
        trim.translate(gate.x,0,gate.z);
        caps.push(trim);
      }
      for(let i=1;i<steps;i++) {
        const z=-gate.landing-(steps-i-.5)*tread;
        const y=gate.rise*i/steps;
        box(masonry,center,z,width,tread,-.04,y-.066);
        box(caps,center,z,width+.055,tread+.02,y-.066,y);
      }
    }
  }
  for (const [pieces, source, name] of [[masonry,brick,'LM_brick_gate_stair'],[caps,stone,'LM_stone_gate_stair']] as const) {
    if (!pieces.length) continue;
    const mat=source.material.clone() as THREE.MeshStandardMaterial;
    mat.vertexColors=false;
    const mesh=new THREE.Mesh(mergeGeometries(pieces),mat);
    mesh.name=name;
    root.add(mesh);
    for (const piece of pieces) piece.dispose();
  }
}
