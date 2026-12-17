import { strict as assert } from 'node:assert';
import * as THREE from 'three';
import { dryEastBank, mountLanternBrackets, type TransformTuple } from '../src/shipCity3d/archAndLandscape';
import { ATMOSPHERE_CONFIGS, CITY_CAMERA_PRESETS, CITY_LANDMARKS, SITE_ID_TO_3D_LANDMARK } from '../src/shipCity3d/types';

const shore = new THREE.Group();
function surface(name: string, x: number, y: number, span: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(span, 50).rotateX(-Math.PI / 2));
  mesh.name = name;
  mesh.position.set(x, y, 100);
  shore.add(mesh);
}
const sites: TransformTuple[] = [[748, 0, 100, 0, 1], [760, 0, 100, 0, 1], [771, 0, 100, 0, 1], [780, 0, 100, 0, 1]];
const source = { KIT_house_single_row: sites, KIT_lantern: sites, authored: sites };
assert.equal(dryEastBank(shore, source), source);
surface('TW_water', 750, -1.35, 44);
surface('TW_earth', 750, -1.55, 44);
surface('TW_shangsi_earth', 760, -0.18, 6);
surface('TW_road_stone', 771, 0.10, 3);
const result = dryEastBank(shore, source);
assert.deepEqual(result.KIT_house_single_row, sites.slice(1));
assert.deepEqual(result.KIT_lantern, sites.slice(1));
assert.equal(result.authored, sites);
assert.equal(sites.length, 4);

const group = new THREE.Group();
mountLanternBrackets([[-15.4, 4.2, 124.2, 0, 0.85], [-0.6, 4.2, 114.8, 0, 0.85]], group);
const batch = group.children[0] as THREE.InstancedMesh;
assert.equal(batch.count, 6);
const matrix = new THREE.Matrix4();
batch.getMatrixAt(2, matrix);
assert(Math.abs(matrix.elements[12] + 15.4) < 1e-4);
assert(matrix.elements[13] - matrix.elements[5] / 2 <= 4.2 + 0.27 * 0.85);
const ids = new Set(CITY_LANDMARKS.map(x => x.id));
for (const id of Object.values(SITE_ID_TO_3D_LANDMARK)) assert(ids.has(id), id);
assert(CITY_CAMERA_PRESETS.some(p => p.id === 'streetWalk'));
assert.deepEqual(Object.keys(ATMOSPHERE_CONFIGS).sort(), ['day', 'dusk', 'mist']);
console.log('East-bank scenery, authored data, supports and landmark targets passed.');
