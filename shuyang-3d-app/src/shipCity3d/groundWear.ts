import * as THREE from 'three';
import type { Plot } from './streetPlan';

// A metre per texel, RG8. The union of road triangles removes the interior
// edges at junctions. Green stores the ground worn by occupied lots.
export const MAP_W=4096, MAP_H=1280;
// Detached from the shader channels. Keep historic structures and water out
// of the layout solver without painting them as roads. Release after siting.
const exclusions=new WeakMap<Uint8Array,Uint8Array>();
export function siteExclusions(data:Uint8Array) {return exclusions.get(data);}
export function releaseExclusions(data:Uint8Array) {exclusions.delete(data);}
export function makeGroundWear(...groups:THREE.Object3D[]) {
  const data=new Uint8Array(MAP_W*MAP_H*2);
  const reserved=new Uint8Array(MAP_W*MAP_H);
  exclusions.set(data,reserved);
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for (const group of groups) {
    group.updateWorldMatrix(true,true);
    group.traverse(node=>{
      if(!(node instanceof THREE.Mesh)) return;
      const road=/^(TW|LM)_road_(dirt|stone|cobble)/.test(node.name);
      if(!road && !/^(LM_|TW_(rammed_earth|brick|bridges|stone))/.test(node.name)) return;
      const p=node.geometry.getAttribute('position'), ix=node.geometry.index?.array;
      const point=(v:THREE.Vector3,i:number)=>v.fromBufferAttribute(p,ix?ix[i]:i).applyMatrix4(node.matrixWorld);
      for(let i=0;i<(ix?.length ?? p.count);i+=3) {
        point(a,i);point(b,i+1);point(c,i+2);
        if(!road && Math.max(a.y,b.y,c.y)<-.05) continue;
        const u=b.x-a.x, v=b.z-a.z, s=c.x-a.x, t=c.z-a.z;
        const det=u*t-v*s;
        if(Math.abs(det)<1e-6) continue;
        const left=Math.max(-MAP_W/2,Math.floor(Math.min(a.x,b.x,c.x)));
        const right=Math.min(MAP_W/2,Math.ceil(Math.max(a.x,b.x,c.x)));
        const start=Math.max(-MAP_H/2,Math.floor(Math.min(a.z,b.z,c.z)));
        const end=Math.min(MAP_H/2,Math.ceil(Math.max(a.z,b.z,c.z)));
        for(let z=start;z<end;z++) for(let x=left;x<right;x++) {
          const dx=x+.5-a.x,dz=z+.5-a.z;
          const m=(dx*t-dz*s)/det,n=(u*dz-v*dx)/det;
          if(m>=-1e-6 && n>=-1e-6 && m+n<=1.000001) {
            const index=(z+MAP_H/2)*MAP_W+x+MAP_W/2;
            if(road) data[2*index]=255;
            else reserved[index]=1;
          }
        }
      }
    });
  }
  const tex=new THREE.DataTexture(data,MAP_W,MAP_H,THREE.RGFormat);
  tex.name='GroundWear';
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

export function imprintYards(tex:THREE.DataTexture, plots:Plot[]) {
  const data=tex.image.data as Uint8Array;
  for(const p of plots) {
    const co=Math.cos(p.yaw),si=Math.sin(p.yaw);
    const radius=Math.ceil(Math.hypot(p.d,p.w)*.5+5);
    for(let z=Math.floor(p.z-radius);z<=p.z+radius;z++) for(let x=Math.floor(p.x-radius);x<=p.x+radius;x++) {
      if(x < -MAP_W/2 || x>=MAP_W/2 || z < -MAP_H/2 || z>=MAP_H/2) continue;
      const dx=x+.5-p.x,dz=z+.5-p.z;
      const s=Math.abs(dx*co-dz*si),t=dx*si+dz*co;
      const side=Math.max(0,s-p.w*.5);
      const front=Math.max(0,Math.abs(t)-p.d*.5-(t>0?Math.max(0,2.6-.52*s):.1));
      const wear=1.-THREE.MathUtils.smoothstep(Math.hypot(side,front),.45,3.4);
      const idx=2*((z+MAP_H/2)*MAP_W+x+MAP_W/2)+1;
      data[idx]=Math.max(data[idx],Math.round(wear*255));
    }
  }
  tex.needsUpdate=true;
}
