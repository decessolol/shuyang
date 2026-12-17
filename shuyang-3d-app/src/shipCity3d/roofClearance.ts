import * as THREE from 'three';

// Keep the camera above the actual occupied roof, not a bounding rectangle
// across a courtyard. These matrices are captured before frustum compaction.
type Site={x:number;z:number;radius:number;matrix:THREE.Matrix4;model:THREE.Mesh};
export class RoofClearance {
  private cells=new Map<number,Site[]>();
  private cast=new THREE.Raycaster();
  private hits:THREE.Intersection[]=[];
  private lastX=Infinity;
  private lastZ=Infinity;
  private lastHeight=0;
  private key(x:number,z:number) {return Math.floor(x/12)*8192+Math.floor(z/12);}

  add(inst:THREE.InstancedMesh) {
    const model=new THREE.Mesh(inst.geometry,inst.material);
    model.matrixAutoUpdate=false;
    const g=inst.geometry;
    if(!g.boundingSphere) g.computeBoundingSphere();
    const center=new THREE.Vector3();
    for(let i=0;i<inst.count;i++) {
      const matrix=new THREE.Matrix4();
      inst.getMatrixAt(i,matrix);
      center.copy(g.boundingSphere!.center).applyMatrix4(matrix);
      const radius=g.boundingSphere!.radius*matrix.getMaxScaleOnAxis()+.28;
      const {x,z}=center;
      const site={x,z,radius,matrix,model};
      for(let u=Math.floor((x-radius)/12);u<=Math.floor((x+radius)/12);u++)
        for(let v=Math.floor((z-radius)/12);v<=Math.floor((z+radius)/12);v++) {
          const key=u*8192+v;
          if(!this.cells.has(key)) this.cells.set(key,[]);
          this.cells.get(key)!.push(site);
        }
    }
    this.lastX=Infinity;
  }

  floorAt(x:number,z:number) {
    if(Math.abs(x-this.lastX)+Math.abs(z-this.lastZ)<.035) return this.lastHeight;
    this.lastX=x;this.lastZ=z;
    let roof=0;
    this.cast.ray.direction.set(0,-1,0);
    for(const site of this.cells.get(this.key(x,z)) ?? []) {
      if((x-site.x)**2+(z-site.z)**2>site.radius**2) continue;
      const m=site.model;
      m.matrixWorld.copy(site.matrix);
      for(let i=0;i<5;i++) {
        this.cast.ray.origin.set(x+(i===1?.21:i===2?-.21:0),32,z+(i===3?.21:i===4?-.21:0));
        this.hits.length=0;
        m.raycast(this.cast,this.hits);
        for(const h of this.hits) roof=Math.max(roof,h.point.y+.44);
      }
    }
    this.lastHeight=roof;
    return roof;
  }

  // Allow room to look down the pitch as well. Just clearing the point
  // beneath the lens can still leave the centre ray buried in the ridge.
  minimumEye(eye:THREE.Vector3,focus:THREE.Vector3) {
    const base=this.floorAt(eye.x,eye.z);
    if(base<=eye.y) return base;
    const along=Math.max(1,Math.hypot(focus.x-eye.x,focus.z-eye.z));
    let bottom=base;
    for(let j=1;j<=7;j++) {
      const t=j*Math.min(.093,.9/along);
      const h=this.floorAt(eye.x+(focus.x-eye.x)*t,eye.z+(focus.z-eye.z)*t);
      if(h>0) bottom=Math.max(bottom,(h+.51-focus.y*t)/(1-t));
    }
    return Math.max(base,Math.min(17,bottom));
  }

  clear() {this.cells.clear();this.hits.length=0;this.lastX=Infinity;}
}
