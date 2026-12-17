import * as THREE from 'three';

// Art reconstruction, measured against the wall spans of the four shop
// meshes. Height and depth here are scene dimensions, not historical claims.
export function shopFrame(key: string) {
  const high=key.endsWith('hip_tall'), stepped=key.endsWith('brick_corner'), gallery=key.endsWith('gallery_stilt');
  const half=high?4.49:stepped?4.01:gallery?4.64:3.5;
  const center=gallery?.68:0, mid=gallery?.245:high?.49:stepped?.47:.445;
  const run=high?3.40:stepped?3.25:3.155;
  const top=high?9.15:8.15, eave=high?6.5:6;
  return { high, stepped, gallery, half, center, mid, run, top, eave };
}

// Only detach the existing flat top pitches and their coping, on a local
// copy. Retain the shop structure, stall canopy, windows and stone plinth.
export function removeOldCoping(g: THREE.BufferGeometry) {
  const p=g.getAttribute('position'), idx=g.index;
  if(!idx) return;
  const a=idx.array, keep:number[]=[];
  for(let i=0;i<a.length;i+=3) {
    if(Math.min(p.getY(a[i]),p.getY(a[i+1]),p.getY(a[i+2]))<5.68) keep.push(a[i],a[i+1],a[i+2]);
  }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(keep),1));
}

type Point = [number,number,number];
export function marketRoof(key:string) {
  const {high,stepped,gallery,half,center,mid,run,top,eave}=shopFrame(key);
  const pos:number[]=[], colors:number[]=[];
  const tone=new THREE.Color();
  function face(a:Point,b:Point,c:Point,d:Point,col:number,light=1) {
    tone.setHex(col).multiplyScalar(light);
    for(const v of [a,b,c,a,c,d]) {
      pos.push(v[0]+center,v[1],v[2]+mid);
      colors.push(tone.r,tone.g,tone.b);
    }
  }
  function block(x:number,y:number,z:number,w:number,h:number,d:number,color:number) {
    const a=x-w/2,b=x+w/2,c=y-h/2,f=y+h/2,l=z-d/2,r=z+d/2;
    face([a,c,r],[b,c,r],[b,f,r],[a,f,r],color);
    face([b,c,l],[a,c,l],[a,f,l],[b,f,l],color);
    face([a,c,l],[a,c,r],[a,f,r],[a,f,l],color);
    face([b,c,r],[b,c,l],[b,f,l],[b,f,r],color);
    face([a,f,r],[b,f,r],[b,f,l],[a,f,l],color);
    face([a,c,l],[b,c,l],[b,c,r],[a,c,r],color,.58);
  }

  const w=half+(stepped?.17:gallery?.39:.56), rise=high?.33:gallery?.21:.13;
  const gray=high?0x38454a:stepped?0x4b5353:gallery?0x394142:0x505654;
  const wood=gallery?0x4b2e24:0x583a29;
  const cap=stepped?0x474747:0x827d70;
  function point(x:number,z:number,dy=0):Point {
    const t=Math.abs(z)/run;
    const y=top+.18-(top-eave+.01)*t+.58*t*(t-1);
    const tip=rise*Math.pow(Math.abs(x)/w,5)*(.44+t*.72);
    return [x,y+tip+dy,z];
  }
  // Pan tiles alternate in tone. Real folds in the roof surface provide
  // a concave profile, projecting corners, and a shadowed eaves board.
  const div=6;
  for(const sign of [-1,1]) {
    const zs=[0,run*.5,run*.91,run+(high?.94:.73)];
    for(let i=0;i<div;i++) {
      const x=w*(2*i/div-1), next=w*(2*(i+1)/div-1);
      const t=.78+.34*((i*13)%17)/16;
      for(let j=1;j<zs.length;j++) {
        const a=sign*zs[j-1],b=sign*zs[j];
        face(point(x,a),point(x,b),point(next,b),point(next,a),gray,t);
      }
      const z=sign*zs[3];
      face(point(x,z),point(next,z),point(next,z,-.15),point(x,z,-.15),gray,.6);
      face(point(x,z,-.15),point(next,z,-.15),point(next,sign*run,-.23),point(x,sign*run,-.23),wood,.65);
    }
    const x=sign*half;
    // Stepped plaster fire walls on one type. Others use sloping barge caps.
    if(stepped) {
      for(const side of [-1,1]) for(let j=0;j<3;j++) {
        const z=side*(j+.5)*1.16, h=top+.59-j*.69;
        block(x,h-(h-5.96)*.5,z,.30,h-5.96,1.16,0xbdb6a7);
        block(x,h+.07,z,.47,.15,1.29,gray);
      }
    } else {
      for(const dir of [-1,1]) for(let i=0;i<3;i++) {
        const a=dir*zs[i],b=dir*zs[i+1],u=sign*w;
        face(point(u,a),point(u,b),point(u,b,-.22),point(u,a,-.22),0x4a3730);
        face(point(u,a,.058),point(u,b,.058),point(u-sign*.13,b,.058),point(u-sign*.13,a,.058),cap);
        face(point(x,a),point(x,b),[x,eave-.04,b],[x,eave-.04,a],0xa39a89);
      }
    }
    block(0,eave-.15,sign*(run+.08),half*2+.26,.24,.21,wood);
  }
  block(0,top+.28,0,w*2+.2,.24,.32,cap);
  for(const sign of [-1,1]) {
    block(sign*(w-.11),top+.43,0,.56,.16,.33,gray);
    block(sign*w,top+.55,0,.19,.16,.32,cap);
  }
  // Rear elevation is visible from the next lane. Shade its gallery with
  // a low, independent tiled pent roof and stagger the window bays.
  const rear=-run;
  block(0,3.08,rear-.04,half*2,.22,.24,wood);
  face([-half,3.29,rear],[half,3.29,rear],[half,2.91,rear-.94],[-half,2.91,rear-.94],gray);
  block(0,2.86,rear-.91,half*2,.12,.14,wood);
  for(const x of [-half+.17,half-.17]) block(x,1.46,rear-.74,.14,2.92,.14,wood);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}
