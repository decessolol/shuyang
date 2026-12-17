import * as THREE from 'three';
import type { BridgeSpanSpec } from './archAndLandscape';

// The old deck was quantized with the whole map (vertical steps of 1.43 m).
// Restore the deck profile before visibility batching and surface sampling.
export function restoreBridgeDecks(terrain: THREE.Object3D, spans: BridgeSpanSpec[]) {
  const road = terrain.getObjectByName('TW_road_stone');
  if (!(road instanceof THREE.Mesh)) return;
  const g = road.geometry as THREE.BufferGeometry;
  const p = g.getAttribute('position');
  for (const b of spans) {
    const sin = Math.sin(b.yaw), cos = Math.cos(b.yaw);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) - b.cx, z = p.getZ(i) - b.cz;
      const t = Math.abs(x*sin + z*cos) / b.length;
      if (t >= .5 || Math.abs(x*cos - z*sin) > b.width/2 + .95) continue;
      p.setY(i, .11 + b.archRise * Math.cos(t*Math.PI));
    }
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
}

type Patch = {
  x: number; z: number; y: number;
  ux: number; uz: number; vx: number; vz: number;
  dy1: number; dy2: number;
};
const cell = (v: number) => Math.floor(v/8);
const key = (x: number, z: number) => x*65536 + z;

// Cache the actual walkable triangles, independently of draw ranges and LOD.
// Bridge railings, roofs, walls, submerged foundations and hidden curbs are excluded.
export class WalkSurface {
  private cells = new Map<number, Patch[]>();
  constructor(...roots: THREE.Object3D[]) {
    const a = new THREE.Vector3(), b = a.clone(), c = a.clone();
    for (const root of roots) {
      root.updateWorldMatrix(true,true);
      root.traverseVisible(node => {
        if (!(node instanceof THREE.Mesh) ||
            !/^(TW_(earth|city_ground|shangsi_earth|road_(stone|cobble|cobble_inset|dirt))|LM_road_(stone|cobble))$/.test(node.name)) return;
        const g = node.geometry as THREE.BufferGeometry;
        const p = g.getAttribute('position'), ids = g.index;
        const point = (i:number, out:THREE.Vector3) =>
          out.fromBufferAttribute(p, ids ? ids.getX(i) : i).applyMatrix4(node.matrixWorld);
        for (let i=0; i<(ids?.count ?? p.count); i+=3) {
          point(i,a); point(i+1,b); point(i+2,c);
          const bx=b.x-a.x, bz=b.z-a.z, cx=c.x-a.x, cz=c.z-a.z;
          const det=bx*cz-bz*cx;
          if (Math.abs(det)<1e-7 || Math.max(a.y,b.y,c.y)<-.05) continue;
          const x0=cell(Math.min(a.x,b.x,c.x)), x1=cell(Math.max(a.x,b.x,c.x));
          const z0=cell(Math.min(a.z,b.z,c.z)), z1=cell(Math.max(a.z,b.z,c.z));
          const tri={ x:a.x,z:a.z,y:a.y,ux:cz/det,uz:-cx/det,vx:-bz/det,vz:bx/det,dy1:b.y-a.y,dy2:c.y-a.y };
          for(let x=x0;x<=x1;x++) for(let z=z0;z<=z1;z++) {
            const id=key(x,z);
            const items=this.cells.get(id);
            if (items) items.push(tri);
            else this.cells.set(id,[tri]);
          }
        }
      });
    }
  }

  height(x:number,z:number, fallback=0) {
    const patches=this.cells.get(key(cell(x),cell(z)));
    if (!patches) return fallback;
    let y=-Infinity;
    for(const p of patches) {
      const dx=x-p.x, dz=z-p.z;
      const u=p.ux*dx+p.uz*dz, v=p.vx*dx+p.vz*dz;
      if(u>=-1e-6 && v>=-1e-6 && u+v<=1.000001)
        y=Math.max(y,p.y+u*p.dy1+v*p.dy2);
    }
    return y===-Infinity ? fallback : Math.max(0,y);
  }

  // Resolve only the visible walkers. The transformed local Z column includes
  // scale. Support each end of the stride even when it straddles a kerb.
  footing(x:number,z:number,forwardX:number,forwardZ:number) {
    const h=this.height(x,z);
    const dx=THREE.MathUtils.clamp((this.height(x+.3,z,h)-this.height(x-.3,z,h))/.6,-.3,.3);
    const dz=THREE.MathUtils.clamp((this.height(x,z+.3,h)-this.height(x,z-.3,h))/.6,-.3,.3);
    let y=h;
    for(let i=-2;i<=2;i++) {
      if(!i) continue;
      const sx=forwardX*.225*i, sz=forwardZ*.225*i;
      y=Math.max(y,this.height(x+sx,z+sz,h)-dx*sx-dz*sz);
    }
    return { y:y+.007, dx, dz };
  }
}
