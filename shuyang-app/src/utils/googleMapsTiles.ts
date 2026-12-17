import type { GoogleMapType } from '../data/shuyangData';

/**
 * Google Maps Platform Map Tiles API (2D Raster Tiles) 轻量封装。
 * 规范：
 * 1. 先调用 POST https://tile.googleapis.com/v1/createSession?key=KEY 获取 session token；
 * 2. 再按 Web Mercator XYZ 拉取 https://tile.googleapis.com/v1/2dtiles/{z}/{x}/{y}?session=...&key=...；
 * 3. Session 通常有效期约两周，缓存至内存与 localStorage，并在过期前自动续期；
 * 4. 严禁在代码中硬编码 API Key，仅从环境变量 VITE_GOOGLE_MAPS_API_KEY 读取。
 */

const SESSION_ENDPOINT = 'https://tile.googleapis.com/v1/createSession';
const TILE_2D_BASE = 'https://tile.googleapis.com/v1/2dtiles';
const VIEWPORT_ENDPOINT = 'https://tile.googleapis.com/tile/v1/viewport';
const STORAGE_PREFIX = 'shuyang_gmaps_tile_session_v1';
const EXPIRY_SAFETY_BUFFER_MS = 5 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 6000;

export type GoogleTileErrorCode =
  | 'missing_key'
  | 'timeout'
  | 'auth_error'
  | 'network_error'
  | 'invalid_response';

export class GoogleTileSessionError extends Error {
  readonly code: GoogleTileErrorCode;
  readonly status?: number;

  constructor(code: GoogleTileErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'GoogleTileSessionError';
    this.code = code;
    this.status = status;
  }
}

export interface GoogleSessionRequestPayload {
  mapType: GoogleMapType;
  language: string;
  region: string;
  scale: 'scaleFactor1x' | 'scaleFactor2x' | 'scaleFactor4x';
  highDpi: boolean;
  layerTypes?: ('layerRoadmap' | 'layerStreetview' | 'layerTraffic')[];
}

export interface GoogleTileSession {
  session: string;
  expiryMs: number;
  tileWidth: number;
  tileHeight: number;
  imageFormat: string;
  mapType: GoogleMapType;
}

export const GOOGLE_MAP_TYPE_META: Record<
  GoogleMapType,
  { label: string; shortLabel: string; swipeLabel: string; desc: string }
> = {
  roadmap: {
    label: '街道',
    shortLabel: '街道',
    swipeLabel: '今 · Google 街道',
    desc: '中文标注与现代路网',
  },
  satellite: {
    label: '卫星',
    shortLabel: '卫星',
    swipeLabel: '今 · Google 卫星',
    desc: '高分影像（WGS-84 自动对齐）',
  },
  terrain: {
    label: '地形',
    shortLabel: '地形',
    swipeLabel: '今 · Google 地形',
    desc: '山川地貌与路网注记',
  },
};

const memoryCache = new Map<string, GoogleTileSession>();
const inflightRequests = new Map<string, Promise<GoogleTileSession>>();

/** 安全读取环境变量中的 Google Maps API Key（兼容 Vite 与 Node/tsx 脚本运行态） */
export function getGoogleMapsApiKey(): string {
  const metaEnv = (
    import.meta as ImportMeta & { env?: Record<string, string | undefined> }
  ).env;
  const key = metaEnv?.VITE_GOOGLE_MAPS_API_KEY;
  return typeof key === 'string' ? key.trim() : '';
}

export function hasGoogleMapsApiKey(apiKey: string = getGoogleMapsApiKey()): boolean {
  return apiKey.trim().length > 0;
}

/** 构造官方 createSession 请求体；terrain 依规范强制附加 layerRoadmap */
export function buildGoogleSessionPayload(
  mapType: GoogleMapType,
): GoogleSessionRequestPayload {
  const base: GoogleSessionRequestPayload = {
    mapType,
    language: 'zh-CN',
    region: 'CN',
    scale: 'scaleFactor2x',
    highDpi: true,
  };
  if (mapType === 'terrain') {
    base.layerTypes = ['layerRoadmap'];
  }
  return base;
}

/** 生成与 API Key 指纹绑定的缓存键，避免更换 Key 后命中旧 Session */
function makeCacheKey(mapType: GoogleMapType, apiKey: string): string {
  let hash = 5381;
  for (let i = 0; i < apiKey.length; i++) {
    hash = ((hash << 5) + hash + apiKey.charCodeAt(i)) >>> 0;
  }
  return `${STORAGE_PREFIX}:${mapType}:${hash.toString(36)}`;
}

function isSessionValid(session: GoogleTileSession | null | undefined): session is GoogleTileSession {
  return Boolean(
    session &&
      typeof session.session === 'string' &&
      session.session.length > 0 &&
      typeof session.expiryMs === 'number' &&
      session.expiryMs - Date.now() > EXPIRY_SAFETY_BUFFER_MS,
  );
}

function readPersistedSession(cacheKey: string): GoogleTileSession | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GoogleTileSession;
    if (isSessionValid(parsed)) {
      return parsed;
    }
    window.localStorage.removeItem(cacheKey);
  } catch {
    // 无痕模式或存储受限时忽略持久化异常
  }
  return null;
}

function writePersistedSession(cacheKey: string, session: GoogleTileSession): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(cacheKey, JSON.stringify(session));
  } catch {
    // 忽略配额或隐私模式异常
  }
}

function removePersistedSession(cacheKey: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(cacheKey);
  } catch {
    // 忽略异常
  }
}

export function invalidateGoogleTileSession(
  mapType: GoogleMapType,
  apiKey: string = getGoogleMapsApiKey(),
): void {
  if (!apiKey) return;
  const cacheKey = makeCacheKey(mapType, apiKey);
  memoryCache.delete(cacheKey);
  removePersistedSession(cacheKey);
}

export interface CreateGoogleSessionOptions {
  apiKey?: string;
  timeoutMs?: number;
  forceRefresh?: boolean;
  fetchImpl?: typeof fetch;
}

/**
 * 获取或创建 Google 2D Map Tiles Session。
 * 优先命中内存 / localStorage 中尚未过期的 Session；并发请求自动去重。
 */
export async function getOrCreateGoogleTileSession(
  mapType: GoogleMapType,
  options: CreateGoogleSessionOptions = {},
): Promise<GoogleTileSession> {
  const apiKey = (options.apiKey ?? getGoogleMapsApiKey()).trim();
  if (!apiKey) {
    throw new GoogleTileSessionError(
      'missing_key',
      '未配置 VITE_GOOGLE_MAPS_API_KEY，请在 .env 中配置已启用 Map Tiles API 的密钥。',
    );
  }

  const cacheKey = makeCacheKey(mapType, apiKey);

  if (!options.forceRefresh) {
    const mem = memoryCache.get(cacheKey);
    if (isSessionValid(mem)) return mem;

    const stored = readPersistedSession(cacheKey);
    if (stored) {
      memoryCache.set(cacheKey, stored);
      return stored;
    }

    const inflight = inflightRequests.get(cacheKey);
    if (inflight) return inflight;
  } else {
    memoryCache.delete(cacheKey);
    removePersistedSession(cacheKey);
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const task = (async (): Promise<GoogleTileSession> => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer =
      controller !== null
        ? setTimeout(() => {
            controller.abort();
          }, timeoutMs)
        : null;

    try {
      const response = await fetchFn(
        `${SESSION_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildGoogleSessionPayload(mapType)),
          signal: controller?.signal,
        },
      );

      if (!response.ok) {
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          throw new GoogleTileSessionError(
            'auth_error',
            `Google Map Tiles API 鉴权失败（HTTP ${response.status}），请检查 API Key、域名白名单及是否启用 Map Tiles API。`,
            response.status,
          );
        }
        throw new GoogleTileSessionError(
          'network_error',
          `Google Map Tiles 会话请求失败（HTTP ${response.status}）。`,
          response.status,
        );
      }

      const data = (await response.json()) as {
        session?: string;
        expiry?: string | number;
        tileWidth?: number;
        tileHeight?: number;
        imageFormat?: string;
      };

      if (!data || typeof data.session !== 'string' || !data.session) {
        throw new GoogleTileSessionError(
          'invalid_response',
          'Google Map Tiles 返回的会话数据缺少有效 session 字段。',
        );
      }

      const expirySeconds = Number(data.expiry);
      const expiryMs =
        Number.isFinite(expirySeconds) && expirySeconds > 0
          ? expirySeconds * 1000
          : Date.now() + 12 * 60 * 60 * 1000;

      const sessionObj: GoogleTileSession = {
        session: data.session,
        expiryMs,
        tileWidth: typeof data.tileWidth === 'number' ? data.tileWidth : 256,
        tileHeight: typeof data.tileHeight === 'number' ? data.tileHeight : 256,
        imageFormat: typeof data.imageFormat === 'string' ? data.imageFormat : 'png',
        mapType,
      };

      memoryCache.set(cacheKey, sessionObj);
      writePersistedSession(cacheKey, sessionObj);
      return sessionObj;
    } catch (err) {
      if (err instanceof GoogleTileSessionError) {
        throw err;
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new GoogleTileSessionError(
          'timeout',
          '连接 Google 地图超时，已自动回退高德实景。',
        );
      }
      throw new GoogleTileSessionError(
        'network_error',
        'Google 地图网络不可达，已自动回退高德实景。',
      );
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  })();

  inflightRequests.set(cacheKey, task);
  try {
    return await task;
  } finally {
    if (inflightRequests.get(cacheKey) === task) {
      inflightRequests.delete(cacheKey);
    }
  }
}

/** 构造 Google 2D Map Tiles 官方瓦片 URL */
export function buildGoogleTileUrl(
  z: number,
  x: number,
  y: number,
  session: string,
  apiKey: string,
): string {
  return `${TILE_2D_BASE}/${z}/${x}/${y}?session=${encodeURIComponent(session)}&key=${encodeURIComponent(apiKey)}`;
}

/**
 * 仅限本地开发态（import.meta.env.DEV）地理校对使用的免绑卡 Google 公开瓦片 URL。
 * 生产构建由调用方通过 import.meta.env.DEV 静态裁剪，不会打包进入线上产物。
 * - roadmap (lyrs=m) / terrain (lyrs=p): gl=cn 下为 GCJ-02，与历史矢量及高德直接对齐；
 * - satellite (lyrs=s): 纯卫星影像为 WGS-84，需配合 gcj02ToWgs84 视口纠偏。
 */
const DEV_CALIBRATION_LYRS: Record<GoogleMapType, string> = {
  roadmap: 'm',
  satellite: 's',
  terrain: 'p',
};

export function buildGoogleDevCalibrationTileUrl(
  mapType: GoogleMapType,
  z: number,
  x: number,
  y: number,
): string {
  const sub = ((x + y) & 3) >>> 0;
  const lyrs = DEV_CALIBRATION_LYRS[mapType];
  return `https://mt${sub}.google.com/vt/lyrs=${lyrs}&hl=zh-CN&gl=cn&x=${x}&y=${y}&z=${z}&scale=2`;
}

/** 查询当前视口的 Google Map Tiles 官方数据版权归属，失败时静默回退默认版权文案 */
export async function fetchGoogleViewportAttribution(params: {
  session: string;
  apiKey: string;
  zoom: number;
  north: number;
  south: number;
  east: number;
  west: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}): Promise<string> {
  const fetchFn = params.fetchImpl ?? globalThis.fetch;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller !== null
      ? setTimeout(() => {
          controller.abort();
        }, params.timeoutMs ?? 4000)
      : null;

  try {
    const query = new URLSearchParams({
      session: params.session,
      key: params.apiKey,
      zoom: String(Math.max(0, Math.min(22, Math.round(params.zoom)))),
      north: params.north.toFixed(5),
      south: params.south.toFixed(5),
      east: params.east.toFixed(5),
      west: params.west.toFixed(5),
    });
    const resp = await fetchFn(`${VIEWPORT_ENDPOINT}?${query.toString()}`, {
      signal: controller?.signal,
    });
    if (!resp.ok) return '© Google';
    const data = (await resp.json()) as { copyright?: string };
    if (typeof data?.copyright === 'string' && data.copyright.trim()) {
      return data.copyright.trim();
    }
    return '© Google';
  } catch {
    return '© Google';
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/** 将内部错误码转成面向用户的简洁中文提示 */
export function formatGoogleTileFallbackNotice(error: unknown): string {
  if (error instanceof GoogleTileSessionError) {
    switch (error.code) {
      case 'missing_key':
        return '未配置 VITE_GOOGLE_MAPS_API_KEY，当前保持高德实景底图。';
      case 'auth_error':
        return 'Google Map Tiles API 鉴权失败（请核对密钥与白名单），已自动回退高德实景。';
      case 'timeout':
        return '连接 Google 地图超时，已自动回退高德实景。';
      default:
        return 'Google 地图暂不可达，已自动回退高德实景。';
    }
  }
  return 'Google 地图暂不可达，已自动回退高德实景。';
}
