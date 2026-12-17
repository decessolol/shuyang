/**
 * High-precision WGS-84 to GCJ-02 (AMap / China Mars Coordinate System) transformation.
 * Browser & mobile GPS (navigator.geolocation) outputs WGS-84, whereas AMap raster tiles
 * and calibrated historical overlays use GCJ-02. Without this conversion, live GPS positions
 * in Shuyang (Jiangsu) would drift ~450–550 meters away from actual roads and city gates.
 */

const PI = Math.PI;
const EARTH_A = 6378245.0; // Krasovsky ellipsoid semi-major axis (meters)
const EARTH_EE = 0.00669342162296594323; // Eccentricity squared

function outOfChina(lng: number, lat: number): boolean {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

function transformLat(x: number, y: number): number {
  let ret =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0;
  ret += ((160.0 * Math.sin((y / 12.0) * PI) + 320 * Math.sin((y * PI) / 30.0)) * 2.0) / 3.0;
  return ret;
}

function transformLng(x: number, y: number): number {
  let ret =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0;
  ret += ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) * 2.0) / 3.0;
  return ret;
}

export function wgs84ToGcj02(lng: number, lat: number): [number, number] {
  if (outOfChina(lng, lat)) {
    return [lng, lat];
  }
  let dLat = transformLat(lng - 105.0, lat - 35.0);
  let dLng = transformLng(lng - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EARTH_EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((EARTH_A * (1 - EARTH_EE)) / (magic * sqrtMagic)) * PI);
  dLng = (dLng * 180.0) / ((EARTH_A / sqrtMagic) * Math.cos(radLat) * PI);
  return [lng + dLng, lat + dLat];
}

/**
 * 高精度迭代反算 GCJ-02 -> WGS-84（用于将 GCJ-02 历史舆图相机中心对齐至 WGS-84 卫星底图，
 * 如 Google Satellite 影像，典型收敛精度 < 0.01 米）。
 */
export function gcj02ToWgs84(lng: number, lat: number): [number, number] {
  if (outOfChina(lng, lat)) {
    return [lng, lat];
  }
  let wgsLng = lng;
  let wgsLat = lat;
  for (let i = 0; i < 6; i++) {
    const [estLng, estLat] = wgs84ToGcj02(wgsLng, wgsLat);
    const dLng = estLng - lng;
    const dLat = estLat - lat;
    wgsLng -= dLng;
    wgsLat -= dLat;
    if (Math.abs(dLng) < 1e-8 && Math.abs(dLat) < 1e-8) {
      break;
    }
  }
  return [wgsLng, wgsLat];
}

export function haversineDistanceMeters(
  a: [number, number],
  b: [number, number],
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function isWithinShuyangArea(coord: [number, number]): boolean {
  const [lng, lat] = coord;
  return lng >= 118.42 && lng <= 119.22 && lat >= 33.85 && lat <= 34.48;
}

/** 射线法：判断点是否落在多边形环内（环首尾可闭合也可不闭合） */
export function pointInPolygon(point: [number, number], ring: [number, number][]): boolean {
  const [x, y] = point;
  let inside = false;
  const n = ring.length;
  if (n < 3) return false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** 点到线段的最短距离（米，局部平面近似，含纬度余弦校正） */
function pointToSegmentMeters(
  p: [number, number],
  a: [number, number],
  b: [number, number],
): number {
  const cosLat = Math.cos((p[1] * PI) / 180);
  const px = p[0] * cosLat;
  const py = p[1];
  const ax = a[0] * cosLat;
  const ay = a[1];
  const bx = b[0] * cosLat;
  const by = b[1];
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const closestX = ax + t * dx;
  const closestY = ay + t * dy;
  const dLat = (closestY - py) * (PI / 180) * EARTH_A;
  const dLng = (closestX - px) * (PI / 180) * EARTH_A * cosLat;
  return Math.hypot(dLat, dLng);
}

/** 点到多边形（可多个环）边界的最短距离（米） */
export function pointToPolygonBoundaryMeters(
  point: [number, number],
  rings: [number, number][][],
): number {
  let min = Infinity;
  rings.forEach((ring) => {
    const n = ring.length;
    if (n < 2) return;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const d = pointToSegmentMeters(point, ring[j], ring[i]);
      if (d < min) min = d;
    }
  });
  return min;
}
