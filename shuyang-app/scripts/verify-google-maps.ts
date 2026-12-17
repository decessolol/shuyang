/* Google 地图（Map Tiles API）接入自检：坐标反算精度 / Session 规范与缓存 / 异常降级 / UI 接入点 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';
import {
  gcj02ToWgs84,
  haversineDistanceMeters,
  wgs84ToGcj02,
} from '../src/utils/coordTransform';
import {
  buildGoogleDevCalibrationTileUrl,
  buildGoogleSessionPayload,
  buildGoogleTileUrl,
  formatGoogleTileFallbackNotice,
  getOrCreateGoogleTileSession,
  GoogleTileSessionError,
  invalidateGoogleTileSession,
} from '../src/utils/googleMapsTiles';

const checks: { name: string; ok: boolean; detail?: string }[] = [];
const assert = (name: string, ok: boolean, detail?: string) => {
  checks.push({ name, ok, detail });
};

const read = (rel: string) =>
  readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');

async function main() {
  // ===== 1. GCJ-02 <-> WGS-84 坐标反算精度 =====
  const shuyangPoints: [string, [number, number]][] = [
    ['迎薰门', [118.774203, 34.133891]],
    ['承晖门', [118.78127, 34.13068]],
    ['建陵山', [118.45, 34.28]],
    ['高沟', [119.13, 34.0]],
  ];

  for (const [label, gcj] of shuyangPoints) {
    const wgs = gcj02ToWgs84(gcj[0], gcj[1]);
    const backGcj = wgs84ToGcj02(wgs[0], wgs[1]);
    const roundTripErrorMeters = haversineDistanceMeters(gcj, backGcj);
    const shiftMeters = haversineDistanceMeters(gcj, wgs);
    assert(
      `${label} GCJ-02→WGS-84 正反算闭环误差 < 0.05m`,
      roundTripErrorMeters < 0.05,
      `误差 ${roundTripErrorMeters.toFixed(6)}m`,
    );
    assert(
      `${label} 火星坐标偏移量在合理范围 (200m–800m)`,
      shiftMeters > 200 && shiftMeters < 800,
      `偏移 ${shiftMeters.toFixed(1)}m`,
    );
  }

  const london: [number, number] = [-0.1276, 51.5072];
  const londonOut = gcj02ToWgs84(london[0], london[1]);
  assert(
    '境外坐标保持恒等不纠偏',
    londonOut[0] === london[0] && londonOut[1] === london[1],
  );

  // ===== 2. Google Map Tiles API Session 请求体与 URL 规范 =====
  const roadmapPayload = buildGoogleSessionPayload('roadmap');
  const satellitePayload = buildGoogleSessionPayload('satellite');
  const terrainPayload = buildGoogleSessionPayload('terrain');

  assert(
    'roadmap 请求体包含中文高分参数',
    roadmapPayload.mapType === 'roadmap' &&
      roadmapPayload.language === 'zh-CN' &&
      roadmapPayload.region === 'CN' &&
      roadmapPayload.scale === 'scaleFactor2x' &&
      roadmapPayload.highDpi === true &&
      roadmapPayload.layerTypes === undefined,
  );
  assert(
    'satellite 请求体不强制附加路网层（便于 WGS-84 精准对齐）',
    satellitePayload.mapType === 'satellite' &&
      satellitePayload.highDpi === true &&
      satellitePayload.layerTypes === undefined,
  );
  assert(
    'terrain 请求体按官方规范附加 layerRoadmap',
    terrainPayload.mapType === 'terrain' &&
      Array.isArray(terrainPayload.layerTypes) &&
      terrainPayload.layerTypes.includes('layerRoadmap'),
  );

  const sampleUrl = buildGoogleTileUrl(15, 27197, 13095, 'tok+1/2', 'key=abc');
  assert(
    '2D 瓦片 URL 路径与参数正确编码',
    sampleUrl ===
      'https://tile.googleapis.com/v1/2dtiles/15/27197/13095?session=tok%2B1%2F2&key=key%3Dabc',
    sampleUrl,
  );

  const devRoadUrl = buildGoogleDevCalibrationTileUrl('roadmap', 14, 13598, 6547);
  const devSatUrl = buildGoogleDevCalibrationTileUrl('satellite', 14, 13598, 6547);
  const devTerUrl = buildGoogleDevCalibrationTileUrl('terrain', 14, 13598, 6547);
  assert(
    '开发校对瓦片三种样式参数正确 (m / s / p)',
    devRoadUrl.includes('lyrs=m&hl=zh-CN&gl=cn') &&
      devSatUrl.includes('lyrs=s&hl=zh-CN&gl=cn') &&
      devTerUrl.includes('lyrs=p&hl=zh-CN&gl=cn'),
  );

  // ===== 3. Session 生命周期、缓存与错误降级 =====
  let missingKeyCode = '';
  try {
    await getOrCreateGoogleTileSession('roadmap', { apiKey: '' });
  } catch (err) {
    if (err instanceof GoogleTileSessionError) missingKeyCode = err.code;
  }
  assert('未配置 Key 时抛出 missing_key 错误', missingKeyCode === 'missing_key');

  let fetchCalls = 0;
  const mockApiKey = 'TEST_ONLY_SYNTHETIC_KEY_001';
  const futureExpirySec = Math.floor(Date.now() / 1000) + 3600;
  const mockOkFetch: typeof fetch = async () => {
    fetchCalls += 1;
    return new Response(
      JSON.stringify({
        session: `mock-session-${fetchCalls}`,
        expiry: String(futureExpirySec),
        tileWidth: 256,
        tileHeight: 256,
        imageFormat: 'png',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  invalidateGoogleTileSession('roadmap', mockApiKey);
  const sess1 = await getOrCreateGoogleTileSession('roadmap', {
    apiKey: mockApiKey,
    fetchImpl: mockOkFetch,
  });
  const sess2 = await getOrCreateGoogleTileSession('roadmap', {
    apiKey: mockApiKey,
    fetchImpl: mockOkFetch,
  });
  assert(
    'Session 命中内存缓存不重复请求',
    sess1.session === 'mock-session-1' &&
      sess2.session === 'mock-session-1' &&
      fetchCalls === 1,
  );

  invalidateGoogleTileSession('roadmap', mockApiKey);
  const sess3 = await getOrCreateGoogleTileSession('roadmap', {
    apiKey: mockApiKey,
    fetchImpl: mockOkFetch,
  });
  assert(
    '失效缓存后可重新签发 Session',
    sess3.session === 'mock-session-2' && fetchCalls === 2,
  );
  invalidateGoogleTileSession('roadmap', mockApiKey);

  let authErrorNotice = '';
  try {
    await getOrCreateGoogleTileSession('satellite', {
      apiKey: 'TEST_ONLY_BAD_KEY',
      fetchImpl: async () => new Response('Forbidden', { status: 403 }),
    });
  } catch (err) {
    authErrorNotice = formatGoogleTileFallbackNotice(err);
  }
  assert(
    'HTTP 403 鉴权失败返回回退高德的明确提示',
    authErrorNotice.includes('鉴权失败') && authErrorNotice.includes('回退高德'),
    authErrorNotice,
  );

  let timeoutCode = '';
  try {
    await getOrCreateGoogleTileSession('terrain', {
      apiKey: 'TEST_ONLY_SLOW_KEY',
      timeoutMs: 25,
      fetchImpl: (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const abortErr = new Error('Aborted');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        }),
    });
  } catch (err) {
    if (err instanceof GoogleTileSessionError) timeoutCode = err.code;
  }
  assert('超时请求按 timeout 分类中止', timeoutCode === 'timeout');

  // ===== 4. 源码接入点与安全红线断言 =====
  const envExample = read('.env.example');
  const mapSrc = read('src/components/CartographicMap.tsx');
  const googleUtilSrc = read('src/utils/googleMapsTiles.ts');

  assert('.env.example 含 VITE_GOOGLE_MAPS_API_KEY 配置项', envExample.includes('VITE_GOOGLE_MAPS_API_KEY='));
  assert('Google 校对入口受 import.meta.env.DEV 门控', mapSrc.includes('const IS_GOOGLE_DEV_CALIBRATION = import.meta.env.DEV;'));
  assert('默认实景底图源保持为高德 (amap)', mapSrc.includes("useState<RealMapProvider>('amap')"));
  assert(
    'Google 卫星图启用 GCJ-02 -> WGS-84 视口纠偏',
    mapSrc.includes("isUsingGoogleTiles && googleMapType === 'satellite'") &&
      mapSrc.includes('gcj02ToWgs84(camera.lng, camera.lat)'),
  );
  assert(
    'Google 官方瓦片使用 strict-origin-when-cross-origin 以兼容 Referer 白名单',
    mapSrc.includes("isUsingGoogleOfficialTiles ? 'strict-origin-when-cross-origin' : 'no-referrer'"),
  );
  assert('展示 Google 官方版权归属角标', mapSrc.includes('{googleAttribution}'));
  assert(
    '图层面板支持 Google 街道 / 卫星 / 地形校对切换（仅 DEV）',
    mapSrc.includes("(['roadmap', 'satellite', 'terrain'] as const)") &&
      mapSrc.includes('Google 校对'),
  );
  assert(
    '代码未硬编码真实 Google API Key',
    !mapSrc.includes('AIza') && !googleUtilSrc.includes('AIza'),
  );

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n[verify-google-maps] 共 ${checks.length} 项检查，通过 ${checks.length - failed.length} 项`);
  if (failed.length > 0) {
    for (const f of failed) {
      console.error(`  ✗ ${f.name}${f.detail ? ` (${f.detail})` : ''}`);
    }
    process.exit(1);
  }
  for (const c of checks) {
    console.log(`  ✓ ${c.name}${c.detail ? ` (${c.detail})` : ''}`);
  }
}

main().catch((err) => {
  console.error('[verify-google-maps] 未捕获异常:', err);
  process.exit(1);
});
