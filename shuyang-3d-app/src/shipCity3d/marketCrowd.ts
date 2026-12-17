import { marketZ } from './streetPlan';

type Path = [number,number][];
type Walk = [number,number,number,number,number,number];

// Keep regular cross-town traffic. Local foot traffic turns around within
// each commercial block, so the whole market never empties out at once.
export function marketWalks(base:Path[], mobile:boolean) {
  const paths=base.slice(), walkers:Walk[]=[];
  function route(pts:Path,n:number,side:number) {
    const id=paths.length;
    paths.push(pts);
    const count=mobile ? Math.ceil(n*.72) : n;
    for(let i=0;i<count;i++) {
      const key=id*61+i*17;
      const rnd=(Math.sin(key*71)+1)*.5;
      const t=(i+.32+rnd*.36)/count;
      const dir=(i+id)%2===0 ? 1 : -1;
      walkers.push([id,t,1.04+.4*rnd,side*(4.42+dir*.4+.13*Math.sin(key)),dir,.93+.1*Math.cos(key*31)**2]);
    }
  }
  for(const side of [-1,1]) {
    route([[-145,marketZ(-145)],[-8,72],[139,marketZ(139)]],17,side);
    route([[-8,182],[-8,83]],10,side);
    route([[-8,62],[-8,-5]],6,side);
    route([[162,marketZ(162)],[312,marketZ(312)]],7,side);
    route([[660,60],[766,61],[895,62]],9,side);
  }
  return {paths,walkers};
}

// Ordinary shoppers at the outer edge of the carriageway. These are staging
// positions, not estimates of population or records of specific residents.
const roles=['CHAR_N11_woman','CHAR_N12_maiden','CHAR_N13_student','CHAR_N06_vendor','CHAR_N07_waiter',
  'CHAR_N10_gardener','CHAR_N08_physician','CHAR_N14_child'];
export function marketGroups() {
  // [x, z, angle of first person, role indices]
  const groups:[number,number,number,number[]][]=[
    [-23.2,65.0,.1,[0,3,7]],[-30,77.15,.74,[4,2]],[6.1,64.85,.62,[1,0]],
    [8.3,77.72,1.16,[3,5,0]],[-14.1,59.7,.86,[0,1]],[-1.8,85.2,.12,[2,6]],
    [-13.6,96.8,.2,[3,0]],[-2.2,105.4,.49,[1,2,4]],[-13.55,115.4,1.28,[5,1]],
    [-2.25,135.8,.58,[0,7]],[-13.6,155.6,1.64,[1,3]],[-1.85,169.5,.3,[2,4]],
    [-14.7,180.7,.4,[0,5,1]],[-1.35,184.2,1.78,[6,2]],[-13.6,34.8,1.5,[0,7]],
    [-2.35,17.5,1.12,[3,4,2]],[-14,7.8,.32,[2,1]],
    [-103,-7,.53,[0,5,1]],[-129,-15.4,1.63,[2,6]],[223,68,1.2,[0,1,2]],
    [283,67,1.4,[2,2]],[315,77,1.13,[4,0]], [603,66,.23,[5,3,0]],
    [-627,54.2,.49,[0,3]], [697,66.7,.97,[3,5]], [770,54.5,.3,[0,2,7]],
  ];
  for(const [i,x] of [-269,-174,-131,-94,-67,-51,27,44,81,121,161,190,270,361,418,550].entries()) {
    groups.push([x,marketZ(x)+(i%2===0 ? 6.04 : -6.12),i*1.62,[i%7,(i+3)%7]]);
  }
  return groups.flatMap(([cx,cz,angle,ids])=>ids.map((role,k)=>{
    const a=angle+Math.PI*2*k/ids.length;
    const x=cx+Math.sin(a)*.68, z=cz+Math.cos(a)*.68;
    return {role:roles[role],x,z,yaw:a,scale:.93+.09*Math.cos(cx+cz+k)**2};
  }));
}
