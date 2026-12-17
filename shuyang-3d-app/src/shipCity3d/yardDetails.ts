import * as THREE from 'three';
import type { TransformTuple } from './archAndLandscape';
import type { CityVisibility } from './cityVisibility';
import type { homesteadSites } from './hamlets';

type P=[number,number,number];
// Shapes are authored once, then stamped in local yard coordinates. Branches,
// stakes and woven hoops share a tapered section, including the end grain.
class YardKit {
  p:number[]=[];
  rgb:number[]=[];
  color=new THREE.Color();
  tri(a:P,b:P,c:P,col:number,tone=1) {
    this.p.push(...a,...b,...c);
    const t=this.color.setHex(col).multiplyScalar(tone);
    for(let i=0;i<3;i++) this.rgb.push(t.r,t.g,t.b);
  }
  rod(a:P,b:P,r:number,s:number,col:number,n=5,cap=true) {
    const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const u=new THREE.Vector3(0,0,1);
    if(Math.abs(d.z)>.93) u.set(1,0,0);
    u.cross(d).normalize();
    const v=d.clone().cross(u);
    const edge=(p:P,radius:number,i:number):P=>{
      const theta=i*2*Math.PI/n, x=radius*Math.cos(theta), z=radius*Math.sin(theta);
      return [p[0]+x*u.x+z*v.x,p[1]+x*u.y+z*v.y,p[2]+x*u.z+z*v.z];
    };
    for(let i=0;i<n;i++) {
      const l=edge(a,r,i),m=edge(a,r,i+1),h=edge(b,s,i),k=edge(b,s,i+1);
      this.tri(l,m,k,col);this.tri(l,k,h,col);
      if(cap) this.tri(h,k,b,col,1.35);
    }
  }
  geometry() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.rgb,3));
    g.computeVertexNormals();
    return g;
  }
}

function orchard() {
  const k=new YardKit();
  k.rod([0,-.13,0],[.19,2.88,-.27],.22,.114,0x493828,5,false);
  const pos:number[]=[],uv:number[]=[];
  for(let i=0;i<6;i++) {
    const x=Math.sin(i*2.34)*(i===5?.14:1.21),z=Math.cos(i*2.34)*(i===5?.12:1.31);
    const y=i===5?4.46:2.77+.29*i;
    k.rod([.13,1.52+i*.27,-.16],[x,y,z],.108,.033,0x533b2a,4,false);
    for(let j=0;j<3;j++) {
      const a=i*1.87+j*Math.PI/3,cs=Math.cos(a),sn=Math.sin(a);
      const tilt=j===2?1.11:.16+j*.27,r=1.96+.26*Math.cos(3*i+4*j);
      for(const id of [0,1,2,0,2,3]){
        const u=id===1||id===2?1:0,v=id<2?0:1;
        const w=(u*2-1)*r,h=(v*2-1)*r*.91;
        pos.push(x+cs*w+sn*h*Math.sin(tilt),y+h*Math.cos(tilt),z-sn*w+cs*h*Math.sin(tilt));
        uv.push(u,v);
      }
    }
  }
  const leaves=new THREE.BufferGeometry();
  leaves.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  leaves.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  leaves.computeVertexNormals();
  return {stem:k.geometry(),leaves};
}
function paling() {
  const k=new YardKit();
  for(let i=0;i<17;i++) {
    const z=i*.23-1.84;
    k.rod([0,-.08,z],[Math.cos(i*12.3)*.062,.77+.115*Math.sin(i*8.43),z+.041*Math.cos(i*3.4)],
      .038,.029,i%3?0x907047:0x604528,4);
  }
  for(const y of [.22,.61]) k.rod([.04,y,-2],[.04,y+.04,2],.04,.04,0x694625);
  return k;
}
function workyard(kind:number) {
  const k=new YardKit();
  if(kind===0) {
    // Split fuel with cut ends, stacked between two stakes.
    for(let j=0;j<4;j++) for(let i=0;i<6-j;i++) {
      const x=(i+j*.5-2.5)*.181,y=.12+j*.15;
      k.rod([x,y,-.4],[x+.018,y,.37+.054*Math.sin(i*7+j)],.099,.086,(i+j)%2?0x67422a:0x966238,6);
    }
    for(const side of [-1,1]) k.rod([side*.57,-.02,.02],[side*.61,.78,.04],.053,.04,0x563623);
  } else if(kind===1) {
    // A broad-bellied storage pot and a small wicker grain basket.
    for(const [x,y,r,col] of [[-.26,.81,.35,0x58372a],[.37,.41,.245,0xb28347]]) {
      const levels=[[0,.62],[.21,.84],[.68,1],[.89,.83],[.96,.64],[1,.7]];
      for(let i=1;i<levels.length;i++) {
        const [v,a]=levels[i-1],[w,b]=levels[i];
        k.rod([x,y*v,0],[x,y*w,0],r*a,r*b,i===5?0x956139:col,10,false);
      }
      k.rod([x,y*.94,0],[x,y*.956,0],r*.66,r*.65,x<0?0x1c1612:0xd1a45c,10);
      if(x>0) for(let j=0;j<12;j++) {
        const u=Math.sin(j*Math.PI/6),v=Math.cos(j*Math.PI/6);
        k.rod([x+u*.18,.054,v*.18],[x+u*.247,.31,v*.247],.009,.007,0x65442a,3);
      }
    }
  } else {
    // Bamboo rack with a sagging length of cloth.
    for(const u of [-.68,.68]) for(const v of [-1,1])
      k.rod([u,-.03,v*.34],[u,1.38,-v*.051],.036,.025,0x917047);
    k.rod([-.86,1.26,0],[.86,1.26,0],.035,.036,0x684524);
    for(let i=0;i<9;i++){
      const at=(n:number,t:number):P=>[(n-4.5)*.124,1.287-t*(.76+.04*Math.sin(n*.8)),.04+t*(.19+.033*Math.sin(n*3.7))];
      const col=i===1||i===7?0xcbb995:0x4a6469;
      k.tri(at(i,1),at(i+1,1),at(i,0),col);k.tri(at(i+1,0),at(i,0),at(i+1,1),col);
    }
  }
  return k;
}
function vegetableBeds() {
  const bed=new YardKit();
  for(let i=-1;i<=1;i++) {
    const x=i*1.07;
    const ridge=(u:number,v:number):P=>[x+u,.136-Math.abs(u)*.31+.013*Math.sin(1.4*i+v),v];
    for(let j=0;j<4;j++) {
      const z=-2.48+j*1.22;
      for(const s of [-1,1]) {
        const a=ridge(s*.52,z),b=ridge(0,z),c=ridge(0,z+1.22),d=ridge(s*.52,z+1.22);
        bed.tri(a,b,c,0x795334);bed.tri(a,c,d,0x705339);
      }
    }
    for(let k=0;k<9;k++) {
      const z=-2.23+k*.53, u=x+Math.sin(17*k+i)*.074;
      const size=.18+.08*Math.sin(2*k+i*17);
      for(let j=0;j<6;j++) {
        const a=j*2.39+k,cs=Math.cos(a),sn=Math.sin(a),y=.16+size*(j%3?.71:1.2);
        const tip:P=[u+cs*size,y,z+sn*size];
        bed.tri([u,.128,z],[tip[0]+.096*sn,y-.075,tip[2]-.096*cs],tip,0x747e37);
        bed.tri([u,.127,z],tip,[tip[0]-.10*sn,y-.086,tip[2]+.1*cs],0x4a5d26);
      }
    }
  }
  return bed;
}
function bank() {
  const k=new YardKit();
  for(let i=0;i<58;i++) {
    const t=i*2.399,r=.12+Math.sqrt(i/58)*1.47,x=Math.cos(t)*r,z=Math.sin(t)*r*.59;
    const a=t*17,w=.039+.028*Math.cos(t*24),s=w*Math.sin(a),c=w*Math.cos(a);
    const top=.1+.27*(1.-r*.46)+.1*Math.sin(t*9);
    const col=[0x65622e,0x7e773f,0x636632,0xb79b56,0x797a38][i%5];
    k.tri([x-c,-.05,z-s],[x+c,-.05,z+s],[x+3.2*s,top,z-3.2*c],col);
  }
  return k;
}
function tuft() {
  const k=new YardKit();
  for(let i=0;i<29;i++) {
    const t=9.14*i,x=Math.cos(t)*.35,z=Math.sin(t)*.35,h=.14+.27*(i%7)/7;
    k.tri([x-.062,-.075,z],[x+.049,-.075,z+.055],[x*1.52,h,z*1.55],i%4?0x727437:0xa28a49);
  }
  return k;
}
export function dressYards(parent:THREE.Group, sites:ReturnType<typeof homesteadSites>,visibility:CityVisibility,isSoftwareGl:boolean,
  grove?:{group:THREE.Group;material:THREE.MeshStandardMaterial;shadows:boolean}) {
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.98});
  function add(name:string,kit:YardKit|THREE.BufferGeometry,list:TransformTuple[],small=true,material=mat) {
    if(!list.length) return;
    const mesh=new THREE.InstancedMesh(kit instanceof YardKit ? kit.geometry() : kit,material,list.length);
    const matrix=new THREE.Matrix4(),scale=new THREE.Vector3(),color=new THREE.Color();
    list.forEach(([x,y,z,angle,s],i)=>{
      matrix.makeRotationY(angle).scale(scale.setScalar(s)).setPosition(x,y,z);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,color.setRGB(.77+.22*Math.sin(x*3),.78+.17*Math.cos(z),.72+.18*Math.sin(z)));
    });
    mesh.name=name;
    mesh.castShadow=!!grove?.shadows && !small;
    mesh.receiveShadow=!isSoftwareGl;
    if(small) { mesh.computeBoundingSphere();mesh.userData.__v22SmallProp=true;mesh.userData.range=name==='Paling'||name==='KitchenBeds'?107:name==='YardWeeds'?49:65; }
    else { mesh.frustumCulled=false;visibility.addInstances(mesh); }
    (!small && grove ? grove.group : parent).add(mesh);
  }
  if(grove && sites.trees.length) {
    const {stem,leaves}=orchard();
    add('Grove',stem,sites.trees,false);
    add('GroveLeaves',leaves,sites.trees,false,grove.material);
  }
  add('Paling',paling(),sites.fences);
  add('Banks',bank(),sites.meadow);
  add('KitchenBeds',vegetableBeds(),sites.beds);
  add('YardWeeds',tuft(),sites.grass);
  for(let i=0;i<3;i++) add(['Firewood','GrainBasket','Linen'][i],workyard(i),sites.work.filter((_,j)=>j%3===i));
}
