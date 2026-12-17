import * as THREE from 'three';
import { CROSS_STREET } from './types';
import type { TransformTuple } from './archAndLandscape';
import { marketZ } from './streetPlan';

type Point = [number,number];
export interface Lane {
  width: number;
  points: THREE.Vector3[];
}

// The surviving plan gives the relationships, not surveyed 1766 centrelines.
// Use the actual brick wall as a datum. Never deform a wall, gate or landmark.
export function traceLanes(wall: TransformTuple[]) {
  const lanes:Lane[]=[];
  function branch(width:number,controls:Point[]) {
    const curve=new THREE.CatmullRomCurve3(controls.map(([x,z])=>new THREE.Vector3(x,0,z)));
    curve.arcLengthDivisions=700;
    lanes.push({width,points:curve.getSpacedPoints(Math.ceil(curve.getLength()/2))});
  }
  function inside(x:number, side:number, ratio:number):Point {
    let n=0, sum=0;
    const axis=marketZ(x);
    for(const [wx,,wz] of wall) {
      if(Math.abs(wx-x)>14 || (wz-axis)*side<14) continue;
      sum+=wz; n++;
    }
    if(!n) throw new Error('No wall section for lane at '+x);
    return [x,axis+ratio*(sum/n-axis)];
  }
  const join=(x:number):Point=>[x,marketZ(x)];
  const north=(x:number,t:number)=>inside(x,-1,t);
  const south=(x:number,t:number)=>inside(x,1,t);
  // The north arc runs behind the offices and pond. Vary setbacks at the
  // protected precincts. The return curves meet the spine inside each gate.
  branch(4.6,[join(-629),[-610,52],[-589,31],north(-556,.55),north(-500,.62),
    north(-410,.66),north(-310,.72),north(-203,.76),north(-120,.82),north(-26,.79),
    north(83,.86),north(154,.91),north(235,.91),north(302,.89),north(373,.78),
    north(460,.71),north(515,.67),north(553,.57),north(576,.44),[596,22],[603,48],join(611)]);
  // South-western streets close up against the flatter southern bank.
  branch(4.9,[join(-622),[-602,72],[-577,100],south(-532,.55),south(-447,.61),
    south(-314,.64),south(-208,.68),south(-154,.77),south(-98,.81),south(-48,.84),[-8,181]]);
  branch(4.4,[[-8,181],south(38,.8),south(90,.71),south(138,.65),[158,96],[171,79],join(178)]);
  branch(3.9,[join(357),[385,65],south(437,.56),south(508,.58),south(551,.5),[574,70],join(592)]);
  // Join the short street at the offices back into the main street instead
  // of ending it at a house. The north arm stops within the residential area.
  branch(5.3,[join(-591),[-558,56],[-503,39],[-420,9],[-360,-8],[-279,-9],
    [-115,-11],[-8,-12],[91,-13],[155,-14],[175,-10],[178,14],[179,41],join(183)]);
  branch(5.6,[[CROSS_STREET.x,-10],[-8,-26],[-9,-48],[-12,-64],[-12,-74]]);
  branch(4.4,[join(332),[348,39],[375,25],[427,18],[493,20],[531,29],[560,47],join(583)]);
  return lanes;
}

export function layLanes(group:THREE.Group,lanes:Lane[]) {
  const source=group.getObjectByName('TW_road_cobble');
  if(!(source instanceof THREE.Mesh)) return;
  // Superseded straight segments would leave pairs of parallel dead ends
  // through the bends. Cut only the horizontal lane strips, never the spine,
  // gate approaches, transverse connections or the wall itself.
  for(const name of ['TW_road_cobble','TW_road_dirt']) {
    const old=group.getObjectByName(name);
    if(!(old instanceof THREE.Mesh)) continue;
    const g=old.geometry, p=g.getAttribute('position'), idx=g.index;
    if(!idx) continue;
    const keep:number[]=[];
    for(let i=0;i<idx.count;i+=3){
      const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
      const horizontal=Math.max(p.getX(a),p.getX(b),p.getX(c))-Math.min(p.getX(a),p.getX(b),p.getX(c))>5;
      const oldEnd=(Math.abs(z-24)<5 && ((x<-457 && x>-619) || (x>330 && x<610))) ||
        (Math.abs(z+74)<5 && x<-419 && x>-560) ||
        (Math.abs(z-135)<5 && x<-530 && x>-633);
      if(!horizontal || !oldEnd) keep.push(a,b,c);
    }
    g.setIndex(keep);
  }
  const vertices:number[]=[], uv:number[]=[], indices:number[]=[];
  // Texture coordinates are in local metres and follow the bends, so stones
  // neither stretch around turns nor flicker where paths meet.
  for (const [k,{points,width}] of lanes.entries()) {
    let offset=0;
    for (const [i,p] of points.entries()) {
      const a=points[Math.max(i-1,0)], b=points[Math.min(i+1,points.length-1)];
      const dx=b.x-a.x,dz=b.z-a.z, span=width*.5/Math.hypot(dx,dz);
      if(i) offset+=p.distanceTo(a);
      const start=vertices.length/3;
      const end=Math.min(i,points.length-1-i);
      const flare=1+.27*(1-THREE.MathUtils.smoothstep(end,0,6));
      for(const side of [-1,1]) {
        vertices.push(p.x-side*dz*span*flare,.091+k*.002,p.z+side*dx*span*flare);
        uv.push((side+1)*width/8,offset/4);
      }
      if(i) indices.push(start-2,start-1,start,start,start-1,start+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const paving=source.material.clone() as THREE.MeshStandardMaterial;
  paving.vertexColors=false;
  const mesh=new THREE.Mesh(geo,paving);
  mesh.name='TW_road_cobble_inset';
  mesh.receiveShadow=true;
  group.add(mesh);
}
