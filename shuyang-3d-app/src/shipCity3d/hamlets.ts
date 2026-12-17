import * as THREE from 'three';
import type { TransformTuple } from './archAndLandscape';
import type { Plot } from './streetPlan';
import { MAP_W, MAP_H, siteExclusions } from './groundWear';

// C 类环境推演。只调整城外普通村屋。东岸低滩、城门、集市及历史地标不参与。
function rural(x:number,z:number) {
  return x<810 && (z < -313 || z>345 || x < -872) && Math.abs(z-62)>80;
}
const noise=(x:number,z:number,i:number)=>{
  const f=Math.sin(x*19.132+z*48.2+i*7.9)*9425.47;
  return f-Math.floor(f);
};
const pixel=(x:number,z:number)=>2*((Math.floor(z)+MAP_H/2)*MAP_W+Math.floor(x)+MAP_W/2);
function nearRoad(data:Uint8Array,x:number,z:number,r:number) {
  if(Math.abs(x)+r>=MAP_W/2 || Math.abs(z)+r>=MAP_H/2) return true;
  const blocked=siteExclusions(data);
  for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++) {
    const addr=pixel(x+i,z+j);
    if(data[addr] || blocked?.[addr/2]) return true;
  }
  return false;
}

// C 类推演。按住户群落组织宅地。先找邻近的普通农舍，再用弯曲巷线、
// 面对面的院口和横置的厢房替代旧的行列坐标。沿路建筑、独户和取景点保留。
type Farm={t:TransformTuple;key:string;radius:number;order:number};
export function loosenHamlets(buckets:Map<string,TransformTuple[]>,mask:THREE.DataTexture) {
  const data=mask.image.data as Uint8Array;
  const fixed=new Map<number,Farm[]>(), pending:Farm[]=[];
  const tile=(x:number,z:number)=>Math.floor(x/32)*1024+Math.floor(z/32);
  function reserve(home:Farm) {
    const k=tile(home.t[0],home.t[2]);
    if(!fixed.has(k)) fixed.set(k,[]);
    fixed.get(k)!.push(home);
  }
  const camera=(x:number,z:number)=>Math.abs(x-297)<9 && z>405 && z<433;
  for(const [key,list] of buckets) for(const t of list) {
    const [x,,z]=t;
    const radius=key.endsWith('adobe_yard')?6.12:key.endsWith('tile_barn')?5.05:
      key.endsWith('thatch_hut')?5.85:key.startsWith('VAR_house_')?7.48:9.4;
    const home={key,t,radius,order:noise(x,z,911)};
    if(!/^VAR_(rural_|house_)/.test(key) || !rural(x,z) || nearRoad(data,x,z,9) || camera(x,z)) reserve(home);
    else pending.push(home);
  }
  // Deterministic blue-noise seeds, never one per grid square.
  pending.sort((a,b)=>a.order-b.order);
  const seeds:Farm[]=[];
  const members=new Map<Farm,Farm[]>();
  const d=(a:Farm,b:Farm)=>Math.hypot(a.t[0]-b.t[0],a.t[2]-b.t[2]);
  for(const h of pending) {
    if(!seeds.some(s=>d(s,h)<43+24*s.order)) {
      seeds.push(h);members.set(h,[]);
    }
  }
  for(const h of pending) {
    let best=seeds[0],dist=Infinity;
    for(const s of seeds) {const r=d(s,h);if(r<dist){dist=r;best=s;}}
    members.get(best)!.push(h);
  }
  const clearings:TransformTuple[]=[],retired=new Set<TransformTuple>();
  let adjusted=0,clusters=0;
  for(const family of members.values()) if(family.length<3) for(const h of family) reserve(h);
  for(const [seed,family] of members) {
    if(family.length<3) continue;
    const [x,,z]=seed.t;
    const cx=family.reduce((s,p)=>s+p.t[0],0)/family.length;
    const cz=family.reduce((s,p)=>s+p.t[2],0)/family.length;
    const random=(i:number)=>noise(x,z,i+43);
    const az=(random(1)-.5)*1.56 + (random(3)<.18?Math.PI*.5:0);
    const cs=Math.cos(az),sn=Math.sin(az),bow=3.7+random(9)*6;
    const original=family.map(p=>[p.t[0],p.t[2]]);
    const n=family.length,limit=Math.max(3,Math.round(n*(.54+.32*random(5))));
    const span=Math.min(43,Math.max(16,Math.sqrt(n)*8.4));
    let built=0;
    for(const h of family) {
      const t=h.t;
      let placed=false;
      const rnd=(i:number)=>noise(t[0],t[2],i+29);
      const scale=THREE.MathUtils.clamp(t[4]*(.94+.105*rnd(2)),.87,1.045);
      const buffer=h.radius*scale;
      for(let i=0;built<limit && i<42;i++) {
        // Alternate short runs with side courts. Empty bends create distinct
        // gardens instead of a dispersed jitter around every inherited site.
        const side=rnd(i*7+3)<.54 ? 1 : -1;
        const u=(rnd(i*7+4)-.5)*span*(i<20?1.72:2.12);
        const phase=u*.057+random(13)*5,turn=bow*Math.sin(phase);
        const back=i>5 && rnd(i*7+6)<.65;
        const v=turn+side*((back?19:7.4)+rnd(i*7+5)*(back?11:4.1));
        const px=cx+cs*u+sn*v,pz=cz-sn*u+cs*v;
        if(!rural(px,pz) || camera(px,pz) || px>790 || (pz<0 && pz>-328) ||
            (pz>0 && pz<354) || Math.abs(pz)>603) continue;
        // Do not spread into unmapped country or bridge gaps between villages.
        if(!original.some(([x0,z0])=>Math.abs(x0-px)<18 && Math.abs(z0-pz)<18)) continue;
        const k=tile(px,pz);
        let free=true;
        for(let a=-1;a<=1 && free;a++) for(let b=-1;b<=1 && free;b++)
          for(const p of fixed.get(k+a*1024+b) ?? []) {
            if((px-p.t[0])**2+(pz-p.t[2])**2<(buffer+p.radius*p.t[4]+.7)**2){free=false;break;}
          }
        if(!free || nearRoad(data,px,pz,Math.ceil(buffer+1))) continue;
        const aim=az-Math.atan(.057*bow*Math.cos(phase));
        const wing=back && rnd(11)<.48;
        t[0]=px; t[2]=pz;
        t[3]=aim+(wing?(u>0?-1:1)*Math.PI*.5:side>0?Math.PI:0)+.42*(rnd(9)-.5);
        t[4]=scale;
        reserve(h);adjusted++;built++;placed=true;break;
      }
      if(!placed) {clearings.push(t);retired.add(t);}
    }
    if(built>=2) clusters++;
  }
  for(const [key,homes] of buckets) buckets.set(key,homes.filter(t=>!retired.has(t)));
  return {adjusted,clearings,clusters};
}

type Site={x:number;z:number};
export function linkFarmsteads(mask:THREE.DataTexture,lots:Plot[]) {
  const data=mask.image.data as Uint8Array;
  const starts:Site[]=[],bins=new Map<number,number[]>();
  const cell=(x:number,z:number)=>Math.floor(x/32)*1024+Math.floor(z/32);
  for(const p of lots) {
    if(!rural(p.x,p.z)) continue;
    const d=p.d*.5+1.72;
    const x=p.x+d*Math.sin(p.yaw),z=p.z+d*Math.cos(p.yaw),k=cell(x,z);
    if(nearRoad(data,x,z,2)) continue;
    if(!bins.has(k)) bins.set(k,[]);
    bins.get(k)!.push(starts.length);
    starts.push({x,z});
  }
  // Keep path centres away from actual walls rather than the halo of worn
  // soil. Doorsteps of neighbouring courts often share this halo.
  const occupied=new Set<number>();
  for(const p of lots) {
    if(!rural(p.x,p.z)) continue;
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const r=Math.ceil(Math.hypot(p.w,p.d)*.5)+1;
    for(let x=Math.floor(p.x)-r;x<=p.x+r;x++) for(let z=Math.floor(p.z)-r;z<=p.z+r;z++){
      const a=x+.5-p.x,b=z+.5-p.z;
      if(Math.abs(a*c-b*s)<p.w*.5+.56 && Math.abs(a*s+b*c)<p.d*.5+.56)
        occupied.add(pixel(x,z));
    }
  }
  let paths=0;
  const walks:[number,number][][]=[];
  const used=new Set<number>(),degree=new Uint8Array(starts.length);
  for(let i=0;i<starts.length;i++) {
    const a=starts[i],k=cell(a.x,a.z);
    const candidates:number[]=[];
    for(let dx=-1;dx<=1;dx++) for(let dz=-1;dz<=1;dz++) {
      for(const j of bins.get(k+dx*1024+dz) ?? []) {
        if(j!==i && degree[j]<3) candidates.push(j);
      }
    }
    const dist=(j:number)=>Math.hypot(a.x-starts[j].x,a.z-starts[j].z);
    candidates.sort((u,v)=>dist(u)-dist(v));
    for(const j of candidates) {
      if(degree[i]>=2) break;
      const key=Math.min(i,j)*starts.length+Math.max(i,j);
      if(used.has(key)) continue;
      const len=dist(j);
      if(len>34 || len<3.5) continue;
      const b=starts[j],u=b.x-a.x,v=b.z-a.z;
      const sway=(noise(a.x,a.z,11)-.5)*.25;
      const points:Site[]=[];
      let valid=true;
      for(let n=0;n<=Math.ceil(len*1.6);n++) {
        const t=Math.min(1,n/(len*1.6)),curve=Math.sin(Math.PI*t)*sway;
        const x=a.x+t*u-v*curve,z=a.z+t*v+u*curve;
        if(nearRoad(data,x,z,1) || occupied.has(pixel(x,z))) {valid=false;break;}
        points.push({x,z});
      }
      if(!valid) continue;
      for(const {x,z} of points) for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++) {
        const px=Math.floor(x)+dx,pz=Math.floor(z)+dz;
        const value=1-THREE.MathUtils.smoothstep(Math.hypot(px+.5-x,pz+.5-z),.29,len>17?1.84:1.51);
        const off=pixel(px,pz)+1;
        data[off]=Math.max(data[off],Math.round(value*242));
      }
      // Only walk the unobstructed middle of selected paths. Avoid the work
      // area in front of each doorway and shared junctions.
      if(len>9.6 && degree[i]===0 && degree[j]<2 && noise(a.x,b.z,12)<.8) {
        const route=points.slice(3,-3).filter((_,n)=>n%3===0);
        if(route.length>=4) walks.push(route.map(p=>[p.x,p.z]));
      }
      paths++;used.add(key);degree[i]++;degree[j]++;
    }
  }
  mask.needsUpdate=true;
  // Keep the original population budget, spaced over the whole region.
  walks.sort((a,b)=>noise(a[0][0],a[0][1],311)-noise(b[0][0],b[0][1],311));
  return {paths,walks:walks.slice(0,150)};
}

export function homesteadSites(mask:THREE.DataTexture,lots:Plot[],clearings:TransformTuple[]) {
  const data=mask.image.data as Uint8Array;
  const trees:TransformTuple[]=[],fences:TransformTuple[]=[],work:TransformTuple[]=[],grass:TransformTuple[]=[];
  const placed:Site[]=[];
  function clear(x:number,z:number,r:number) {
    return !nearRoad(data,x,z,Math.ceil(r)) && data[pixel(x,z)+1]<158 &&
      !placed.some(p=>Math.abs(x-p.x)<r+1 && Math.abs(z-p.z)<r+1);
  }
  function tree(x:number,z:number) {
    if(!clear(x,z,2)) return;
    placed.push({x,z});
    trees.push([x,0,z,noise(x,z,3)*6.28,.67+noise(x,z,2)*.54]);
  }
  for(const [x,,z] of clearings) {
    // Some former plots return to open ground. Scatter coppices in the
    // others, without transplanting the old house grid into the tree line.
    const density=noise(x,z,807);
    if(density<.38) continue;
    const a=x+9*(noise(x,z,91)-.5),b=z+10*(noise(x,z,92)-.5);
    for(let i=0;i<(density>.79?5:2);i++) {
      const az=i*2.43+noise(x,z,177)*5.1;
      const xx=a+Math.sin(az)*Math.sqrt(i)*3.8,zz=b+Math.cos(az)*Math.sqrt(i)*3.8;
      if(rural(xx,zz)) tree(xx,zz);
    }
  }
  for(const p of lots) {
    const {x,z,yaw}=p;
    if(!rural(x,z)) continue;
    const sn=Math.sin(yaw),cs=Math.cos(yaw);
    const seed=noise(x,z,5);
    const side=seed<.5 ? 1 : -1;
    const at=(u:number,v:number):[number,number]=>[x+u*cs+v*sn,z-u*sn+v*cs];
    if(seed>.64) {
      tree(...at(side*(p.w*.5+3.8),-p.d*.43));
      if(seed>.89) tree(...at(side*(p.w*.5+6.1),-p.d*.92));
    }
    const [fx,fz]=at(side*(p.w*.5+2.07),p.d*.5+1.24);
    if(clear(fx,fz,2) && noise(x,z,14)<.58) {
      const scale=.68+.34*seed;
      if([-2,2].every(t=>clear(fx+t*sn*scale,fz+t*cs*scale,1))) {
        fences.push([fx,0,fz,yaw,scale]);placed.push({x:fx,z:fz});
      }
    }
    const [wx,wz]=at(-side*p.w*.307,p.d*.5+1.28);
    if(!nearRoad(data,wx,wz,2) && noise(x,z,6)<.72) work.push([wx,0,wz,yaw,.81+seed*.28]);
    for(let i=0;i<4;i++) {
      const [gx,gz]=at(side*(p.w*.5+.85+.46*noise(x,z,9+i)),(i-2)*p.d*.245);
      if(!nearRoad(data,gx,gz,1)) grass.push([gx,0,gz,noise(x,z,8+i)*6,.5+noise(x,z,i+1)*.85]);
    }
  }
  const meadow:TransformTuple[]=[];
  function tuft(x:number,z:number,s:number) {
    if(!nearRoad(data,x,z,1) && data[pixel(x,z)+1]<105)
      meadow.push([x,.01,z,noise(x,z,21)*6.28,s]);
  }
  for(const [x,,z] of trees) {
    for(let i=0;i<4;i++) {
      const a=noise(x,z,501+i)*6.28;
      tuft(x+1.41*Math.cos(a),z+1.41*Math.sin(a),.65+noise(x,z,130+i)*1.25);
    }
  }
  for(const [x,,z,yaw] of fences) for(let i=-1;i<=1;i++) {
    tuft(x+.46+Math.sin(yaw)*1.36*i,z+Math.cos(yaw)*1.36*i,.87);
  }
  // Short kitchen beds on the quiet side of a court. Check all cells under
  // each bed, including headlands, to keep paths and gates open.
  const beds:TransformTuple[]=[];
  for(const {x,z,w,d,yaw} of lots) {
    if(!rural(x,z) || noise(x,z,71)>.62) continue;
    const angle=yaw+.18*(noise(x,z,74)-.5);
    const cs=Math.cos(angle),sn=Math.sin(angle);
    const scale=.79+.32*noise(x,z,75);
    for(const side of [1,-1,0]) {
      const off=side*(w*.5+4.3),v=side?-.15*d:-d*.5-5.6;
      const u=x+off*cs+v*sn,b=z-off*sn+v*cs;
      if(!clear(u,b,2)) continue;
      let ok=true;
      for(let i=-2;i<=2 && ok;i++) for(let j=-3;j<=3;j++) {
        const px=u+(cs*i+sn*j)*scale,pz=b+(-sn*i+cs*j)*scale;
        if(nearRoad(data,px,pz,1) || data[pixel(px,pz)+1]>147){ok=false;break;}
      }
      if(!ok) continue;
      beds.push([u,.008,b,angle,scale]);placed.push({x:u,z:b});break;
    }
  }
  return {trees,fences,work,grass,meadow,beds};
}
