import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { deepStrictEqual, ok } from 'node:assert';

const app = resolve(import.meta.dirname, '..');
const city = resolve(app, process.env.SHIP_CITY_DIR || '../shuyang-3d-app');
const web = join(app, 'dist');
const models = 'models/ship_city/';
const required = [
  'index.html', 'draco/draco_decoder.wasm', 'draco/draco_wasm_wrapper.js',
  models + 'ship_city_instances.json',
  ...['terrain_wall', 'landmarks', 'kit_modules', 'arch_variants_1766',
      'characters_1766', 'wildlife_1766', 'scene_details_1766'].map(id => models + 'ship_city_' + id + '.glb'),
];

function inventory(folder) {
  return Object.fromEntries(readdirSync(folder, { recursive: true })
    .filter(file => statSync(join(folder, file)).isFile())
    .map(file => [file.replaceAll('\\', '/'), createHash('sha256').update(readFileSync(join(folder, file))).digest('hex')]));
}
function verifyCity(dir) {
  for (const file of required) ok(statSync(join(dir, file)).size > 0, 'Empty file: ' + file);
  const hashes = inventory(dir);
  const scripts = Object.keys(hashes).filter(file => file.startsWith('assets/') && file.endsWith('.js'))
    .map(file => readFileSync(join(dir, file), 'utf8')).join('\n');
  for (const file of required.filter(f => f.startsWith(models))) {
    ok(scripts.includes(hashes[file].slice(0, 16)), 'Stale asset version: ' + file);
  }
  return hashes;
}

function build(folder) {
  const proc = spawnSync(process.execPath, [join(folder, 'node_modules/vite/bin/vite.js'), 'build', '--configLoader', 'runner'], {
    cwd: folder, stdio: 'inherit', env: { ...process.env, VITE_BASE_PATH: '/3d/', VITE_SHIP_CITY_3D_URL: '/3d/' },
  });
  if (proc.error) throw proc.error;
  if (proc.status !== 0) throw new Error('Build failed in ' + folder);
}

const action = process.argv[2] || 'build';
ok(['build', 'verify', 'android'].includes(action), 'Unexpected action');
ok(existsSync(join(city, 'src/shipCity3d/ShipCityEngine.ts')), 'Missing ship city project. Set SHIP_CITY_DIR or check out both projects.');
if (action === 'build') build(city);
const origin = join(city, 'dist');
const manifest = verifyCity(origin);
const target = join(web, '3d');
if (action === 'build') {
  build(app);
  ok(!existsSync(target), 'Unexpected 3d output from main build');
  cpSync(origin, target, { recursive: true, force: false, errorOnExist: true });
}
ok(statSync(join(web, 'index.html')).size > 0);
deepStrictEqual(verifyCity(target), manifest);
console.log('3D verified by SHA-256:', Object.keys(manifest).length, 'files');
if (action === 'android') {
  const native = resolve(app, process.env.ANDROID_PROJECT || 'tools/android/android', 'app/src/main/assets/public');
  const packed = inventory(native);
  const expected = inventory(web);
  for (const [file, hash] of Object.entries(expected)) ok(packed[file] === hash, 'Missing or stale Android file: ' + file);
  deepStrictEqual(verifyCity(join(native, '3d')), manifest);
  console.log('Native web assets verified:', Object.keys(expected).length);
}
