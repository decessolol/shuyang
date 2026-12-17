import * as THREE from 'three';

type Update = (eye: THREE.Frustum, light: THREE.Frustum | null) => void;

// Use the actual bounds of the triangles in each bin. A gable or bridge may
// extend far beyond its centroid's cell. Keep one indexed draw per material.
function landmarkBatch(mesh: THREE.Mesh): Update | undefined {
  const g = mesh.geometry;
  const pos = g.getAttribute('position');
  const index = g.index;
  if (!pos || !index || index.count < 9000 || g.groups.length ||
      g.drawRange.start !== 0 || g.drawRange.count < index.count ||
      Array.isArray(mesh.material) || mesh.material.transparent) return;
  mesh.updateWorldMatrix(true, false);
  const cells = new Map<number, { box: THREE.Box3; ids: number[] }>();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const src = index.array;
  for (let i = 0; i < index.count; i += 3) {
    a.fromBufferAttribute(pos, src[i]);
    b.fromBufferAttribute(pos, src[i + 1]);
    c.fromBufferAttribute(pos, src[i + 2]);
    const key = Math.floor((a.x + b.x + c.x) / 144) * 65536 + Math.floor((a.z + b.z + c.z) / 144);
    let cell = cells.get(key);
    if (!cell) {
      cell = { box: new THREE.Box3(), ids: [] };
      cells.set(key, cell);
    }
    cell.box.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    cell.ids.push(src[i], src[i + 1], src[i + 2]);
  }
  if (cells.size < 2) return;
  const bins = Array.from(cells.values(), cell => ({
    box: cell.box.applyMatrix4(mesh.matrixWorld).expandByScalar(0.15),
    indices: src instanceof Uint16Array ? new Uint16Array(cell.ids) : new Uint32Array(cell.ids),
    visible: false,
  }));
  // Replace the attribute before its first upload. Keep the original vertex
  // streams (AO, normals, material UVs) and the full bounding sphere intact.
  const dest = new THREE.BufferAttribute(src.slice(), 1).setUsage(THREE.DynamicDrawUsage);
  g.setIndex(dest);
  let initialized = false;
  return (eye, light) => {
    let changed = !initialized;
    for (const bin of bins) {
      const visible = eye.intersectsBox(bin.box) || !!(light && mesh.castShadow && light.intersectsBox(bin.box));
      if (visible !== bin.visible) changed = true;
      bin.visible = visible;
    }
    if (!changed) return;
    initialized = true;
    let used = 0;
    for (const bin of bins) {
      if (!bin.visible) continue;
      dest.array.set(bin.indices, used);
      used += bin.indices.length;
    }
    g.setDrawRange(0, used);
    dest.clearUpdateRanges();
    if (used) {
      dest.addUpdateRange(0, used);
      dest.needsUpdate = true;
    }
  };
}

// Only for fixed transforms. Moving people, water and proximity-streamed props
// have their own writers and never enter this cache.
function instanceBatch(mesh: THREE.InstancedMesh, hidden?: Uint8Array): Update {
  mesh.updateWorldMatrix(true, false);
  mesh.computeBoundingSphere();
  const g = mesh.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const attrs = [mesh.instanceMatrix];
  if (mesh.instanceColor) attrs.push(mesh.instanceColor);
  for (const attr of Object.values(g.attributes)) {
    if (attr instanceof THREE.InstancedBufferAttribute) attrs.push(attr);
  }
  const streams = attrs.map(attr => ({ attr, src: attr.array.slice() }));
  const mat = new THREE.Matrix4();
  const bounds = Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, mat);
    const sphere = g.boundingSphere!.clone().applyMatrix4(mat).applyMatrix4(mesh.matrixWorld);
    sphere.radius += 1; // leave room for vegetation sway and battlement edges
    return sphere;
  });
  const live = new Uint8Array(bounds.length).fill(1);
  return (eye, light) => {
    let changed = false, count = 0;
    for (let i = 0; i < bounds.length; i++) {
      const active = !hidden?.[i] && (eye.intersectsSphere(bounds[i]) ||
        !!(light && mesh.castShadow && light.intersectsSphere(bounds[i]))) ? 1 : 0;
      if (active !== live[i]) changed = true;
      live[i] = active;
      if (!active) continue;
      if (changed) {
        for (const { attr, src } of streams) {
          const n = attr.itemSize;
          for (let j = 0; j < n; j++) attr.array[count * n + j] = src[i * n + j];
        }
      }
      count++;
    }
    mesh.count = count;
    if (changed && count) for (const { attr } of streams) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, count * attr.itemSize);
      attr.needsUpdate = true;
    }
  };
}

export class CityVisibility {
  private updates: Update[] = [];
  private envelopes: THREE.BufferGeometry[]=[];
  private detail=0;
  private height=720;
  setViewportHeight(height:number) {
    if(height!==this.height) {this.height=Math.max(1,height);this.revision=-1;}
  }
  private eye = new THREE.Frustum();
  private view = new THREE.Matrix4();
  private last = new THREE.Matrix4();
  private revision = -1;
  private lastShadow = false;
  addLandmark(mesh: THREE.Mesh) {
    const update = landmarkBatch(mesh);
    if (update) this.updates.push(update);
    this.revision = -1;
  }
  addInstances(mesh: THREE.InstancedMesh, hidden?: Uint8Array) {
    if(mesh.geometry.userData.envelope) this.envelopes.push(mesh.geometry);
    this.updates.push(instanceBatch(mesh, hidden));
    this.revision = -1;
  }
  update(camera: THREE.PerspectiveCamera, revision: number, shadow?: THREE.DirectionalLight) {
    camera.updateMatrixWorld();
    this.view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!shadow && !this.lastShadow && revision === this.revision && this.last.equals(this.view)) return;
    // Conservative world units per pixel at the closest possible rooftop.
    // Hysteresis avoids oscillating around either threshold while orbiting.
    const pixel=Math.max(0,camera.position.y-15)*2/(this.height*camera.projectionMatrix.elements[5]);
    const farLimit=this.detail===2 ? .53 : .62;
    const midLimit=this.detail ? .245 : .30;
    this.detail=pixel>farLimit ? 2 : pixel>midLimit ? 1 : 0;
    for(const g of this.envelopes) g.setDrawRange(0,g.userData.envelope[this.detail]);
    this.last.copy(this.view);
    this.revision = revision;
    this.lastShadow = !!shadow;
    this.eye.setFromProjectionMatrix(this.view);
    // On frames that refresh the shadow map, keep off-camera casters as well.
    if (shadow) {
      shadow.updateMatrixWorld();
      shadow.target.updateMatrixWorld();
      shadow.shadow.updateMatrices(shadow);
    }
    const light = shadow?.shadow.getFrustum() ?? null;
    for (const update of this.updates) update(this.eye, light);
  }
  clear() { this.envelopes.length=0; this.updates.length = 0; }
}
