import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { attachV22InstancedAttributes, type V22BuildingVariationAttr } from './v22ArchShader';

// C 类场景推演。每个地块只定一次用材。5 泥墙草顶，10 泥墙瓦顶，7 砖脚木构，0 露砖。
export function fabricFor(key:string, seed:number, outside:boolean): 0|5|7|10 {
  if (key.endsWith('thatch_hut')) return 5;
  if (key.startsWith('VAR_rural_')) return seed < (key.endsWith('tile_barn') ? .48 : .84) ? 5 : 10;
  if (outside && key.startsWith('VAR_house_') && !/2story|matou/.test(key)) {
    return seed < .39 ? 5 : seed < .79 ? 10 : 7;
  }
  if (key.includes('plaster') || key.startsWith('VAR_shop_')) return 7;
  return seed < (key.startsWith('VAR_yard_') ? .31 : .12) ? 0 : 7;
}

type Spec = V22BuildingVariationAttr;
export type Point = [number,number,number];

// The one index buffer begins with the continuous envelope. Thin ridge caps,
// plank seams and projecting rails come last. At altitude use a prefix of
// this same buffer, without loading another model or changing its instance data.
export function orderEnvelope(g:THREE.BufferGeometry) {
  const index=g.index!, p=g.getAttribute('position'), parts=g.getAttribute('aPart');
  const shell:number[]=[], middle:number[]=[], trim:number[]=[];
  const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
  for(let i=0;i<index.count;i+=3) {
    const u=index.getX(i),v=index.getX(i+1),w=index.getX(i+2);
    a.fromBufferAttribute(p,u); b.fromBufferAttribute(p,v); c.fromBufferAttribute(p,w);
    const bottom=Math.min(a.y,b.y,c.y), top=Math.max(a.y,b.y,c.y);
    const cross=b.sub(a).cross(c.sub(a)), area=cross.length()*.5;
    const upright=Math.abs(cross.y)<area*.4;
    const role=parts.getX(u);
    // Keep roofs, including narrow curved courses, solid to the drip edge.
    // The opaque door backing and recessed openings stay behind the joinery.
    const major=(role===0 && (area>.46 || top-bottom>.9)) ||
      (role===2 && (!upright || top-bottom>.36)) ||
      (role===3 && upright && top>.05) ||
      (role===11 && (area>.84 || (top>2.45 && !upright && area>.38))) ||
      (role===4 && area>1.3);
    const bucket=major?shell:role===0 || role===2 || role===9 ||
      (role===11 && area>.19) || (role===3 && area>.62) ?middle:trim;
    bucket.push(u,v,w);
  }
  index.array.set(shell);
  index.array.set(middle,shell.length);
  index.array.set(trim,shell.length+middle.length);
  if(shell.length) g.userData.envelope=[index.count,shell.length+middle.length,shell.length];
}

// Retain the kit's actual surfaces in a single instanced buffer per prototype.
// No low resolution substitute, depth overlap or view-dependent material swap.
// A triangle belongs to exactly one buffer. Only decoration streams in locally.
export class HouseFabric {
  private positions:number[]=[];
  private normals:number[]=[];
  private parts:number[]=[];
  private ao:number[]=[];
  private sashUV:number[]=[];
  private matrices:number[]=[];
  private variations:Spec[]=[];
  private shade=new THREE.Color();
  private normal=new THREE.Vector3();
  private ab=new THREE.Vector3();
  private ac=new THREE.Vector3();

  quad(points:Point[], role:number, color:number, sashUV?:[number,number][]) {
    const [a,b,c]=points;
    this.shade.setHex(color);
    this.ab.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    this.ac.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
    this.normal.crossVectors(this.ab,this.ac).normalize();
    for(const i of [0,1,2,0,2,3]) {
      this.positions.push(...points[i]);
      this.normals.push(this.normal.x,this.normal.y,this.normal.z);
      this.parts.push(role,this.shade.r,this.shade.g,this.shade.b);
      this.ao.push(.94);
      if(sashUV) this.sashUV.push(...sashUV[i]);
      else this.sashUV.push(0,0);
    }
  }

  // 0 walls, 2 roof, 3 plinth, 4 trim, 11 coloured shop roof.
  split(g:THREE.BufferGeometry, role:number, ao?:Float32Array, color?:THREE.Color) {
    const p=g.getAttribute('position'), n=g.getAttribute('normal'), rgb=g.getAttribute('color');
    const ix=g.index?.array, left:number[]=[];
    const surfaces=new Set<string>();
    const pointKey=(v:THREE.Vector3)=>[v.x,v.y,v.z].map(x=>Math.round(x*10000)).join(',');
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    for(let i=0;i<(ix?.length ?? p.count);i+=3) {
      const u=ix?ix[i]:i, v=ix?ix[i+1]:i+1, t=ix?ix[i+2]:i+2;
      a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v);c.fromBufferAttribute(p,t);
      const area=this.ab.subVectors(b,a).cross(this.ac.subVectors(c,a)).length()*.5;
      // Drop zero-area triangles, buried soles and exact duplicate faces.
      // Treat opposite windings as one surface on the double-sided material.
      if(area<1e-7 || Math.max(a.y,b.y,c.y)<.002) continue;
      // The inherited tile kits carry discontinuous raised strips over a
      // solid pitch. Continuous tile rows now follow the pitch in the shader.
      // Preserve drip caps, gable edges, ridges and all structural faces.
      if(role===2 && area<.05) {
        const x=Math.max(a.x,b.x,c.x)-Math.min(a.x,b.x,c.x);
        const z=Math.max(a.z,b.z,c.z)-Math.min(a.z,b.z,c.z);
        const rise=Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y);
        const span=Math.max(x,z);
        if(span>.44 && span<1.46 && Math.min(x,z)<.085 && rise>.12) continue;
      }
      const faceKey=[pointKey(a),pointKey(b),pointKey(c)].sort().join('|');
      if(surfaces.has(faceKey)) continue;
      surfaces.add(faceKey);
      const lowStone=role===3 && Math.max(a.y,b.y,c.y)<.65;
      const keep=role===0 || (role===2 ? area>.05 : lowStone ? area>1.22 :
        role===3 ? area>.44 : role===11 ? area>.31 : area>.41);
      if (!keep) { left.push(u,v,t); continue; }
      for(const id of [u,v,t]) {
        this.positions.push(p.getX(id),p.getY(id),p.getZ(id));
        this.normals.push(n.getX(id),n.getY(id),n.getZ(id));
        // The shop's main pitches use the same spaced courses as tiled houses.
        const surface=role===11 && Math.abs(n.getY(id))>.58 && Math.abs(n.getY(id))<.999
          && Math.min(a.y,b.y,c.y)>4.7 ? 2 : role;
        this.parts.push(surface,rgb?.getX(id) ?? color?.r ?? .13,rgb?.getY(id) ?? color?.g ?? .075,rgb?.getZ(id) ?? color?.b ?? .048);
        this.ao.push(ao?.[id] ?? .95);
        this.sashUV.push(0,0);
      }
    }
    g.setIndex(left);
    return left.length>0;
  }

  add(m:THREE.Matrix4, spec:Spec) {
    this.matrices.push(...m.elements);
    this.variations.push(spec);
  }

  mesh(name:string, material:THREE.Material) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.normals,3));
    g.setAttribute('aSashUV',new THREE.Float32BufferAttribute(this.sashUV,2));
    g.setAttribute('aPart',new THREE.Float32BufferAttribute(this.parts,4));
    g.setAttribute('bakedAO',new THREE.Float32BufferAttribute(this.ao,1));
    // Merge only identical corners, before instance colours/roles are attached.
    // Normals, UVs and ambient occlusion still split sharp and material seams.
    const indexed=mergeVertices(g,1e-5);
    g.dispose();
    orderEnvelope(indexed);
    attachV22InstancedAttributes(indexed,this.variations);
    indexed.setAttribute('aVertexAO',indexed.getAttribute('bakedAO'));
    indexed.deleteAttribute('bakedAO');
    const mesh=new THREE.InstancedMesh(indexed,material,this.variations.length);
    mesh.instanceMatrix.array.set(this.matrices);
    mesh.name='Fabric_'+name;
    mesh.frustumCulled=false;
    return mesh;
  }
}
