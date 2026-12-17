/**
 * 清乾隆三十一年（1766）沭阳古船城 3D 资产缓存加载模块
 */

declare const __SHIP_CITY_ASSET_HASHES__: Record<string, string> | undefined;

function modelUrl(name: string) {
  const versions = typeof __SHIP_CITY_ASSET_HASHES__ === 'undefined' ? {} : __SHIP_CITY_ASSET_HASHES__;
  return `${BASE_URL}models/ship_city/${name}?v=${versions[name] ?? 'local'}`;
}

const BASE_URL = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');

export const SHIP_CITY_PRELOAD_URLS = {
  dracoWasm: `${BASE_URL}draco/draco_decoder.wasm`,
  dracoWrapper: `${BASE_URL}draco/draco_wasm_wrapper.js`,
  terrainWall: modelUrl('ship_city_terrain_wall.glb'),
  landmarks: modelUrl('ship_city_landmarks.glb'),
  kitModules: modelUrl('ship_city_kit_modules.glb'),
  instances: modelUrl('ship_city_instances.json'),
  characters1766: modelUrl('ship_city_characters_1766.glb'),
  wildlife1766: modelUrl('ship_city_wildlife_1766.glb'),
  archVariants1766: modelUrl('ship_city_arch_variants_1766.glb'),
  sceneDetails1766: modelUrl('ship_city_scene_details_1766.glb'),
} as const;

/** 模块级二进制/JSON 缓存（避免重复网络请求） */
const arrayBufferCache = new Map<string, Promise<ArrayBuffer>>();
let instancesJsonCache: Promise<unknown> | null = null;

export function fetchCachedArrayBuffer(url: string): Promise<ArrayBuffer> {
  const existing = arrayBufferCache.get(url);
  if (existing) return existing;
  const p = fetch(url, { credentials: 'same-origin' })
    .then((res) => {
      if (!res.ok) throw new Error(`3D 资产加载失败 (HTTP ${res.status}): ${url}`);
      return res.arrayBuffer();
    })
    .catch((err) => {
      arrayBufferCache.delete(url);
      throw err;
    });
  arrayBufferCache.set(url, p);
  return p;
}

export function fetchCachedInstancesJson<T = unknown>(): Promise<T> {
  if (!instancesJsonCache) {
    instancesJsonCache = fetch(SHIP_CITY_PRELOAD_URLS.instances, { credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) throw new Error(`实例化清单加载失败 (HTTP ${res.status})`);
        return res.json();
      })
      .catch((err) => {
        instancesJsonCache = null;
        throw err;
      });
  }
  return instancesJsonCache as Promise<T>;
}
