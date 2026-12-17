import * as THREE from 'three';
import type { Lane } from './wallLanes';
import { CROSS_STREET } from './types';
import type { TransformTuple } from './archAndLandscape';

// Centreline of the two historic market streets in the scene (x,z). The civic
// lane north of the crossing is a different street, ending inside the walls.
const main: [number,number][] = [
  [-653,60], [-360,64], [CROSS_STREET.x,CROSS_STREET.z], [327,56], [625,60],
];
export function marketZ(x: number) {
  for (let i = 1; i < main.length; i++) {
    const [a,u] = main[i-1], [b,v] = main[i];
    if (x <= b) return u + (x-a) / (b-a) * (v-u);
  }
  return 60;
}

export function retreatFromRoad(x: number, z: number): [number, number] {
  // Some inherited shop fronts straddle the carriageway. Retain their side
  // of the street and move the entire frontage, including stalls and signs.
  if (z > -18 && z < 192 && Math.abs(x + 8) < 10.65) x = -8 + (x < -8 ? -10.8 : 10.8);
  if (x > -630 && x < 607) {
    const dz = z - marketZ(x);
    if (Math.abs(dz) < 10.9) z = marketZ(x) + (dz < 0 ? -11.1 : 11.1);
  }
  return [x,z];
}

export interface Plot {
  x: number; z: number; yaw: number; w: number; d: number;
}
export interface Infill extends Plot {
  h: number; seed: number;
}
const width = 1400, depth = 600;
const at = (x: number,z: number) => (z+300)*width+x+700;

// Project actual paving, water, walls and landmark geometry onto a one-unit
// occupancy grid before visibility compacts any index buffers. No ellipse or
// rectangular approximation of the city outline is used to create new plots.
export function buildStreetPlan(terrain: THREE.Object3D, landmarks: THREE.Object3D) {
  const map = new Uint8Array(width*depth);
  const p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function project(mesh: THREE.Mesh, state: number) {
    const g = mesh.geometry, pos = g.getAttribute('position'), idx = g.index;
    if (!pos) return;
    for (let i=0; i<(idx?.count ?? pos.count); i+=3) {
      for (let k=0; k<3; k++) p[k].fromBufferAttribute(pos,idx ? idx.getX(i+k) : i+k).applyMatrix4(mesh.matrixWorld);
      const [a,b,c] = p;
      const x0=Math.max(-700,Math.ceil(Math.min(a.x,b.x,c.x))), x1=Math.min(699,Math.floor(Math.max(a.x,b.x,c.x)));
      const z0=Math.max(-300,Math.ceil(Math.min(a.z,b.z,c.z))), z1=Math.min(299,Math.floor(Math.max(a.z,b.z,c.z)));
      const u=b.x-a.x, v=b.z-a.z, s=c.x-a.x, t=c.z-a.z;
      const det=u*t-v*s;
      if (Math.abs(det)<1e-5) continue;
      for (let z=z0; z<=z1; z++) for (let x=x0; x<=x1; x++) {
        const m=((x-a.x)*t-(z-a.z)*s)/det, n=(u*(z-a.z)-v*(x-a.x))/det;
        if (m>=-1e-6 && n>=-1e-6 && m+n<=1.000001) map[at(x,z)]=state;
      }
    }
  }
  terrain.updateWorldMatrix(true,true);
  landmarks.updateWorldMatrix(true,true);
  // TW_water also extends underneath the entire raised city at y = -1.35.
  // Only TW_city_ground above it is dry land. Ponds are in the landmark layer.
  terrain.traverse(n=>{if(n instanceof THREE.Mesh && n.name==='TW_city_ground') project(n,1)});
  terrain.traverse(n=>{
    if(n instanceof THREE.Mesh && /^TW_(road_(cobble|stone|dirt)|brick|rammed_earth|bridges|stone)/.test(n.name)) project(n,0);
  });
  landmarks.traverse(n=>{
    if(n instanceof THREE.Mesh && /^LM_(road|roof|garden|water|stone|brick|earth|rammed)/.test(n.name)) project(n,0);
  });
  const lanes = new Uint8Array(map.length);
  // Sample the new paving in a separate mask. Reserving a neighbouring lot
  // must never erase the right of way.
  terrain.traverse(n=>{
    if(n instanceof THREE.Mesh && n.name==='TW_road_cobble_inset') project(n,2);
  });
  for(let i=0;i<map.length;i++) if(map[i]===2) {lanes[i]=1;map[i]=0;}
  return new StreetPlan(map,lanes);
}

export class StreetPlan {
  constructor(private map: Uint8Array, private lanes:Uint8Array) {}

  private hitsLane(p: Plot) {
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const radius=Math.ceil(Math.hypot(p.w,p.d)/2)+1;
    if (Math.abs(p.x)>675 || Math.abs(p.z)>265) return false;
    for(let x=Math.round(p.x)-radius;x<=p.x+radius;x++) for(let z=Math.round(p.z)-radius;z<=p.z+radius;z++) {
      if (!this.lanes[at(x,z)]) continue;
      if (Math.abs((x-p.x)*c-(z-p.z)*s)<p.w*.5+.45 &&
          Math.abs((x-p.x)*s+(z-p.z)*c)<p.d*.5+.45) return true;
    }
    return false;
  }

  // Keep the original type when a lane takes part of a plot. Exchange its
  // site for a frontage on the same block. In narrow stretches leave it open.
  fit(buckets:Map<string,TransformTuple[]>, routes:Lane[]) {
    const beforeFit=this.map.slice();
    const moves:{key:string; site:TransformTuple; lot:Plot}[]=[];
    const fronts=routes.flatMap(r=>r.points.slice(1,-1).filter((p,i)=>i%2===0)
      .map((p,i)=>{ const a=r.points[i*2],b=r.points[i*2+2];
        return { x:p.x,z:p.z,yaw:Math.atan2(a.z-b.z,b.x-a.x) };
      }));
    let aligned=0;
    for(const [key,list] of buckets) {
      const keep:TransformTuple[]=[];
      const [sw,sd]=key.includes('yard')?[11.4,11.6]:key.includes('shop')?[10.6,9.3]:
        key.endsWith('step') || key.endsWith('wing') ? [9.6,9.45]:[11.7,7.25];
      for(const site of list) {
        const [x,y,z,yaw,scale]=site;
        const lot={x,z,yaw,w:sw*scale,d:sd*scale};
        if(this.hitsLane(lot)) moves.push({key,site,lot});
        else {
          let facing=yaw;
          if(Math.abs(z-marketZ(x))>16 && Math.abs(x+8)>20 && Math.abs(x)<630) {
            let closest=14**2;
            for(const p of fronts) {
              if(Math.abs(x-p.x)>14) continue;
              const dist=(x-p.x)**2+(z-p.z)**2;
              if(dist>=closest) continue;
              const sign=(x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw);
              const target=p.yaw+(sign>0?Math.PI:0);
              // Do not rotate a long footprint across its neighbour.
              if(Math.abs(Math.sin(yaw-target))>.6 || this.hitsLane({...lot,yaw:target})) continue;
              closest=dist; facing=target;
            }
          }
          if(facing!==yaw) aligned++;
          keep.push([x,y,z,facing,scale]);
          this.rect({...lot,yaw:facing},0,true);
        }
      }
      buckets.set(key,keep);
    }
    const places=routes.flatMap(({points,width})=>points.slice(4,-4).flatMap((p,i)=>{
      const a=points[i+3],b=points[i+5];
      const yaw=Math.atan2(a.z-b.z,b.x-a.x);
      return [{x:p.x,z:p.z,yaw,width},{x:p.x,z:p.z,yaw:yaw+Math.PI,width}];
    }));
    let moved=0,added=0;
    for(const {key,site,lot} of moves) {
      let nearest=50**2, best: Plot|undefined;
      for(const p of places) {
        if(Math.abs(p.x-lot.x)>60 || Math.abs(p.z-lot.z)>60) continue;
        const gap=(p.width+lot.d)*.5+1.1;
        const x=p.x-Math.sin(p.yaw)*gap,z=p.z-Math.cos(p.yaw)*gap;
        const dist=(x-lot.x)**2+(z-lot.z)**2;
        if(dist>=nearest) continue;
        const next={x,z,yaw:p.yaw,w:lot.w,d:lot.d};
        if(this.rect(next,.5)) {nearest=dist;best=next;}
      }
      if(!best) continue;
      this.rect(best,.12,true);
      buckets.get(key)!.push([best.x,site[1],best.z,best.yaw,site[4]]);
      moved++;
    }
    // Infill modest, narrow single-storey homes where larger plots no longer fit.
    const fill=buckets.get('VAR_house_brick_lean') ?? [];
    for(const p of places) {
      const gap=p.width*.5+4.44;
      const x=p.x-Math.sin(p.yaw)*gap,z=p.z-Math.cos(p.yaw)*gap;
      const next={x,z,yaw:p.yaw,w:8.64,d:5.25};
      if(!this.rect(next,.57)) continue;
      this.rect(next,.12,true);
      fill.push([x,0,z,p.yaw,.79+.045*Math.sin(x)]);
      added++;
    }
    buckets.set('VAR_house_brick_lean',fill);
    // fill() will reserve exact mesh bounds. Do not also keep these
    // temporary, larger estimates or they would block whole courtyards.
    this.map.set(beforeFit);
    return { affected:moves.length, moved, added, aligned };
  }

  clearPassage(instances:Record<string,TransformTuple[]>) {
    for (const [key,sites] of Object.entries(instances)) {
      if(!/^KIT_(tree_|lantern|stall_|props_cluster)/.test(key)) continue;
      instances[key]=sites.filter(([x,,z,yaw])=>!this.hitsLane({x,z,yaw,w:1.8,d:1.8}));
    }
  }

  // Conservative bounds also leave a narrow drainage gap between neighbours.
  private rect(lot: Plot, padding: number, mark = false) {
    const c=Math.abs(Math.cos(lot.yaw)), s=Math.abs(Math.sin(lot.yaw));
    const dx=(lot.w*c+lot.d*s)*.5+padding, dz=(lot.w*s+lot.d*c)*.5+padding;
    const x0=Math.ceil(lot.x-dx), x1=Math.floor(lot.x+dx), z0=Math.ceil(lot.z-dz), z1=Math.floor(lot.z+dz);
    if (x0 < -700 || x1>=700 || z0 < -300 || z1>=300) return false;
    for(let z=z0; z<=z1; z++) {
      if (mark) this.map.fill(0,at(x0,z),at(x1,z)+1);
      else for(let x=x0; x<=x1; x++) if (!this.map[at(x,z)]) return false;
    }
    return true;
  }

  reserve(instances: Record<string, TransformTuple[]>) {
    for (const [key, list] of Object.entries(instances)) {
      const span = key==='KIT_crenellation' ? 11 : key.startsWith('KIT_tree') ? 2.6 :
        key==='KIT_stall_canopy' ? 3.6 : key==='KIT_lantern' ? 1.6 : 0;
      if (span) for(const [x,,z] of list) this.rect({x,z,w:span,d:span,yaw:0},0,true);
    }
    // Keep clear approaches to the gates and the turning space of the procession.
    this.rect({x:-8,z:196,w:66,d:33,yaw:0},0,true);
    this.rect({x:-8,z:72,w:19,d:18,yaw:0},0,true);
  }

  fill(lots: Plot[]) {
    const wings: Infill[]=[], trees: TransformTuple[]=[], walls: Plot[]=[];
    const hash=(n:number) => { const f=Math.sin(n*16.293)*27369.47; return f-Math.floor(f); };
    for(const lot of lots) this.rect(lot,.08,true);
    for (const lot of lots) {
      if(Math.abs(lot.x)>676 || Math.abs(lot.z)>261) continue;
      const {x,z,yaw,w,d}=lot, cs=Math.cos(yaw), sn=Math.sin(yaw);
      const seed=hash(x+z*91.5);
      const place=(u:number,v:number,sw:number,sd:number,turn=0) => ({
        x:x+u*cs+v*sn,z:z-u*sn+v*cs,w:sw,d:sd,yaw:yaw+turn,
      });
      const side=seed<.5 ? -1 : 1;
      // Rear halls and shorter transverse wings follow their parent courtyard.
      // Try both sides before leaving a gap. Never occupy a mapped lane.
      const len=5.6+hash(z+x)*3.6, span=3.6+hash(x-z)*1.7;
      const options=[
        place(side*(w-len)*.42,-(d+span)*.5-1.5,len,span),
        place(side*((w+span)*.5+.8),(len-d)*.34,len,span,-side*Math.PI*.5),
        place(-side*((w+span)*.5+.8),0,len,span,side*Math.PI*.5),
        place(side*(w-span)*.46,(d+len)*.5+.72,len,span,-side*Math.PI*.5),
        place(0,-(d+4)*.5-.65,5.8,3.7),
      ];
      if(seed<.44) [options[0],options[1]]=[options[1],options[0]];
      let built=0;
      for(const opt of options) {
        if(!this.rect(opt,.62)) continue;
        this.rect(opt,.12,true);
        wings.push({...opt,h:3.45+hash(opt.x+opt.z)*1.65,seed:hash(opt.x-opt.z)});
        if(++built >= (seed>.72 ? 2 : 1)) break;
      }
      // A second, lower court in the gaps. Leave a gate opening off-centre.
      const deep=3.8+seed*3.6, wide=w*.84;
      const court=place(0,(d+deep)*.5+.26,wide,deep);
      if(this.rect(court,.52)) {
        this.rect(court,0,true);
        for (const edge of [-1,1]) walls.push(place(edge*wide*.5,(d+deep)*.5,deep,.3,Math.PI*.5));
        const gap=1.75, a=(wide-gap)*(.28+seed*.44);
        walls.push(place((a-wide)*.5,d*.5+deep,a,.32),
          place((a+gap)*.5,d*.5+deep,wide-gap-a,.32));
        if(seed>.28) {
          const t=place(-side*wide*.26,(d+deep)*.5,1,1);
          trees.push([t.x,0,t.z,seed*6,.62+seed*.36]);
        }
      } else if(seed<.75) {
        for(const s of [side,-side]) {
          const t=place(s*(w*.5+2.45),d*.5+2.4,3,3);
          if(!this.rect(t,.6)) continue;
          this.rect(t,0,true);
          trees.push([t.x,0,t.z,seed*10,.7+seed*.86]);
          break;
        }
      }
    }
    return { wings,trees,walls };
  }
}
