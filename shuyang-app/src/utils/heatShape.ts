/**
 * 商贸热力商区的拟真形态生成器。
 * 用确定性噪声扰动椭圆边界，再以 Catmull-Rom 转三次贝塞尔闭合，
 * 得到弧形圆角的有机轮廓；配合径向渐变形成过渡羽化边缘。
 * 同一 seed 在任意缩放/平移下形状稳定，不会抖动。
 */

export interface HeatBlobOptions {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  axisDeg: number;
  seed: string;
  points?: number;
  wobble?: number;
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function radiusFactor(t: number, seed: number, wobble: number): number {
  const p1 = ((seed & 255) / 255) * Math.PI * 2;
  const p2 = (((seed >>> 8) & 255) / 255) * Math.PI * 2;
  const p3 = (((seed >>> 16) & 255) / 255) * Math.PI * 2;
  return (
    1 +
    wobble *
      (0.13 * Math.sin(3 * t + p1) +
        0.09 * Math.sin(5 * t + p2) +
        0.05 * Math.sin(7 * t + p3))
  );
}

/** 生成一条平滑闭合的有机轮廓 path（弧形 + 圆角，无尖角） */
export function heatBlobPath({
  cx,
  cy,
  rx,
  ry,
  axisDeg,
  seed,
  points = 18,
  wobble = 1,
}: HeatBlobOptions): string {
  const seedNum = hashString(seed);
  const rad = (axisDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const pts: { x: number; y: number }[] = [];

  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2;
    const f = radiusFactor(t, seedNum, wobble);
    const ex = Math.cos(t) * rx * f;
    const ey = Math.sin(t) * ry * f;
    pts.push({
      x: cx + ex * cosA - ey * sinA,
      y: cy + ex * sinA + ey * cosA,
    });
  }

  const n = pts.length;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

export interface HeatCore {
  dx: number;
  dy: number;
  scale: number;
  seedSuffix: string;
  opacity: number;
}

/** 多核心叠加：主轴上错位排列的次级商业核，形成不规则密度分布 */
export const HEAT_SUB_CORES: HeatCore[] = [
  { dx: 0.38, dy: 0.1, scale: 0.58, seedSuffix: 'a', opacity: 0.72 },
  { dx: -0.32, dy: -0.16, scale: 0.5, seedSuffix: 'b', opacity: 0.64 },
  { dx: 0.08, dy: 0.34, scale: 0.42, seedSuffix: 'c', opacity: 0.55 },
];
