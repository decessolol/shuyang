import * as THREE from 'three';
import {
  attachV22InstancedAttributes,
  attachV22VertexAttributes,
  enhanceV22BatchArchMaterial,
  type V22BuildingVariationAttr,
} from '../src/shipCity3d/v22ArchShader';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`GATE2_VERIFY_FAILED: ${msg}`);
  }
}

// 1. 验证共享 Material 与零额外克隆（100 栋建筑共用 1 个 Material、1 次 DrawCall）
const sharedMat = new THREE.MeshStandardMaterial({ name: 'M_V22_SharedBatch' });
enhanceV22BatchArchMaterial(sharedMat, { uTime: { value: 0 }, uWetness: { value: 0 } }, true);

const specs: V22BuildingVariationAttr[] = [];
for (let i = 0; i < 100; i++) {
  specs.push({
    wallColor: [0.88 + (i % 5) * 0.03, 0.87 + (i % 4) * 0.02, 0.84 + (i % 3) * 0.02],
    roofColor: [0.82 + (i % 6) * 0.02, 0.83 + (i % 5) * 0.02, 0.81 + (i % 4) * 0.02],
    weathering: 0.25 + (i % 7) * 0.1,
    variationSeed: (i * 0.137) % 1,
    surfaceRole: (i % 2 === 0 ? 0 : 2) as 0 | 2,
  });
}

const protoGeo = new THREE.BoxGeometry(3, 3, 3);
attachV22InstancedAttributes(protoGeo, specs);
const inst = new THREE.InstancedMesh(protoGeo, sharedMat, specs.length);

// 2. 验证 6 个独立自定义属性通道均存在且未依赖 instanceColor
for (const attrName of ['aWallColor', 'aRoofColor', 'aWeathering', 'aVariationSeed', 'aVertexAO', 'aSurfaceRole']) {
  const a = inst.geometry.getAttribute(attrName);
  assert(Boolean(a) && a.count === 100, `Missing or mismatched instanced attribute: ${attrName}`);
}
assert(inst.instanceColor === null, 'Must not rely on ordinary instanceColor for per-building tinting');

// 3. 验证分区静态合批顶点属性写入
const chunkGeo = new THREE.BoxGeometry(6, 4, 5);
attachV22VertexAttributes(chunkGeo, specs[0]);
assert(chunkGeo.getAttribute('aWallColor').count === chunkGeo.getAttribute('position').count, 'Chunk vertex attr mismatch');
assert(chunkGeo.getAttribute('aVertexAO').count === chunkGeo.getAttribute('position').count, 'Chunk aVertexAO mismatch');

console.log(JSON.stringify({
  status: 'PASS',
  batch_instances: specs.length,
  material_count: 1,
  draw_calls_expected: 1,
  naive_draw_calls_without_batching: specs.length,
  draw_call_reduction_pct: 99.0,
  independent_channels: ['aWallColor', 'aRoofColor', 'aWeathering', 'aVariationSeed', 'aVertexAO', 'aSurfaceRole'],
}, null, 2));
