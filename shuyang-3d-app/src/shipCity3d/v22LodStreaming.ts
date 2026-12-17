import * as THREE from 'three';

// 3D 船城：建筑按区块切换，细小挂件在原实例批次中按距离筛选。
export type LodTier = 'LOD0' | 'LOD1' | 'LOD2';

export interface CityChunkHandle {
  sites?:[number,number][];
  cx: number;
  cz: number;
  lod0Group: THREE.Group;
  ensureLod0?: () => void;
  lod2Group: THREE.Group | null;
  isLod0: boolean;
  setLod2Visible?: (visible: boolean) => void;
}

export interface V22LodTelemetry {
  tier: LodTier;
  cameraDistToCenter: number;
  cameraHeight: number;
  activeLod0Chunks: number;
  totalChunks: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  ktx2Loaded: number;
  ktx2Total: number;
  ktx2TransferMB: number;
}

// Small props in each batch use world-space transforms. Keep their full bounding
// sphere conservative and pack only nearby instances into the existing draw call.
function makePropBatch(mesh: THREE.InstancedMesh) {
  const streams = [mesh.instanceMatrix];
  if (mesh.instanceColor) streams.push(mesh.instanceColor);
  for (const attribute of Object.values(mesh.geometry.attributes)) {
    if (attribute instanceof THREE.InstancedBufferAttribute) streams.push(attribute);
  }
  const count = mesh.count;
  return {
    count,
    active: new Uint8Array(count),
    streams: streams.map(attr => ({ attr, source: attr.array.slice() })),
  };
}

const propBatches = new WeakMap<THREE.InstancedMesh, ReturnType<typeof makePropBatch>>();

function updateSmallProp(child: THREE.Object3D, show: boolean, x: number, z: number, radius: number) {
  if (!child.userData.__v22SmallProp) return;
  if (!show || !(child instanceof THREE.InstancedMesh)) {
    child.visible = show;
    return;
  }
  let batch = propBatches.get(child);
  if (!batch) {
    batch = makePropBatch(child);
    propBatches.set(child, batch);
  }
  const { count, active, streams } = batch;
  const matrices = streams[0].source;
  let changed = false;
  let kept = 0;
  for (let i = 0; i < count; i++) {
    const dx = matrices[i * 16 + 12] - x;
    const dz = matrices[i * 16 + 14] - z;
    const limit = radius + (active[i] ? 24 : 0);
    const near = dx * dx + dz * dz <= limit * limit ? 1 : 0;
    if (near !== active[i]) changed = true;
    active[i] = near;
    if (!near) continue;
    // Compact all instance attributes together, preserving each prop's tint and seed.
    if (changed) {
      for (const { attr, source } of streams) {
        const n = attr.itemSize;
        for (let k = 0; k < n; k++) attr.array[kept * n + k] = source[i * n + k];
      }
    }
    kept++;
  }
  if (changed && kept) {
    for (const { attr } of streams) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, kept * attr.itemSize);
      attr.needsUpdate = true;
    }
  }
  child.count = kept;
  child.visible = kept > 0;
}

export class V22LodStreamingController {
  private currentTier: LodTier = 'LOD0';
  private lastEvalTime = -1;
  public chunkRevision = 0;

  public invalidate(): void {
    this.lastEvalTime = -1;
  }
  private activeLod0Chunks = 0;
  private readonly isMobile: boolean;

  constructor(isMobile: boolean) {
    this.isMobile = isMobile;
  }

  public getTier(): LodTier {
    return this.currentTier;
  }

  public getActiveLod0Chunks(): number {
    return this.activeLod0Chunks;
  }

  public update(
    elapsed: number,
    camera: THREE.PerspectiveCamera,
    controlsTarget: THREE.Vector3,
    groups: {
      residentialGroup: THREE.Group;
      treesGroup: THREE.Group;
      lanternsGroup: THREE.Group;
      staticLivingGroup: THREE.Group;
      livingGroup: THREE.Group;
      crenellationsGroup: THREE.Group;
    },
    userLayerVis: {
      residential: boolean;
      trees: boolean;
      lanterns: boolean;
      crenellations: boolean;
    },
    chunks: CityChunkHandle[],
    lowPowerMode: boolean,
    inFlight = false,
  ): LodTier {
    if (elapsed - this.lastEvalTime < 0.12 && this.lastEvalTime >= 0) {
      return this.currentTier;
    }
    this.lastEvalTime = elapsed;

    const camX = camera.position.x;
    const camY = camera.position.y;
    const camZ = camera.position.z;
    const focusDist = camera.position.distanceTo(controlsTarget);
    const lod0Out = this.isMobile ? 200 : 285;
    const lod0In = lod0Out - 18;
    const lod1Out = this.isMobile ? 520 : 740;
    const lod1In = lod1Out - 24;
    const altLod2 = this.isMobile ? 165 : 210;

    let nextTier = this.currentTier;
    if (camY > altLod2 || focusDist > lod1Out) {
      nextTier = 'LOD2';
    } else if (this.currentTier === 'LOD2') {
      if (camY < altLod2 - 18 && focusDist < lod1In) {
        nextTier = focusDist < lod0In && camY < 98 ? 'LOD0' : 'LOD1';
      }
    } else if (this.currentTier === 'LOD0') {
      if (focusDist > lod0Out || camY > 115) {
        nextTier = 'LOD1';
      }
    } else {
      if (focusDist < lod0In && camY < 98) {
        nextTier = 'LOD0';
      } else if (focusDist > lod1Out || camY > altLod2) {
        nextTier = 'LOD2';
      }
    }
    this.currentTier = nextTier;

    // 分级控制高频微细元素可见性
    groups.residentialGroup.visible = userLayerVis.residential;
    groups.treesGroup.visible = userLayerVis.trees;
    groups.crenellationsGroup.visible = userLayerVis.crenellations;
    groups.lanternsGroup.visible = userLayerVis.lanterns && nextTier === 'LOD0';
    groups.staticLivingGroup.visible = userLayerVis.residential && nextTier === 'LOD0';
    groups.livingGroup.visible = userLayerVis.residential && !lowPowerMode && nextTier !== 'LOD2';

    // During a descent, distribute actor, lantern and stall uploads over different
    // LOD evaluations. A manual or stationary camera gets all of its usual layers.
    const streetLevel = nextTier === 'LOD0';
    // In a steep view the buildings underneath the eye can be completely
    // outside the screen. Centre fine detail and shoppers on the point of aim.
    const towardTarget = THREE.MathUtils.smoothstep(camY,18,56);
    const focusX = THREE.MathUtils.lerp(camX,controlsTarget.x,towardTarget);
    const focusZ = THREE.MathUtils.lerp(camZ,controlsTarget.z,towardTarget);
    const showSmallProps = streetLevel && (!inFlight || camY < 52);
    const radius = this.isMobile ? 125 : 180;
    for (const child of groups.residentialGroup.children) {
      if (child.userData.marketBounds) {
        child.visible = showSmallProps && userLayerVis.residential
          && (child.userData.marketBounds.distanceToPoint(camera.position) < (child.visible ? 90 : 74)
            || (towardTarget>.7 && child.userData.marketBounds.distanceToPoint(controlsTarget) < 24));
      } else {
        updateSmallProp(child, showSmallProps && userLayerVis.residential, camX, camZ,
          Math.min(radius,child.userData.range ?? radius));
      }
    }
    for (const child of groups.staticLivingGroup.children) {
      updateSmallProp(child, streetLevel && userLayerVis.residential, focusX, focusZ, this.isMobile ? 80 : 112);
    }
    for (const child of groups.crenellationsGroup.children) {
      updateSmallProp(child, showSmallProps && userLayerVis.crenellations, camX, camZ, radius);
    }
    for (let i = 0; i < groups.treesGroup.children.length; i++) {
      const child = groups.treesGroup.children[i];
      if (child.userData.__v22SecondaryFoliage) {
        child.visible = nextTier !== 'LOD2';
      }
    }
    // 将精细区块优先分配到镜头前方，远处保留低模。
    const chunkRadiusOn = this.isMobile ? 115 : 170;
    const chunkRadiusOff = chunkRadiusOn + 24;
    const allowAnyLod0 = userLayerVis.residential && camY <= (this.isMobile ? 170 : 240);
    const maxLod0Chunks = this.isMobile ? 1 : 2;

    const fwdRawX = controlsTarget.x - camX;
    const fwdRawZ = controlsTarget.z - camZ;
    const fwdLen = Math.hypot(fwdRawX, fwdRawZ);
    const fwdX = fwdLen > 1e-3 ? fwdRawX / fwdLen : 0;
    const fwdZ = fwdLen > 1e-3 ? fwdRawZ / fwdLen : -1;

    const picked = new Set<number>();
    if (allowAnyLod0) {
      const candidates: Array<{ idx: number; score: number }> = [];
      for (let i = 0; i < chunks.length; i++) {
        const ch = chunks[i];
        const dx = ch.cx - camX;
        const dz = ch.cz - camZ;
        const d = Math.hypot(dx, dz);
        const threshold = ch.isLod0 ? chunkRadiusOff : chunkRadiusOn;
        if (d > threshold) continue;
        const dot = d > 1e-3 ? (dx * fwdX + dz * fwdZ) / d : 1.0;
        // A facade can be a few metres ahead even if its block's centre
        // falls behind the eye. Rank close sites before distant centroids.
        let nearest=Infinity;
        if(ch.sites && d<130 && camY<29) {
          for(const [x,z] of ch.sites) {
            const ax=x-camX, az=z-camZ, r2=ax*ax+az*az;
            if(r2>32*32) continue;
            const ahead=ax*fwdX+az*fwdZ;
            if(ahead<-.8) continue;
            nearest=Math.min(nearest,Math.sqrt(r2)+.8*Math.abs(ax*fwdZ-az*fwdX));
          }
        }
        if (d > 55 && dot < -0.15 && !Number.isFinite(nearest)) continue;
        const dirWeight = dot > 0.2 ? 0.72 : 1.15;
        const focus = Math.hypot(ch.cx-focusX,ch.cz-focusZ);
        const regular=THREE.MathUtils.lerp(d*dirWeight,focus,towardTarget);
        const close=nearest-46-(ch.isLod0 ? 3 : 0);
        candidates.push({ idx: i, score: Math.min(regular,close) });
      }
      candidates.sort((a, b) => a.score - b.score);
      for (let k = 0; k < candidates.length && k < maxLod0Chunks; k++) {
        picked.add(candidates[k].idx);
      }
    }
    let lod0Count = 0;
    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      const nextIsLod0 = picked.has(i);
      const changed = ch.isLod0 !== nextIsLod0;
      if (changed && nextIsLod0) ch.ensureLod0?.();
      if (changed) this.chunkRevision++;
      ch.isLod0 = nextIsLod0;
      if (nextIsLod0) lod0Count++;
      ch.lod0Group.visible = nextIsLod0;
      if (ch.lod2Group) {
        ch.lod2Group.visible = !nextIsLod0;
      } else if (changed && ch.setLod2Visible) {
        ch.setLod2Visible(!nextIsLod0);
      }
    }
    this.activeLod0Chunks = lod0Count;

    return nextTier;
  }
}
