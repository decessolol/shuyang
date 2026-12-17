import React from 'react';
import { BUILTIN_TOWNSHIPS_GEOJSON, type TownshipGeoJsonFeature } from '../data/shuyangTownshipsGeoJson';
import { wgs84ToGcj02, pointInPolygon, pointToPolygonBoundaryMeters } from '../utils/coordTransform';
import { commitCheckin, getTownCheckinCount } from '../utils/checkinLedger';
import { resolveOfflinePlace } from '../data/cityCoords';
import { byId, type Town } from './identity';
function getTownFeature(townshipId: string): TownshipGeoJsonFeature | undefined {
  return BUILTIN_TOWNSHIPS_GEOJSON.features.find((f) => f.properties.id === townshipId);
}

/** 汇总某镇街 feature 的全部外环（兼容 Polygon / MultiPolygon） */
function getFeatureRings(feature: TownshipGeoJsonFeature): [number, number][][] {
  const g = feature.geometry;
  return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
}

/** 全县经纬度范围（由 30 镇街轮廓统一计算，保证高亮镇落位准确） */
function getCountyBounds() {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  BUILTIN_TOWNSHIPS_GEOJSON.features.forEach((f) => {
    getFeatureRings(f).forEach((ring) =>
      ring.forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }),
    );
  });
  return { minX, maxX, minY, maxY };
}

/** 县域宽高比（按投影所用的经纬度数值），供打卡图容器贴合轮廓、减少留白 */
const COUNTY_BOUNDS = getCountyBounds();
const COUNTY_ASPECT = (COUNTY_BOUNDS.maxX - COUNTY_BOUNDS.minX) / (COUNTY_BOUNDS.maxY - COUNTY_BOUNDS.minY);

/** 生成全县域统一投影：所有镇街共用同一坐标系，选中镇自然落在县域版图中的正确位置 */
function makeCountyProjector(boxX: number, boxY: number, boxW: number, boxH: number) {
  const b = COUNTY_BOUNDS;
  const spanX = b.maxX - b.minX || 1;
  const spanY = b.maxY - b.minY || 1;
  const scale = Math.min((boxW - 6) / spanX, (boxH - 6) / spanY);
  const offsetX = boxX + (boxW - spanX * scale) / 2;
  const offsetY = boxY + (boxH - spanY * scale) / 2;
  return (p: [number, number]): [number, number] => [
    offsetX + (p[0] - b.minX) * scale,
    offsetY + (b.maxY - p[1]) * scale,
  ];
}

const CHECKED_FILL = '#256644';
const UNCHECKED_FILL = '#e8e2d6';

/** 打卡地图：全县 30 镇街同图，已打卡实心绿/未打卡淡墨，当前家乡朱砂圈；点选只查记录，不改家乡、不计打卡 */
export function CheckInMapSvg({
  checkedIds,
  selectedId,
  onSelect,
}: {
  checkedIds: string[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  // viewBox 贴合县域自身宽高比，地图铺满容器、四周只留极窄边距
  const VW = 720;
  const VH = Math.round(VW / COUNTY_ASPECT);
  const project = makeCountyProjector(0, 0, VW, VH);
  const pathFor = (feature: TownshipGeoJsonFeature) =>
    getFeatureRings(feature)
      .map(
        (ring) =>
          ring
            .map((p, i) => {
              const [x, y] = project(p);
              return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(' ') + ' Z',
      )
      .join(' ');
  const checkedSet = new Set(checkedIds);
  const sel = getTownFeature(selectedId);
  const [px, py] = sel ? project(sel.properties.center) : [0, 0];
  return (
    <svg
      viewBox={`0 0 ${VW} ${VH}`}
      className="w-full h-full"
      role="img"
      aria-label="沭阳县域打卡地图，已打卡填深绿"
    >
      {BUILTIN_TOWNSHIPS_GEOJSON.features.map((f) => {
        const id = f.properties.id;
        const checked = checkedSet.has(id);
        const active = id === selectedId;
        const isStreet = f.properties.kind === 'street';
        // 街道用灰蓝实线区别于镇的墨绿虚线；已打卡填深绿，选中朱砂描边
        const baseStroke = isStreet ? 'rgba(43,80,110,0.55)' : 'rgba(96,84,66,0.22)';
        return (
          <path
            key={id}
            d={pathFor(f)}
            fill={checked ? CHECKED_FILL : UNCHECKED_FILL}
            stroke={active ? '#8c2d19' : checked ? '#1d5a3c' : baseStroke}
            strokeWidth={active ? 2.2 : checked ? 1.6 : isStreet ? 0.8 : 0.55}
            strokeLinejoin="round"
            className="cursor-pointer transition-opacity hover:opacity-75"
            onClick={() => onSelect(id)}
          >
            <title>{`${f.properties.name}${isStreet ? '（街道）' : ''}${checked ? ' · 已打卡' : ' · 未打卡'}（点选查看记录，不计打卡）`}</title>
          </path>
        );
      })}
      {sel && (
        <>
          <circle cx={px} cy={py} r={8} fill="none" stroke="#8c2d19" strokeWidth={1} opacity={0.55} />
          <circle cx={px} cy={py} r={3.6} fill="#8c2d19" />
        </>
      )}
    </svg>
  );
}
export function checkLocation(pos: GeolocationPosition): { place?: Town; query?: string; msg: string } {
  const { accuracy, longitude, latitude } = pos.coords;
  if (!Number.isFinite(accuracy) || accuracy > 100) return { msg: '定位误差需在 100 米内，请到开阔处再试。' };
  const gcj02 = wgs84ToGcj02(longitude, latitude);
  const hits = BUILTIN_TOWNSHIPS_GEOJSON.features.map((feature) => {
    const rings = getFeatureRings(feature);
    return {
      townshipId: feature.properties.id,
      inside: rings.some((ring) => pointInPolygon(gcj02, ring)),
      distance: pointToPolygonBoundaryMeters(gcj02, rings),
    };
  });
  const target =
    hits.find((h) => h.inside) ??
    hits.filter((h) => h.distance <= 100).sort((a, b) => a.distance - b.distance)[0];
  if (!target) {
    const match = resolveOfflinePlace([longitude, latitude]);
    return {
      query: match.level === 'city' ? match.label : '',
      msg: '当前在县外，离线估算仅供参考，请点选所在地。',
    };
  }
  commitCheckin(target.townshipId);
  const place = byId(target.townshipId)!;
  return { place, msg: place.name + ' · 本机第 ' + getTownCheckinCount(target.townshipId) + ' 次打卡' };
}
