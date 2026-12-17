import * as THREE from 'three';
import { type HouseFabric, type Point } from './houseFabric';
import { shopFrame } from './marketRoofs';

type MapPoint=(x:number,y:number,z:number)=>Point;
type Opening={at:MapPoint; w:number; h:number; door:boolean; front:boolean};

// Apertures are still measured from the source kit, including off-centre doors
// in side wings. Weld touching face bounds so a split UV seam isn't a new sash.
function islands(g:THREE.BufferGeometry) {
  const p=g.getAttribute('position'), idx=g.index?.array, result:THREE.Box3[]=[];
  const v=new THREE.Vector3();
  for(let i=0;i<(idx?.length ?? p.count);i+=3) {
    const box=new THREE.Box3();
    for(let k=i;k<i+3;k++) box.expandByPoint(v.fromBufferAttribute(p,idx?idx[k]:k));
    for(let j=result.length-1;j>=0;j--) {
      if (result[j].intersectsBox(box)) box.union(result.splice(j,1)[0]);
    }
    result.push(box);
  }
  return result.sort((a,b)=>a.min.x-b.min.x);
}

export function carpentry(key:string, parts:THREE.Mesh[], body:HouseFabric, style=0) {
  const shop=key.startsWith('VAR_shop_'), farm=key.startsWith('VAR_rural_');
  const formal=/yard_(grand|brick_gate)/.test(key);
  const wood=farm?[0x765437,0x805537,0x5a4131][style]:formal?0x583426:style?0x603a25:0x704429;
  const trim=farm?0x4a3324:0x46291d;
  const openings:Opening[]=[];
  function opening(x:number,y:number,z:number,w:number,h:number,door:boolean,dx:number,dz:number) {
    const at:MapPoint=(u,v,d)=>[x+u*dz+d*dx,y+v,z-u*dx+d*dz];
    openings.push({at,w,h,door,front:dz>0});
  }
  for(const mesh of parts) {
    const name=(mesh.material as THREE.Material).name || '';
    if(!/WarmWindow|WoodAged/.test(name)) continue;
    for(const b of islands(mesh.geometry)) {
      const s=b.getSize(new THREE.Vector3()), p=b.getCenter(new THREE.Vector3());
      const side=s.x<s.z, door=name.includes('WoodAged') || (shop && b.min.y<.5);
      if (side && shop) continue; // side opening centred below the new gable
      // A negative z can also be a front door in a recessed courtyard.
      const back=!door && b.max.z < -1.8;
      if(side) opening(b.max.x+.06,b.min.y,p.z,s.z,s.y,door,1,0);
      else opening(p.x,b.min.y,back?b.min.z-.07:b.max.z+.07,s.x,s.y,door,0,back?-1:1);
    }
  }
  if(!openings.length) return;
  if(shop) {
    const {half,center,mid,run}=shopFrame(key);
    for(const sign of [-1,1]) {
      opening(center+sign*(half+.13),3.89,mid,1.42,1.1,false,sign,0);
      for(const y of [1.1,4]) opening(center+sign*half*.54,y,mid-run-.12,1.34,1.14,false,0,-1);
    }
  }

  const points:number[]=[],colors:number[]=[],tone=new THREE.Color();
  function face(a:Point,b:Point,c:Point,d:Point,col:number,light=1) {
    tone.setHex(col).multiplyScalar(light);
    for(const p of [a,b,c,a,c,d]) { points.push(...p);colors.push(tone.r,tone.g,tone.b); }
  }
  function panel(at:MapPoint,x:number,y:number,z:number,w:number,h:number,col:number,depth=0) {
    const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2;
    const a=at(l,b,z),e=at(r,b,z),f=at(r,t,z),g=at(l,t,z);
    face(a,e,f,g,col);
    if(depth>0) {
      const A=at(l,b,z-depth),B=at(r,b,z-depth),C=at(r,t,z-depth),D=at(l,t,z-depth);
      face(A,a,g,D,col,.7);face(e,B,C,f,col,.72);face(g,f,C,D,col,1.15);face(A,B,e,a,col,.62);
    }
  }
  function fixed(at:MapPoint,l:number,b:number,r:number,t:number,z:number,role:number,col:number) {
    body.quad([at(l,b,z),at(r,b,z),at(r,t,z),at(l,t,z)],role,col);
  }
  // Simple shed over a working doorway. The courtyard wall is too low
  // for a porch, so never hang one over its outer gate.
  let shelter=false;
  function doorHood(at:MapPoint,w:number,h:number) {
    const wide=farm && style===1;
    const a=wide?Math.min(2.85,w*.5+2.21):w*.5+.31;
    const deep=wide?1.45:.84;
    const upper=Math.min(h+.52,2.64), lower=upper-(wide?.36:.21);
    const local:MapPoint=(x,y,z)=>at(x,lower+y,deep+z);
    const side=wide?2:4;
    body.quad([at(-a,upper,0),at(-a,lower,deep),at(a,lower,deep),at(a,upper,0)],side,wood);
    fixed(local,-a,-.112,a,0,.002,4,trim);
    for(const sign of [-1,1]) {
      const x=sign*(a-.15);
      const support=wide ? -.04 : lower-.31;
      const p:MapPoint=(u,y,z)=>at(x+u,y,z+deep-.13);
      fixed(p,-.063,support,.063,lower-.05,.06,4,wood);
      body.quad([p(.063,support,.06),p(.063,support,-.06),p(.063,lower,-.06),p(.063,lower,.06)],4,wood);
      body.quad([p(-.063,support,-.06),p(-.063,support,.06),p(-.063,lower,.06),p(-.063,lower,-.06)],4,wood);
      if(wide) {
        fixed(p,-.113,-.025,.113,.17,.095,3,0x604f41);
        panel(p,0,.095,.10,.22,.19,0x65574b,.20);
      }
      // Knee braces land on the post and the rafter rather than ending in air.
      const a0=wide?deep-.13:.025,b0=wide?deep-.62:deep-.1;
      face(at(x,lower-.48,a0),at(x,lower-.39,a0),at(x,lower-.05,b0),at(x,lower-.14,b0),wood);
      face(at(x,upper,0),at(x,lower,deep),at(x,lower-.12,deep),at(x,upper-.12,0),trim);
    }
    for(let i=0;i<=8;i++) {
      const x=(i-4)*a*.228;
      face(at(x-.028,upper+.01,0),at(x-.028,lower+.009,deep+.035),
        at(x+.028,lower+.009,deep+.035),at(x+.028,upper+.01,0),wood,.82);
    }
    panel(at,0,.026,.39,w+.26,.11,0x746350,.38);
  }
  if(farm) {
    // Small high gable openings in bare end walls. Neither the side lean-to
    // nor a courtyard wall can obstruct the opening above the eaves.
    const yard=key.endsWith('adobe_yard'),barn=key.endsWith('tile_barn');
    const half=yard?3.77:barn?3.4:3.2,mid=yard?-1.4:0;
    for(const sign of [-1,1]) {
      const at:MapPoint=(x,y,z)=>[sign*(half+.016+z),y,mid-sign*x];
      const lift=style===2?3.04:3.19,ww=style===1?.45:.32;
      fixed(at,-ww,lift-.17,ww,lift+.15,.016,11,0x21180f);
      for(const y of [-.18,.16]) panel(at,0,lift+y,.05,2*ww+.1,.054,wood,.06);
      for(const x of [-.95,-.46,0,.46,.95]) panel(at,x*ww,lift,.052,.046,.34,trim,.055);
    }
  }
  let win=style;
  for(const {at,w,h,door,front} of openings) {
    const half=w/2, jamb=door?.105:.068;
    fixed(at,-half-jamb,-.028,half+jamb,h+jamb,0,11,trim);
    for(const sign of [-1,1]) panel(at,sign*(half+.5*jamb),h/2,.078,jamb,h+.09,trim,.11);
    panel(at,0,h+.048,.104,w+.41,.113,wood,.16);
    panel(at,0,.015,.128,w+.23,.086,door?0x66503d:wood,.18);
    if(door) {
      if(!shelter && style===1 && front && !shop && !formal && h>1.67 &&
         !/yard|wing|step|2story/.test(key)) {
        doorHood(at,w,h); shelter=true;
      }
      // Opaque removable vertical boards in continuous top/bottom grooves.
      // In the trading bay some boards are already taken down behind the counter.
      const open=shop && (style ? key.endsWith('hip_tall') : !key.endsWith('hip_tall'));
      const n=Math.max(4,Math.round(w/(shop?.345:.245))), step=w/n;
      const start=Math.floor(n*.19), end=Math.floor(n*.55);
      const planks=formal?0x763b28:farm?0x956b44:0x8b5834;
      fixed(at,-half,.045,half,h,.008,11,0x1f1712);
      for(let i=0;i<n;i++) {
        if(open && i>=start && i<end) continue;
        const l=-half+i*step;
        // The longitudinal grain and weathering run in the board's local frame.
        fixed(at,l+.007,.055,l+step-.007,h-.02,.035+(i%3)*.004,8,planks);
        panel(at,l+.019,h*.51,.051,.014,h-.087,0xb08558);
      }
      if(open) {
        const l=start*step-half, length=(end-start)*step;
        for(const y of [1.18,1.66,2.14]) {
          panel(at,l+length*.5,y,.083,length,.064,0x64472d,.091);
          for(let i=0;i<6;i++) {
            const x=l+length*(i+.68)/6.45;
            const col=[0x735137,0x4c5651,0x8d6947,0x694336][(i+Math.floor(y*5))%4];
            const ht=.124+.108*(.5+.5*Math.cos(y*9+i*5));
            panel(at,x,y+.031+ht*.5,.076,.136+.028*Math.sin(i*5),ht,col,.061);
            panel(at,x,y+ht+.052,.079,.096,.044,0x947451);
          }
        }
      }
      panel(at,0,h-.084,.089,w+.025,.118,trim,.07);
      panel(at,0,.119,.082,w,.107,wood,.072);
      if(formal) {
        panel(at,0,h/2,.060,.038,h-.03,0x291912);
        for(const sign of [-1,1]) {
          for(const y of [.42,h-.45]) panel(at,sign*w*.365,y,.088,w*.27,.078,0x332921,.04);
          panel(at,sign*.126,1.16,.077,.105,.14,0x36291f);
          panel(at,sign*.126,1.139,.114,.042,.088,0x987241,.044);
        }
      } else if(!shop) {
        panel(at,0,h*.472,.095,w*.97,.066,0x5a3c26,.06);
        panel(at,w*.29,h*.475,.126,.066,.141,0x342b25,.06);
      }
      continue;
    }

    // The dark reveal, projecting sashes and paper remain in the same openings
    // even when the small rails and pegs are dropped.
    fixed(at,-half,0,half,h,.019,9,0x281d16);
    const mode=(win+++(key.endsWith('hip_tall') || key.endsWith('adobe_yard') ? 1 : 0))%3;
    const topHinged=mode===1 || w<.60;
    const folded=mode===2 && (!front || style!==0);
    const angle=topHinged?[.73,.51,.85][style]:folded?.09:[1.04,.69,1.24][style];
    const co=Math.cos(angle),si=Math.sin(angle);
    function sash(f:MapPoint,width:number) {
      const paper=farm?[0x9a7852,0xb5966d,0x957557][style]:shop?0xc3a477:0xb59c76;
      fixed(f,0,0,width,h,0,11,wood);
      // Keep the exact lattice layout even at a detail-sector boundary.
      // Horizontal units are one bar spacing. Vertical units are one sash height.
      const bars=Math.max(2,Math.round(width/(style===1?.157:.13))), r=width-.049, t=h-.055;
      const coords:[number,number][]=[[.049,.09],[r,.09],[r,t],[.049,t]];
      body.quad(coords.map(([x,y])=>f(x,y,.008)),14,paper,coords.map(([x,y])=>[x*bars/width,y/h]));
      panel(f,.027,h/2,.046,.054,h,wood,.062);
      panel(f,width-.027,h/2,.046,.054,h,wood,.062);
      panel(f,width*.5,h-.028,.046,width,.056,wood,.06);
      panel(f,width*.5,.049,.048,width,.098,wood,.059);
      panel(f,width*.5,h*.69,.037,width,.038,trim);
      for(let i=1;i<bars;i++) panel(f,width*i/bars,h*.5,.029,.025,h-.09,trim);
    }
    if(topHinged) {
      // 上沿铰接，下沿向街面撑开。木撑从原窗台斜接下框。
      const f:MapPoint=(x,y,z)=>at(x-half,h+(y-h)*co+z*si,.08+(h-y)*si+z*co);
      sash(f,w);
      for(const sign of [-1,1]) {
        const x=half*sign*.79;
        face(at(x-.019,.05,.12),at(x+.019,.05,.12),f(x+half+.019,.04,0),f(x+half-.019,.04,0),wood);
      }
    } else {
      for(const sign of [-1,1]) {
        const f:MapPoint=(x,y,z)=>at(sign*(half-x*co+z*si),y,.078+x*si+z*co);
        sash(f,half-.008);
      }
    }
  }

  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}

// Untrimmed bunches overlap beneath the existing slopes. Only fitted to
// measured village eaves. Seeded co-ordinates keep silhouettes repeatable.
export function strawFringe(key:string) {
  if (!key.startsWith('VAR_rural_')) return;
  const [half,y,mid,run]=key.endsWith('thatch_hut') ? [3.54,2.65,0,2.58] :
    key.endsWith('adobe_yard') ? [4.04,2.85,-1.4,2.68] : [3.74,2.8,0,2.78];
  const points:number[]=[],colors:number[]=[];
  const count=Math.round(half*21);
  const color=new THREE.Color();
  for(const sign of [-1,1]) for(let i=0;i<count;i++) {
    const u=2*half/count,x=i*u-half,z=mid+sign*run;
    const noise=(k:number)=>THREE.MathUtils.euclideanModulo(Math.sin(i*15.784+sign*2.31+k)*4375.62,1);
    const seed=noise(1),drop=.154+seed*.074+.024*Math.cos(x*7);
    const a=[x-.022,y+.145,z-sign*.16], b=[x+u+.022,y+.145,z-sign*.16];
    const c=[x+u+.006,y-drop,z+sign*(.14+seed*.071)], d=[x-.012,y-drop*.95,z+sign*.17];
    color.setHex(0x8b6338).multiplyScalar(.82+.33*noise(4));
    for(const p of [a,d,c,c,b,a]) {
      points.push(...p);
      const t=p===a||p===b?1.17:.69;
      colors.push(color.r*t,color.g*t,color.b*t);
    }
    for(let k=0;k<3;k++) {
      const v=x+u*k/3,end=y-drop-.022-.047*noise(6+k);
      points.push(v,y-.055,z+sign*.068,v+.013,end,z+sign*.212,v+.032,y-.065,z+sign*.091);
      for(const t of [.89,.56,1.04]) colors.push(color.r*t,color.g*t,color.b*t);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(Array.from({length:points.length/3},(_,i)=>i));
  g.computeVertexNormals();
  return g;
}
