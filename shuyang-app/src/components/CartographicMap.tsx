import { cityReturn, trackReturn } from '../utils/cityReturn';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MapMarkerGlyph,
  MAP_GLYPH_LEGEND_ITEMS,
  resolveSiteGlyphKind,
} from './MapMarkerGlyph';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  Compass,
  Crosshair,
  Flame,
  Layers,
  LocateFixed,
  Maximize2,
  Minus,
  MoveHorizontal,
  Navigation,
  Plus,
  RotateCcw,
  RotateCw,
  Terminal,
  Undo2,
  X,
} from 'lucide-react';
import {
  AdminAreaMode,
  BaseMapStyle,
  BOAT_CITY_LAIFOAN_FERRY,
  BOAT_CITY_MOAT,
  BOAT_CITY_MOAT_WATER_POLYGON,
  BOAT_CITY_SITE_IDS,
  BOAT_CITY_WALL_1512,
  BOAT_CITY_WALL_1616,
  BOAT_CITY_WALL_1766,
  OLD_CITY_HISTORIC_LANES,
  OLD_CITY_MANSION_OUTLINES,
  OLD_CITY_SUBURB_RAMPARTS,
  BoatCityPeriodToggles,
  COMMERCIAL_PROSPERITY_ERAS,
  COMMERCIAL_ZONES,
  CommercialEraId,
  CommercialZone,
  CULTURAL_LANDMARK_IDS,
  GazetteerJumpTarget,
  GoogleMapType,
  HISTORIC_ROUTES,
  ROUTE_EXIT_ARROWS,
  WATER_LAND_INTERFACES,
  WATER_CROSSING_MARKS,
  HISTORICAL_SITES,
  HistoricalEra,
  HistoricalSite,
  LAKE_POLYGONS,
  LATE_QING_URBAN_CORE_CENTER,
  LATE_QING_URBAN_CORE_POLYGON,
  MapLayerMode,
  MapOverlayToggles,
  MING_QING_GEOMORPHIC_POINTS,
  MODERN_COUNTY_POLYGON,
  MODERN_SUBDISTRICT_POLYGONS,
  MODERN_URBAN_ROADS,
  RealMapProvider,
  REGIONAL_ROADS,
  SHUYANG_RIVERS,
  SITE_APPEAR_YEAR,
  WATER_PHASE_YEAR_LIMIT,
  phaseFromEraEnd,
} from '../data/shuyangData';
import {
  extractUnifiedCountyOuterRings,
  GeoJsonMultiPolygonGeometry,
  GeoJsonPolygonGeometry,
  TownshipGeoJsonCollection,
  TownshipGeoJsonFeature,
  UNIFIED_COUNTY_OUTER_RINGS,
} from '../data/shuyangTownshipsGeoJson';
import { HistoricalStoryline } from '../data/storyTheaterData';
import { KNOWLEDGE_GEO_ANCHORS } from '../data/knowledgeMapLinks';
import {
  gcj02ToWgs84,
  haversineDistanceMeters,
  isWithinShuyangArea,
  wgs84ToGcj02,
} from '../utils/coordTransform';
import {
  buildGoogleDevCalibrationTileUrl,
  buildGoogleTileUrl,
  fetchGoogleViewportAttribution,
  formatGoogleTileFallbackNotice,
  getGoogleMapsApiKey,
  getOrCreateGoogleTileSession,
  GOOGLE_MAP_TYPE_META,
  GoogleTileSession,
  hasGoogleMapsApiKey,
  invalidateGoogleTileSession,
} from '../utils/googleMapsTiles';

// Google 地图仅用于本地开发态（npm run dev）地理校对；生产构建（npm run build）由 Vite 静态折叠为 false 并彻底裁剪
const IS_GOOGLE_DEV_CALIBRATION = import.meta.env.DEV;
import { heatBlobPath, HEAT_SUB_CORES } from '../utils/heatShape';

export interface GateCalibrationRecord {
  siteId: string;
  name: string;
  previousCoord: [number, number];
  calibratedCoord: [number, number];
  deltaMeters: number;
  allGates: Record<string, [number, number]>;
  timestamp: string;
}

interface CartographicMapProps {
  layerMode: MapLayerMode;
  onChangeLayerMode: (mode: MapLayerMode) => void;
  baseMap: BaseMapStyle;
  onChangeBaseMap: (style: BaseMapStyle) => void;
  adminAreaMode: AdminAreaMode;
  onChangeAdminAreaMode: (mode: AdminAreaMode) => void;
  showFourBounds?: boolean;
  onToggleFourBounds?: () => void;
  overlays: MapOverlayToggles;
  onToggleOverlay: (key: keyof MapOverlayToggles) => void;
  showHydrologyOnRealMap: boolean;
  onChangeShowHydrologyOnRealMap: (value: boolean) => void;
  boatCityToggles: BoatCityPeriodToggles;
  onToggleBoatCityPeriod: (key: keyof BoatCityPeriodToggles) => void;
  currentEra: HistoricalEra;
  selectedSiteId: string | null;
  onSelectSite: (site: HistoricalSite) => void;
  townshipCollection: TownshipGeoJsonCollection;
  selectedTownshipId: string | null;
  onSelectTownship: (feature: TownshipGeoJsonFeature) => void;
  /** 到访打卡（GPS）镇街集合：沙盘面域填实心绿 */
  visitedIds: string[];
  /** 考据足迹（沙盘点选）镇街集合：沙盘面域填浅绿描边 */
  exploredIds: string[];
  activeStoryline: HistoricalStoryline;
  storyActIndex: number;
  onSelectStoryAct: (index: number) => void;
  overlayOpacity: number;
  onChangeOverlayOpacity: (value: number) => void;
  isAutoPlaying: boolean;
  focusRequest: { coord: [number, number]; zoom: number; nonce: number } | null;
  isImmersive?: boolean;
  /** focus 档：只隐藏比例尺与卷帘标签等次要控件，保留图层/指南针与导航 */
  isFocus?: boolean;
  onToggleImmersive?: () => void;
  onExitImmersive?: () => void;
  onCalibrateGate?: (record: GateCalibrationRecord) => void;
  prosperityEraId: CommercialEraId;
  /** 2D 船城模式下是否叠加商贸热力层 */
  boatCityProsperityOn?: boolean;
  onJumpToGazetteer?: (target: GazetteerJumpTarget) => void;
  /** 解说跟随：商贸片区 pin 选中时回传 zone id，由 App 匹配 zone_<id>_<era> 解说 */
  onSelectCommercialZone?: (zoneId: string) => void;
  /** 档案抽屉开合态：抽屉打开时收起地图浮层卡，保证「一次只看一张」 */
  mobileSheetOpen?: boolean;
  /** 打开地图浮层卡时通知 App 收起档案抽屉，避免浮层与抽屉双层叠加 */
  onOpenMapCard?: () => void;
  /** 剧场模式一键拉远俯瞰全剧路线触发器 */
  theaterOverviewNonce?: number;
}

interface CameraState {
  lng: number;
  lat: number;
  zoom: number;
}

interface ScreenRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface GpsState {
  status: 'idle' | 'locating' | 'active' | 'error';
  gcj02?: [number, number];
  accuracy?: number;
  heading?: number | null;
  distanceToOldTownMeters?: number;
  errorMsg?: string;
}

type LabelSide = 'right' | 'top' | 'left' | 'bottom';
type LodTier = 'L1' | 'L2' | 'L3';
type HoveredFeature = { kind: 'site' | 'township' | 'subdistrict'; id: string } | null;

const MIN_ZOOM = 8.6;
const MAX_ZOOM = 17.5;
const OLD_TOWN_ANCHOR: [number, number] = [118.774203, 34.133891]; // 迎薰门 AMap z=17 GCJ-02

const LAYER_PRESETS: Record<MapLayerMode, CameraState> = {
  evolution: { lng: 118.74, lat: 34.18, zoom: 10.6 },
  boatcity: { lng: 118.7768, lat: 34.1338, zoom: 15.1 },
  prosperity: { lng: 118.7788, lat: 34.1312, zoom: 14.35 },
  theater: { lng: 118.7746, lat: 34.1351, zoom: 14.8 },
  songjiang: { lng: 118.68, lat: 34.26, zoom: 9.75 },
  territory: { lng: 118.76, lat: 34.16, zoom: 10.35 },
};

const LAYER_META: { id: MapLayerMode; label: string; shortLabel: string }[] = [
  { id: 'evolution', label: '治所沿革', shortLabel: '沿革' },
  { id: 'boatcity', label: '船城古迹', shortLabel: '船城' },
  { id: 'theater', label: '时空剧场', shortLabel: '剧场' },
];

const LOD_META: Record<LodTier, { short: string; detail: string }> = {
  L1: { short: '县域轮廓', detail: 'Z<10 县域宏观 · 隐藏零散标注，仅显淡青灰县界与主水系' },
  L2: { short: '县域中观', detail: '10≤Z≤13 现代镇街与史迹 · 淡青绿细虚线区划与人文点位' },
  L3: { short: '船城切片', detail: 'Z>13 明清船城切片 · 高德对齐城内大街—东关大街西北东南轴' },
};

const NEIGHBORS: { name: string; coord: [number, number] }[] = [
  { name: '山东郯城', coord: [118.38, 34.51] },
  { name: '东海县', coord: [118.86, 34.52] },
  { name: '新沂市', coord: [118.34, 34.27] },
  { name: '宿豫 / 宿迁', coord: [118.33, 33.97] },
  { name: '泗阳县', coord: [118.66, 33.82] },
  { name: '淮阴 / 涟水', coord: [119.04, 33.84] },
  { name: '灌云 · 灌南', coord: [119.24, 34.18] },
];

const TERRITORY_SITE_IDS = [
  'site_shucheng',
  'lm_jianlingshan',
  'lm_anfengshan',
  'lm_gaogou',
  'lm_qianji_liuji',
];

// 历史四至只标方位与界标，不画闭合轮廓（史料本身没有精确闭合线，且与今界交叉）。
// 每个界标处画一段短虚线示意该方向的界，线段方向按界标朝向朝县域外侧延伸。
const TERRITORY_BOUNDARY_TICKS: {
  siteId: string;
  dir: string;
  from: [number, number];
  to: [number, number];
}[] = [
  // 西/西北：建陵山—宋山—塔山丘陵一线，向外（西北）延伸
  { siteId: 'lm_jianlingshan', dir: '西界', from: [118.45, 34.28], to: [118.37, 34.33] },
  // 北：安峰山—青伊湖南岸，向外（北）延伸
  { siteId: 'lm_anfengshan', dir: '北界', from: [118.74, 34.44], to: [118.74, 34.52] },
  // 东：高沟，向外（东）延伸
  { siteId: 'lm_gaogou', dir: '东界', from: [119.13, 34.00], to: [119.21, 33.99] },
  // 南：北六塘河境内段（钱集—刘集），虚线起点对齐河线（经度118.70处约33.96），向外（南）延伸
  { siteId: 'lm_qianji_liuji', dir: '南界', from: [118.70, 33.96], to: [118.70, 33.88] },
];

// Verified AMap z=16/z=17 GCJ-02 gate anchors aligned along the true WNW->ESE Chengnei—Dongguan axis (~29° S of E)
const BOAT_CITY_GATE_META: {
  siteId: string;
  coord: [number, number];
  angleDeg: number;
  cardinal: string;
  modernCrossLabel: string;
  calloutOffset: [number, number];
}[] = [
  {
    siteId: 'gate_chenghui',
    coord: [118.78127, 34.13068],
    angleDeg: 29,
    cardinal: '东',
    modernCrossLabel: '承晖门 ↔ 上海北路×东关大街',
    calloutOffset: [52, -26],
  },
  {
    siteId: 'gate_xuanyi',
    coord: [118.7705, 34.1369],
    angleDeg: 209,
    cardinal: '西',
    modernCrossLabel: '宣义门 ↔ 柴沂北路×城内大街',
    calloutOffset: [-56, -28],
  },
  {
    siteId: 'gate_yingxun',
    coord: [118.774203, 34.133891],
    angleDeg: 119,
    cardinal: '南',
    modernCrossLabel: '迎薰门 ↔ 北京北路×扬州路（城内大街南）',
    calloutOffset: [-56, 38],
  },
  {
    siteId: 'gate_jukui',
    coord: [118.7774, 34.1322],
    angleDeg: 116,
    cardinal: '小南',
    modernCrossLabel: '聚奎门 ↔ 扬州路老沭河北岸',
    calloutOffset: [38, 38],
  },
];

const BOAT_CITY_BASTIONS: [number, number][] = [
  [118.77200, 34.13765],
  [118.77985, 34.13575],
  [118.77960, 34.13120],
  [118.77235, 34.13485],
];

// Standard Web Mercator projection helpers
function lngToWorldX(lng: number, zoom: number): number {
  return ((lng + 180) / 360) * 256 * Math.pow(2, zoom);
}

function latToWorldY(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  const sinLat = Math.sin(rad);
  const y = 0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI);
  return y * 256 * Math.pow(2, zoom);
}

function worldXToLng(worldX: number, zoom: number): number {
  return (worldX / (256 * Math.pow(2, zoom))) * 360 - 180;
}

function worldYToLat(worldY: number, zoom: number): number {
  const n = Math.PI - (2 * Math.PI * worldY) / (256 * Math.pow(2, zoom));
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

function normalizeBearing(deg: number): number {
  let a = ((deg % 360) + 360) % 360;
  if (a > 180) a -= 360;
  return a;
}

// 沭阳县域外接框（由现代县界多边形自动计算，作为 2D 镜头可移动范围基准，防止缩放/拖拽漂到黄海或省外空白区）
const COUNTY_VIEW_BBOX = (() => {
  const lngs = MODERN_COUNTY_POLYGON.map((p) => p[0]);
  const lats = MODERN_COUNTY_POLYGON.map((p) => p[1]);
  return {
    west: Math.min(...lngs),
    east: Math.max(...lngs),
    south: Math.min(...lats),
    north: Math.max(...lats),
  };
})();
/** 镜头中心允许超出县界外接框的余量（度），保证县域始终留在画面内 */
const COUNTY_VIEW_CENTER_PAD = 0.04;
/** 最远缩放时县域约占视口的比例（0.55 ≈ 县域居中、四周留适度郊野，不露海面） */
const COUNTY_VIEW_MIN_FILL = 0.55;

/** 依据视口尺寸计算「县域恰好占 COUNTY_VIEW_MIN_FILL 视口」时的有效缩放级别 */
function computeCountyMinEffectiveZoom(width: number, height: number): number {
  const spanX0 = lngToWorldX(COUNTY_VIEW_BBOX.east, 0) - lngToWorldX(COUNTY_VIEW_BBOX.west, 0);
  const spanY0 = latToWorldY(COUNTY_VIEW_BBOX.south, 0) - latToWorldY(COUNTY_VIEW_BBOX.north, 0);
  if (width <= 0 || height <= 0 || spanX0 <= 0 || spanY0 <= 0) return MIN_ZOOM;
  const scale = Math.min((width * COUNTY_VIEW_MIN_FILL) / spanX0, (height * COUNTY_VIEW_MIN_FILL) / spanY0);
  return Math.log2(scale);
}

/** 将镜头中心夹紧在县域外接框（含少量余量）之内 */
function clampCenterToCounty(lng: number, lat: number): { lng: number; lat: number } {
  return {
    lng: Math.max(COUNTY_VIEW_BBOX.west - COUNTY_VIEW_CENTER_PAD, Math.min(COUNTY_VIEW_BBOX.east + COUNTY_VIEW_CENTER_PAD, lng)),
    lat: Math.max(COUNTY_VIEW_BBOX.south - COUNTY_VIEW_CENTER_PAD, Math.min(COUNTY_VIEW_BBOX.north + COUNTY_VIEW_CENTER_PAD, lat)),
  };
}

function smoothClosedPolygonPath(points: [number, number][]): string {
  if (points.length < 3) return '';
  const n = points.length;
  const mid = (a: [number, number], b: [number, number]): [number, number] => [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
  ];
  const start = mid(points[n - 1], points[0]);
  let d = `M ${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const curr = points[i];
    const next = points[(i + 1) % n];
    const m = mid(curr, next);
    d += ` Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

// Closed Catmull-Rom spline converted to SVG cubic Beziers: passes mathematically THROUGH every vertex (zero corner shrinkage at city gates!)
function interpolatingClosedPolygonPath(points: [number, number][]): string {
  const n = points.length;
  if (n < 3) return '';
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

function smoothOpenPolylinePath(points: [number, number][]): string {
  if (points.length < 2) return '';
  if (points.length === 2) {
    return 'M ' + points[0][0].toFixed(1) + ' ' + points[0][1].toFixed(1) + ' L ' + points[1][0].toFixed(1) + ' ' + points[1][1].toFixed(1);
  }
  let d = 'M ' + points[0][0].toFixed(1) + ' ' + points[0][1].toFixed(1);
  for (let i = 1; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr[0] + next[0]) / 2;
    const midY = (curr[1] + next[1]) / 2;
    d += ' Q ' + curr[0].toFixed(1) + ' ' + curr[1].toFixed(1) + ' ' + midX.toFixed(1) + ' ' + midY.toFixed(1);
  }
  const last = points[points.length - 1];
  d += ' L ' + last[0].toFixed(1) + ' ' + last[1].toFixed(1);
  return d;
}

function sharpClosedPolygonPath(points: [number, number][]): string {
  if (points.length < 3) return '';
  return (
    points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
      .join(' ') + ' Z'
  );
}

function geoJsonGeometryToSvgPath(
  geometry: GeoJsonPolygonGeometry | GeoJsonMultiPolygonGeometry,
  project: (coord: [number, number]) => [number, number],
): string {
  const ringToPath = (ring: [number, number][]) => sharpClosedPolygonPath(ring.map(project));
  if (geometry.type === 'Polygon') {
    return geometry.coordinates.map(ringToPath).join(' ');
  }
  return geometry.coordinates.map((poly) => poly.map(ringToPath).join(' ')).join(' ');
}

function rectsOverlap(a: ScreenRect, b: ScreenRect, padding = 4): boolean {
  return !(
    a.x2 + padding < b.x1 ||
    a.x1 - padding > b.x2 ||
    a.y2 + padding < b.y1 ||
    a.y1 - padding > b.y2
  );
}

function estimateLabelWidth(text: string): number {
  let w = 10;
  for (const ch of text) {
    w += ch.charCodeAt(0) > 255 ? 12 : 6.8;
  }
  return Math.max(36, Math.min(152, w));
}

function formatDistanceLabel(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} 米`;
  return `${(meters / 1000).toFixed(1)} 公里`;
}

// ==================== DYNAMIC L3 VECTOR SLICE (MOUNTED ONLY WHEN ZOOM > 13 OR BOATCITY MODE) ====================
interface BoatCityVectorSliceProps {
  project: (coord: [number, number]) => [number, number];
  toPolylinePoints: (coords: [number, number][]) => string;
  boatCityToggles: BoatCityPeriodToggles;
  usesRasterTiles: boolean;
  effectiveZoom: number;
  bearing: number;
  selectedSiteId: string | null;
  isRotationMode: boolean;
  calibratingGateId: string | null;
  gateCoordOverrides: Record<string, [number, number]>;
  onSelectGate: (siteId: string) => void;
}

const BoatCityVectorSlice = memo<BoatCityVectorSliceProps>(
  ({
    project,
    toPolylinePoints,
    boatCityToggles,
    usesRasterTiles,
    effectiveZoom,
    bearing,
    selectedSiteId,
    isRotationMode,
    calibratingGateId,
    gateCoordOverrides,
    onSelectGate,
  }) => {
    const wall1512Path = useMemo(
      () => interpolatingClosedPolygonPath(BOAT_CITY_WALL_1512.map(project)),
      [project],
    );
    const wall1616Path = useMemo(
      () => interpolatingClosedPolygonPath(BOAT_CITY_WALL_1616.map(project)),
      [project],
    );
    const wall1766Path = useMemo(
      () => interpolatingClosedPolygonPath(BOAT_CITY_WALL_1766.map(project)),
      [project],
    );
    const moatPath = useMemo(
      () => smoothOpenPolylinePath(BOAT_CITY_MOAT.map(project)),
      [project],
    );
    const moatWaterPolygonPath = useMemo(
      () => smoothClosedPolygonPath(BOAT_CITY_MOAT_WATER_POLYGON.map(project)),
      [project],
    );
    const laifoanFerryPath = useMemo(
      () => smoothOpenPolylinePath(BOAT_CITY_LAIFOAN_FERRY.ferryPath.map(project)),
      [project],
    );

    const lateQingCorePath = useMemo(
      () => smoothClosedPolygonPath(LATE_QING_URBAN_CORE_POLYGON.map(project)),
      [project],
    );

    const modernShuchengPath = useMemo(() => {
      const shucheng = MODERN_SUBDISTRICT_POLYGONS.find((s) => s.siteId === 'sub_shucheng');
      return shucheng ? sharpClosedPolygonPath(shucheng.polygon.map(project)) : '';
    }, [project]);

    const [nx, ny] = project([118.7764, 34.1376]);
    const [wx, wy] = project([118.7688, 34.1384]);
    const [qx, qy] = project([118.7815, 34.1354]);
    const [lqx, lqy] = project(LATE_QING_URBAN_CORE_CENTER);
    const [lqLabelX, lqLabelY] = project([118.7770, 34.1210]);
    const westGateCoord = gateCoordOverrides.gate_xuanyi || [118.7705, 34.1369];
    const eastGateCoord = gateCoordOverrides.gate_chenghui || [118.78127, 34.13068];
    const [axisW_x, axisW_y] = project(westGateCoord);
    const [axisE_x, axisE_y] = project(eastGateCoord);

    return (
      <g data-lod-slice="boat-city-vector">
        {/* Late-Qing ~3.5 km² County Seat + Suburbs Core (今沭城街道核心区 · 中心 118.776°E, 34.130°N) */}
        {boatCityToggles.moatAndModernStreets && (
          <g style={{ pointerEvents: 'none' }}>
            <path
              d={lateQingCorePath}
              fill="#b08b57"
              fillOpacity={usesRasterTiles ? 0.028 : 0.055}
              stroke="#8c6d46"
              strokeWidth={1.1}
              strokeDasharray="4 4"
              strokeOpacity={0.54}
              strokeLinejoin="round"
            />
            {effectiveZoom >= 13.4 && (
              <>
                <circle
                  cx={lqx}
                  cy={lqy}
                  r={2.5}
                  fill="#8c6d46"
                  fillOpacity={0.65}
                  stroke="#fcfaf6"
                  strokeWidth={1}
                />
                <text
                  x={lqLabelX}
                  y={lqLabelY - 6}
                  textAnchor="middle"
                  fontSize={9.2}
                  fontWeight={600}
                  fill="#785c38"
                  stroke="#fcfaf6"
                  strokeWidth={2.6}
                  paintOrder="stroke"
                  fontFamily="'Noto Serif SC', serif"
                >
                  清末县城关厢核心区（约3.5km² · 中心 118.776°E, 34.130°N）
                </text>
              </>
            )}
          </g>
        )}

        {/* AMap-Aligned Modern Urban Street Grid & Verified Old Town East-West Axis (城内大街) */}
        {boatCityToggles.moatAndModernStreets && (
          <g opacity={usesRasterTiles ? 0.56 : 0.88} style={{ pointerEvents: 'none' }}>
            {MODERN_URBAN_ROADS.map((road) => {
              const [lx, ly] = project(road.labelAt);
              const isChengneiAxis = road.id === 'urban_chengnei' || road.id === 'urban_dongguan';
              const isDongguan = road.id === 'urban_dongguan';
              const isOldGrid = road.kind === 'urban-old';
              return (
                <g key={road.id}>
                  <polyline
                    points={toPolylinePoints(road.path)}
                    fill="none"
                    stroke={isDongguan ? '#8c2d19' : isChengneiAxis ? '#9e6a2b' : isOldGrid ? '#8f7d65' : '#8a857b'}
                    strokeWidth={isDongguan ? 2.4 : isChengneiAxis ? 1.85 : isOldGrid ? 1.2 : 1.05}
                    strokeDasharray={isDongguan ? undefined : isChengneiAxis ? '7 3' : isOldGrid ? '4 3' : undefined}
                    strokeLinecap="round"
                    strokeOpacity={isDongguan ? 0.92 : isChengneiAxis ? 0.82 : 0.5}
                  />
                  {effectiveZoom >= 13.6 && (
                    <text
                      x={lx}
                      y={ly - 5}
                      textAnchor="middle"
                      fontSize={isDongguan || isChengneiAxis ? 10 : 9.2}
                      fontWeight={isDongguan || isChengneiAxis ? 600 : 500}
                      fill={isDongguan ? '#8c2d19' : isChengneiAxis ? '#6e471a' : '#5e554a'}
                      stroke="#fcfaf6"
                      strokeWidth={2.6}
                      paintOrder="stroke"
                    >
                      {road.name}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Subtle East-West Axis Precision Alignment Ticks (宣义门 ↔ 承晖门 ~1140m) */}
            <line
              x1={axisW_x}
              y1={axisW_y}
              x2={axisE_x}
              y2={axisE_y}
              stroke="#9e6a2b"
              strokeWidth={0.9}
              strokeDasharray="2 4"
              strokeOpacity={0.55}
            />
          </g>
        )}

        {/* Whisper-Translucent Variable-Width Moat & Northeast Lake (1921实测船底宽水系与程宅西侧大水泊) */}
        {boatCityToggles.moatAndModernStreets && (
          <g data-layer="boat-city-wide-moat" style={{ pointerEvents: 'none' }}>
            <path
              d={moatWaterPolygonPath}
              fill="#5c95ad"
              fillOpacity={usesRasterTiles ? 0.24 : 0.30}
              stroke="#487c94"
              strokeWidth={1.0}
              strokeOpacity={0.42}
              strokeLinejoin="round"
            />
            <path
              d={moatPath}
              fill="none"
              stroke="#5c8da3"
              strokeWidth={1.35}
              strokeOpacity={0.28}
              strokeLinejoin="round"
            />
            {effectiveZoom >= 13.7 && (() => {
              const [lfx, lfy] = project(BOAT_CITY_LAIFOAN_FERRY.templeCoord);
              const [wmx, wmy] = project(BOAT_CITY_LAIFOAN_FERRY.wideMoatLabelAt);
              return (
                <>
                  <path
                    d={laifoanFerryPath}
                    fill="none"
                    stroke="#2b6b84"
                    strokeWidth={1.15}
                    strokeDasharray="2.5 2.5"
                    strokeOpacity={0.82}
                  />
                  <circle cx={lfx} cy={lfy} r={3.1} fill="#8b3e24" stroke="#fcfaf6" strokeWidth={1.2} />
                  <text
                    x={lfx + 5}
                    y={lfy - 2}
                    fontSize={8.5}
                    fontWeight={600}
                    fill="#6e2e19"
                    stroke="#fcfaf6"
                    strokeWidth={2.2}
                    paintOrder="stroke"
                    fontFamily="'Noto Serif SC', serif"
                  >
                    {BOAT_CITY_LAIFOAN_FERRY.templeName}
                  </text>
                  {effectiveZoom >= 14.2 && (
                    <>
                      <text
                        x={lfx + 5}
                        y={lfy + 7.5}
                        fontSize={7.0}
                        fill="#2b6b84"
                        stroke="#fcfaf6"
                        strokeWidth={1.9}
                        paintOrder="stroke"
                      >
                        {BOAT_CITY_LAIFOAN_FERRY.templeSubLabel}
                      </text>
                      <text
                        x={wmx}
                        y={wmy}
                        textAnchor="middle"
                        fontSize={7.6}
                        fill="#2f667c"
                        stroke="#fcfaf6"
                        strokeWidth={2.0}
                        paintOrder="stroke"
                      >
                        船底宽水系（后沭河）
                      </text>
                    </>
                  )}
                </>
              );
            })()}
          </g>
        )}

        {/* Optional: 1766 Qianlong Expanded Brick Wall (Low-Saturation Slate Dash-Dot + Subtle 2.5D Relief) */}
        {boatCityToggles.wall1766 && (
          <path
            d={wall1766Path}
            fill="none"
            stroke="#547088"
            strokeWidth={1.15}
            strokeDasharray="5 2.5 1.5 2.5"
            strokeOpacity={0.74}
            strokeLinejoin="round"
            filter="url(#boatCityRelief)"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* Optional: 1512 Zhengde Earth Wall (Low-Saturation Ochre Dashed Hairline) */}
        {boatCityToggles.wall1512 && (
          <path
            d={wall1512Path}
            fill="none"
            stroke="#967a4e"
            strokeWidth={1.05}
            strokeDasharray="3 3"
            strokeOpacity={0.66}
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* 2D 船城微尺度：东西关闭合夯土城墙 + 老城古街巷 + 县署/吕府王字街/程家大院轮廓（与 3D 沙盘 1:1 呼应） */}
        {(boatCityToggles.wall1616 || boatCityToggles.wall1766) && effectiveZoom >= 13.2 && (
          <g data-layer="boat-city-historic-fabric">
            {/* 东西关土圩（西关闭合围合；东关北东南三面围合、西侧程宅紧挨护城河临河路不立土墙；南关因水患未筑土圩） */}
            {OLD_CITY_SUBURB_RAMPARTS.map((rp) => {
              const pts = rp.polygon.map(project);
              const isEast = rp.id === 'suburb_rampart_east';
              const fillD = pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' Z';
              const strokeD = isEast
                ? pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
                : fillD;
              const [lx, ly] = project(rp.labelAt);
              return (
                <g key={rp.id} style={{ pointerEvents: 'none' }}>
                  <path
                    d={fillD}
                    fill={isEast ? '#b58d58' : '#9c8c74'}
                    fillOpacity={usesRasterTiles ? 0.08 : 0.12}
                    stroke="none"
                  />
                  <path
                    d={strokeD}
                    fill="none"
                    stroke={isEast ? '#8f622c' : '#7f715d'}
                    strokeWidth={1.45}
                    strokeDasharray="5 2.5"
                    strokeOpacity={0.78}
                    strokeLinejoin="round"
                  />
                  {effectiveZoom >= 13.7 && (
                    <>
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        fontSize={9.2}
                        fontWeight={600}
                        fill={isEast ? '#6e4516' : '#5b4f3f'}
                        stroke="#fcfaf6"
                        strokeWidth={2.5}
                        paintOrder="stroke"
                        fontFamily="'Noto Serif SC', serif"
                      >
                        {rp.name}
                      </text>
                      {effectiveZoom >= 14.3 && (
                        <text
                          x={lx}
                          y={ly + 11}
                          textAnchor="middle"
                          fontSize={7.8}
                          fill="#6b5c49"
                          stroke="#fcfaf6"
                          strokeWidth={2.1}
                          paintOrder="stroke"
                        >
                          {rp.subLabel}
                        </text>
                      )}
                    </>
                  )}
                </g>
              );
            })}

            {/* 南关水患无土圩说明 */}
            {effectiveZoom >= 14.1 && (() => {
              const [sx, sy] = project([118.7743, 34.1319]);
              return (
                <text
                  x={sx}
                  y={sy}
                  textAnchor="middle"
                  fontSize={8.2}
                  fill="#446d82"
                  stroke="#fcfaf6"
                  strokeWidth={2.2}
                  paintOrder="stroke"
                  style={{ pointerEvents: 'none' }}
                >
                  南关临河（多水患未筑土圩）
                </text>
              );
            })()}

            {/* 老城核心古街巷网（忠武街、四老爷巷、大元头巷、城内后街、东城门口街道、屠桥口巷） */}
            {effectiveZoom >= 14.0 &&
              OLD_CITY_HISTORIC_LANES.map((lane) => {
                const pts = lane.path.map(project);
                const pointsStr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
                const [lx, ly] = project(lane.labelAt);
                return (
                  <g key={lane.id} style={{ pointerEvents: 'none' }}>
                    <polyline
                      points={pointsStr}
                      fill="none"
                      stroke={lane.highlight ? '#8c4b20' : '#7b6852'}
                      strokeWidth={lane.highlight ? 1.85 : 1.15}
                      strokeDasharray={lane.highlight ? undefined : '3 2.5'}
                      strokeLinecap="round"
                      strokeOpacity={lane.highlight ? 0.78 : 0.68}
                    />
                    {effectiveZoom >= 14.4 && (
                      <text
                        x={lx}
                        y={ly - 3}
                        textAnchor="middle"
                        fontSize={lane.highlight ? 8.8 : 8.0}
                        fontWeight={lane.highlight ? 600 : 500}
                        fill={lane.highlight ? '#753915' : '#5e4f3d'}
                        stroke="#fcfaf6"
                        strokeWidth={2.2}
                        paintOrder="stroke"
                      >
                        {lane.name}
                      </text>
                    )}
                  </g>
                );
              })}

            {/* 县署 / 吕府王字街双大院 / 东关程家大院平面轮廓（可点击直达档案） */}
            {effectiveZoom >= 14.1 &&
              OLD_CITY_MANSION_OUTLINES.map((mansion) => {
                const isActive = selectedSiteId === mansion.siteId;
                const [lx, ly] = project(mansion.labelAt);
                return (
                  <g
                    key={mansion.id}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectGate(mansion.siteId);
                    }}
                  >
                    {mansion.polygons.map((poly, pi) => {
                      const d =
                        poly
                          .map(project)
                          .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
                          .join(' ') + ' Z';
                      return (
                        <path
                          key={`${mansion.id}-p-${pi}`}
                          d={d}
                          fill={isActive ? '#8c2d19' : '#9c5634'}
                          fillOpacity={isActive ? 0.28 : 0.16}
                          stroke={isActive ? '#8c2d19' : '#7d3f22'}
                          strokeWidth={isActive ? 1.7 : 1.15}
                          strokeLinejoin="round"
                        />
                      );
                    })}
                    {(mansion.innerPaths ?? []).map((ipath, ii) => {
                      const pointsStr = ipath
                        .map(project)
                        .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
                        .join(' ');
                      return (
                        <polyline
                          key={`${mansion.id}-in-${ii}`}
                          points={pointsStr}
                          fill="none"
                          stroke="#fcf7ea"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeOpacity={0.92}
                          style={{ pointerEvents: 'none' }}
                        />
                      );
                    })}
                    {effectiveZoom >= 14.8 && (
                      <text
                        x={lx}
                        y={ly + 14}
                        textAnchor="middle"
                        fontSize={7.8}
                        fill="#6c321c"
                        stroke="#fcfaf6"
                        strokeWidth={2.0}
                        paintOrder="stroke"
                        style={{ pointerEvents: 'none' }}
                      >
                        {mansion.subLabel}
                      </text>
                    )}
                  </g>
                );
              })}
          </g>
        )}

        {/* 今沭城街道层（与万历砖城分开）：仅绘现代街道面域与街网，砖城由 wall1616 独立控制；两者同时勾选即成古今叠层对照 */}
        {boatCityToggles.modernOverlayCompare && (
          <g data-layer="modern-shucheng-streets" style={{ pointerEvents: 'none' }}>
            {modernShuchengPath && (
              <path
                d={modernShuchengPath}
                fill="#2b506e"
                fillOpacity={usesRasterTiles ? 0.1 : 0.14}
                stroke="#2b506e"
                strokeWidth={1.35}
                strokeDasharray="6 3"
                strokeOpacity={0.72}
              />
            )}
            {MODERN_URBAN_ROADS.map((road) => (
              <polyline
                key={`cmp-${road.id}`}
                points={toPolylinePoints(road.path)}
                fill="none"
                stroke={road.id === 'urban_chengnei' ? '#1f4e70' : '#2b506e'}
                strokeWidth={road.id === 'urban_chengnei' ? 2.4 : 1.5}
                strokeOpacity={road.id === 'urban_chengnei' ? 0.85 : 0.58}
                strokeLinecap="round"
              />
            ))}
            {effectiveZoom >= 14.0 &&
              !isRotationMode &&
              BOAT_CITY_GATE_META.map((gate) => {
                const effectiveCoord = gateCoordOverrides[gate.siteId] || gate.coord;
                const [gx, gy] = project(effectiveCoord);
                const [ox, oy] = gate.calloutOffset;
                const tx = gx + ox;
                const ty = gy + oy;
                const anchor = ox >= 0 ? 'start' : 'end';
                return (
                  <g key={`cmp-callout-${gate.siteId}`}>
                    <line
                      x1={gx}
                      y1={gy}
                      x2={tx}
                      y2={ty}
                      stroke="#2b506e"
                      strokeWidth={0.95}
                      strokeDasharray="2.5 2"
                      strokeOpacity={0.78}
                    />
                    <circle cx={tx} cy={ty} r={2.2} fill="#2b506e" />
                    <text
                      x={tx + (ox >= 0 ? 4 : -4)}
                      y={ty + 3}
                      textAnchor={anchor}
                      fontSize={9.4}
                      fontWeight={600}
                      fill="#1d3c54"
                      stroke="#fcfaf6"
                      strokeWidth={3}
                      paintOrder="stroke"
                      fontFamily="'Noto Sans SC', sans-serif"
                    >
                      {gate.modernCrossLabel}
                    </text>
                  </g>
                );
              })}
          </g>
        )}

        {/* Primary: Ming Wanli Boat-Shaped Brick Wall (Muted Archival Terracotta Hairline + Subtle 2.5D Relief) */}
        {boatCityToggles.wall1616 && (
          <g>
            {/* 极克制 2.5D 城垣微厚边底影，仅增沙盘纸艺层次不遮挡底图 */}
            <path
              d={wall1616Path}
              transform="translate(0, 2)"
              fill="none"
              stroke="#5c3624"
              strokeWidth={2.2}
              strokeOpacity={usesRasterTiles ? 0.2 : 0.26}
              strokeLinejoin="round"
              style={{ pointerEvents: 'none' }}
            />
            <path
              d={wall1616Path}
              fill="#f5ede0"
              fillOpacity={usesRasterTiles ? 0.045 : 0.16}
              stroke="#a64b37"
              strokeWidth={1.55}
              strokeOpacity={0.84}
              strokeLinejoin="round"
              filter="url(#boatCityRelief)"
              style={{ pointerEvents: 'none' }}
            />
            <path
              d={wall1616Path}
              fill="none"
              stroke="#fcfaf6"
              strokeWidth={0.65}
              strokeDasharray="2 3"
              strokeOpacity={0.68}
              style={{ pointerEvents: 'none' }}
            />

            {/* Delicate Corner Bastions */}
            {BOAT_CITY_BASTIONS.map((coord, idx) => {
              const [bx, by] = project(coord);
              return (
                <rect
                  key={`bastion-${idx}`}
                  x={bx - 2.6}
                  y={by - 2.6}
                  width={5.2}
                  height={5.2}
                  fill="#fcfaf6"
                  stroke="#a64b37"
                  strokeWidth={1}
                  strokeOpacity={0.8}
                  rx={0.6}
                  style={{ pointerEvents: 'none' }}
                />
              );
            })}

            {/* Exact Calibrated Four Gate Portals + Precision Crosshairs */}
            {BOAT_CITY_GATE_META.map((gate) => {
              const effectiveCoord = gateCoordOverrides[gate.siteId] || gate.coord;
              const [gx, gy] = project(effectiveCoord);
              const isCalibrating = isRotationMode && calibratingGateId === gate.siteId;
              const isSel = isCalibrating || selectedSiteId === gate.siteId;
              return (
                <g
                  key={`portal-${gate.siteId}`}
                  transform={`translate(${gx}, ${gy}) rotate(${gate.angleDeg - bearing})`}
                  className={isRotationMode ? 'cursor-move' : 'cursor-pointer'}
                  onClick={() => onSelectGate(gate.siteId)}
                >
                  {/* Precision calibration ring */}
                  <circle
                    cx={0}
                    cy={0}
                    r={isCalibrating ? 14 : isRotationMode ? 11.5 : isSel ? 10 : 7.5}
                    fill={isCalibrating ? '#8c2d19' : isSel ? '#a64b37' : '#fcfaf6'}
                    fillOpacity={isCalibrating ? 0.22 : isSel ? 0.18 : 0.4}
                    stroke={isCalibrating ? '#8c2d19' : '#a64b37'}
                    strokeWidth={isCalibrating ? 1.4 : isRotationMode ? 1.15 : 0.85}
                    strokeDasharray={isCalibrating ? '3 2' : '2 1.5'}
                    strokeOpacity={isRotationMode ? 0.92 : 0.72}
                  />
                  {/* Architectural Gate Bracket */}
                  <rect
                    x={-4.5}
                    y={-5.8}
                    width={9}
                    height={11.6}
                    fill={isSel ? '#8c2d19' : '#fcfaf6'}
                    stroke="#8c2d19"
                    strokeWidth={1.3}
                    rx={1.1}
                  />
                  <line
                    x1={-5.5}
                    y1={0}
                    x2={5.5}
                    y2={0}
                    stroke={isSel ? '#f6e3b4' : '#8c2d19'}
                    strokeWidth={1.8}
                  />
                  <circle cx={0} cy={0} r={1.3} fill={isSel ? '#fcfaf6' : '#8c2d19'} />
                </g>
              );
            })}
          </g>
        )}


        {/* Crisp Cartographic Wall Annotations */}
        <g style={{ pointerEvents: 'none' }}>
          {boatCityToggles.wall1616 && (
            <text
              x={nx}
              y={ny - 8}
              textAnchor="middle"
              fontSize={10}
              fontWeight={600}
              fill="#8c3b29"
              stroke="#fcfaf6"
              strokeWidth={2.8}
              paintOrder="stroke"
              fontFamily="'Noto Serif SC', serif"
            >
              北垣无门 · 陆路禁穿（船底防漏水 · 万历砖城 2520 米）
            </text>
          )}
          {boatCityToggles.wall1512 && (
            <text
              x={wx - 4}
              y={wy - 5}
              textAnchor="end"
              fontSize={9.2}
              fontWeight={600}
              fill="#7d6138"
              stroke="#fcfaf6"
              strokeWidth={2.6}
              paintOrder="stroke"
              fontFamily="'Noto Serif SC', serif"
            >
              1512 易瓒土城
            </text>
          )}
          {boatCityToggles.wall1766 && (
            <text
              x={qx + 5}
              y={qy - 4}
              textAnchor="start"
              fontSize={9.2}
              fontWeight={600}
              fill="#425d73"
              stroke="#fcfaf6"
              strokeWidth={2.6}
              paintOrder="stroke"
              fontFamily="'Noto Serif SC', serif"
            >
              1766 乾隆砖城
            </text>
          )}
        </g>
      </g>
    );
  },
);
BoatCityVectorSlice.displayName = 'BoatCityVectorSlice';

/** 水系三代配色：古水系褐、夺淮期赭黄、1950 后今水系蓝 */
const WATER_EPOCH_COLORS: Record<string, string> = {
  ancient: '#7d5a3c',
  yellow_river_1128: '#a9762f',
  modern_1950: '#2f6c8c',
};
const WATER_EPOCH_TAGS: Record<string, string> = {
  ancient: '古',
  yellow_river_1128: '夺淮',
  modern_1950: '今',
};
/** 水向光带配色：比底色更亮的同色系，沿「源→尾闾」推进示意流向 */
const WATER_FLOW_COLORS: Record<string, string> = {
  ancient: '#d6ad79',
  yellow_river_1128: '#e6b962',
  modern_1950: '#a8dcf0',
};

// ==================== MAIN CARTOGRAPHIC MAP ====================
export const CartographicMap: React.FC<CartographicMapProps> = ({
  layerMode,
  onChangeLayerMode,
  baseMap,
  onChangeBaseMap,
  adminAreaMode,
  onChangeAdminAreaMode,
  showFourBounds = false,
  onToggleFourBounds,
  overlays,
  onToggleOverlay,
  showHydrologyOnRealMap,
  onChangeShowHydrologyOnRealMap,
  boatCityToggles,
  onToggleBoatCityPeriod,
  currentEra,
  selectedSiteId,
  onSelectSite,
  townshipCollection,
  selectedTownshipId,
  onSelectTownship,
  visitedIds,
  exploredIds,
  activeStoryline,
  storyActIndex,
  onSelectStoryAct,
  overlayOpacity,
  onChangeOverlayOpacity,
  isAutoPlaying,
  focusRequest,
  isImmersive = false,
  isFocus = false,
  onToggleImmersive,
  onExitImmersive,
  onCalibrateGate,
  prosperityEraId,
  boatCityProsperityOn = false,
  onJumpToGazetteer,
  onSelectCommercialZone,
  mobileSheetOpen = false,
  onOpenMapCard,
  theaterOverviewNonce = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Minimal unified map state
  const [size, setSize] = useState({ width: 960, height: 640 });
  const [camera, setCamera] = useState<CameraState>(LAYER_PRESETS.evolution);
  const [bearing, setBearing] = useState<number>(0); // Map rotation in degrees (0 = North Up)
  const [isDragging, setIsDragging] = useState(false);
  const [layersDrawerOpen, setLayersDrawerOpen] = useState(false);
  const [compassDrawerOpen, setCompassDrawerOpen] = useState(false);
  const [isRotationMode, setIsRotationMode] = useState(false);
  const [calibratingGateId, setCalibratingGateId] = useState<string | null>(null);
  const [gateCoordOverrides, setGateCoordOverrides] = useState<Record<string, [number, number]>>({});
  const [nudgeStepMeters, setNudgeStepMeters] = useState<2 | 10>(2);
  const [calibrationLoggedFlash, setCalibrationLoggedFlash] = useState(false);
  // 剧场幕点位：城门类幕次跟随城门拖拽校准值，避免与遗址图层城门点位错位
  const getEffectiveActCoord = useCallback(
    (act: { coord: [number, number]; linkedSiteId?: string }): [number, number] =>
      (act.linkedSiteId && gateCoordOverrides[act.linkedSiteId]) || act.coord,
    [gateCoordOverrides],
  );
  const [showImmersiveHint, setShowImmersiveHint] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState<HoveredFeature>(null);
  const [tileFallbackMode, setTileFallbackMode] = useState<'autonavi' | 'osm' | 'offline'>('autonavi');
  // 实景底图服务商：生产环境固定高德地图；仅本地开发态（IS_GOOGLE_DEV_CALIBRATION）开放 Google 地图校对
  const [realMapProvider, setRealMapProvider] = useState<RealMapProvider>('amap');
  const [googleMapType, setGoogleMapType] = useState<GoogleMapType>('roadmap');
  const [googleSession, setGoogleSession] = useState<GoogleTileSession | null>(null);
  const [googleStatus, setGoogleStatus] = useState<
    'idle' | 'loading' | 'official' | 'dev-tile' | 'fallback'
  >('idle');
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [googleAttribution, setGoogleAttribution] = useState<string>('© Google');
  const [googleRetryNonce, setGoogleRetryNonce] = useState<number>(0);
  const googleApiKey = useMemo(
    () => (IS_GOOGLE_DEV_CALIBRATION ? getGoogleMapsApiKey() : ''),
    [],
  );
  const googleKeyConfigured = IS_GOOGLE_DEV_CALIBRATION && hasGoogleMapsApiKey(googleApiKey);
  const [swipePercent, setSwipePercent] = useState<number>(50);
  useEffect(() => trackReturn('view', { camera, bearing, swipePercent }), [camera, bearing, swipePercent]);
  // 水系年代视图：auto 跟随朝代；其余为手动切换；compare 三代并列对照
  const [waterViewMode, setWaterViewMode] = useState<
    'auto' | 'ancient' | 'yellow_river_1128' | 'modern_1950' | 'compare'
  >('auto');
  const [waterLegendOpen, setWaterLegendOpen] = useState(false);
  // 陆路古驿道与河流水向默认常开流动光带（遵守系统 prefers-reduced-motion 降级，不堆冗余开关）
  const routeFlowOn = true;
  const waterFlowOn = true;
  const [gps, setGps] = useState<GpsState>({ status: 'idle' });
  const [selectedCommercialZoneId, setSelectedCommercialZoneId] = useState<string | null>(null);
  const [hoveredCommercialZoneId, setHoveredCommercialZoneId] = useState<string | null>(null);
  const [anecdoteSiteId, setAnecdoteSiteId] = useState<string | null>(null);
  const [selectedRouteWaypoint, setSelectedRouteWaypoint] = useState<string | null>(null);
  // 水系交叉注记点选（汇流/涵洞/跨代叠压）：仅文本，无预生成配音
  const [selectedCrossingId, setSelectedCrossingId] = useState<string | null>(null);
  // 河流点选：展示「源头→尾闾→流向考据」，仅文本，无预生成配音
  const [selectedRiverId, setSelectedRiverId] = useState<string | null>(null);
  const [selectedRiverAnchor, setSelectedRiverAnchor] = useState<[number, number] | null>(null);

  // 浮层卡互斥：地图上一次只保留一张考据卡，避免多卡叠加遮挡沙盘。
  // 供各 pin 点击前统一调用；关闭时同时收起移动端档案抽屉，两套信息载体不同时占用画面。
  const clearMapCards = useCallback(() => {
    setSelectedRouteWaypoint(null);
    setSelectedCrossingId(null);
    setSelectedRiverId(null);
    setSelectedRiverAnchor(null);
    setAnecdoteSiteId(null);
    setSelectedCommercialZoneId(null);
  }, []);

  const [layerIndicator, setLayerIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });
  const layerTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const swipeDraggingRef = useRef<boolean>(false);
  const wasPinchRef = useRef<boolean>(false);
  const tileErrorsRef = useRef<number>(0);
  const gpsWatchIdRef = useRef<number | null>(null);
  const gpsHasFlownRef = useRef<boolean>(false);
  const compassLongPressTimerRef = useRef<number | null>(null);
  const compassLongPressedRef = useRef<boolean>(false);
  const gateDragRef = useRef<{
    active: boolean;
    siteId: string;
    pointerId: number;
    startX: number;
    startY: number;
    startWorldX: number;
    startWorldY: number;
    latestCoord: [number, number];
    moved: boolean;
  } | null>(null);

  const dragRef = useRef<{
    active: boolean;
    mode: 'pan' | 'rotate';
    pointerId: number;
    startX: number;
    startY: number;
    startWorldX: number;
    startWorldY: number;
    startBearing: number;
    startAngle: number;
    moved: boolean;
  }>({
    active: false,
    mode: 'pan',
    pointerId: -1,
    startX: 0,
    startY: 0,
    startWorldX: 0,
    startWorldY: 0,
    startBearing: 0,
    startAngle: 0,
    moved: false,
  });

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; angle: number; zoom: number; bearing: number } | null>(
    null,
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 专题标签朱砂指示条：跟随选中项平滑滑动，用 rAF 等布局稳定后测量
  useEffect(() => {
    const idx = LAYER_META.findIndex((m) => m.id === layerMode);
    let raf = 0;
    const measure = () => {
      const btn = layerTabRefs.current[idx < 0 ? 0 : idx];
      if (btn) {
        setLayerIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
      }
    };
    raf = window.requestAnimationFrame(measure);
    return () => window.cancelAnimationFrame(raf);
  }, [layerMode, size.width]);

  // Briefly display auto-fading tap-to-restore hint when entering mobile immersive mode
  useEffect(() => {
    if (isImmersive) {
      setLayersDrawerOpen(false);
      setCompassDrawerOpen(false);
      setShowImmersiveHint(true);
      const timer = window.setTimeout(() => setShowImmersiveHint(false), 1800);
      return () => window.clearTimeout(timer);
    }
    setShowImmersiveHint(false);
  }, [isImmersive]);

  // Clean up GPS watcher & long-press timer on unmount
  useEffect(() => {
    return () => {
      if (gpsWatchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      }
      if (compassLongPressTimerRef.current !== null) {
        window.clearTimeout(compassLongPressTimerRef.current);
      }
    };
  }, []);

  // Optional mobile compass heading listener when GPS live location is active
  useEffect(() => {
    if (gps.status !== 'active') return;
    const handleOrientation = (evt: DeviceOrientationEvent) => {
      const webkitEvt = evt as DeviceOrientationEvent & { webkitCompassHeading?: number };
      let headingDeg: number | null = null;
      if (typeof webkitEvt.webkitCompassHeading === 'number' && !Number.isNaN(webkitEvt.webkitCompassHeading)) {
        headingDeg = webkitEvt.webkitCompassHeading;
      } else if (typeof evt.alpha === 'number' && !Number.isNaN(evt.alpha)) {
        headingDeg = (360 - evt.alpha) % 360;
      }
      if (headingDeg !== null) {
        setGps((prev) => (prev.status === 'active' ? { ...prev, heading: headingDeg } : prev));
      }
    };
    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [gps.status]);

  const zoomOffset = useMemo(() => {
    const minDim = Math.min(size.width, size.height);
    if (minDim < 440) return -0.7;
    if (minDim < 620) return -0.3;
    return 0;
  }, [size.width, size.height]);

  const effectiveZoom = Math.max(8.4, Math.min(MAX_ZOOM, camera.zoom + zoomOffset));

  // 2D 镜头县域边界：最远只能缩放到县域约占视口 55%，用户手势（拖拽/双指/滚轮/按钮）不再漂入黄海或省外空白
  const minCameraZoom = useMemo(() => {
    const minEff = computeCountyMinEffectiveZoom(size.width, size.height);
    return Math.min(MAX_ZOOM - 2, Math.max(MIN_ZOOM, minEff - zoomOffset));
  }, [size.width, size.height, zoomOffset]);
  const minCameraZoomRef = useRef(minCameraZoom);
  minCameraZoomRef.current = minCameraZoom;
  // 时空剧场 / 古今四至：需展示县外行迹与四至界标，不加县域遮罩与镜头边界
  const showTerritoryBounds =
    Boolean(showFourBounds) ||
    layerMode === 'territory' ||
    (layerMode === 'evolution' && adminAreaMode === 'boundaries');
  const isCountyViewUnbounded = layerMode === 'theater' || showTerritoryBounds;
  const clampUserZoom = useCallback(
    (z: number) =>
      Math.max(isCountyViewUnbounded ? MIN_ZOOM : minCameraZoomRef.current, Math.min(MAX_ZOOM, z)),
    [isCountyViewUnbounded],
  );

  // 视口尺寸变化（横竖屏切换/窗口缩放）导致最小缩放上调时，自动回弹到县域范围
  useEffect(() => {
    if (isCountyViewUnbounded || layerMode === 'songjiang') return;
    setCamera((prev) => {
      const c = clampCenterToCounty(prev.lng, prev.lat);
      const z = prev.zoom < minCameraZoom ? minCameraZoom : prev.zoom;
      if (z === prev.zoom && c.lng === prev.lng && c.lat === prev.lat) return prev;
      return { lng: c.lng, lat: c.lat, zoom: z };
    });
  }, [minCameraZoom, layerMode, isCountyViewUnbounded]);

  // Strict 3-Tier Zoom-Adaptive LOD:
  // L1 (< 10): County macro outline only
  // L2 (10..13): Soft-bordered 30 townships / modern subdistricts & historical sites
  // L3 (> 13 or boatcity/prosperity): micro-scale base rendering.
  // NOTE: LOD only governs BASE detail (waterways/landmarks density). The boat-city
  // vector slice is gated separately by layerMode === 'boatcity' at render time,
  // so prosperity/theater at L3 do NOT inherit city walls, moat, gates or old streets.
  const lodTier: LodTier = useMemo(() => {
    if (layerMode === 'boatcity' || layerMode === 'prosperity' || effectiveZoom > 13.0) return 'L3';
    if (effectiveZoom < 10.0) return 'L1';
    return 'L2';
  }, [layerMode, effectiveZoom]);

  const isMacroScale = lodTier === 'L1';
  const isMicroScale = lodTier === 'L3';
  const usesRasterTiles = baseMap === 'realmap' || baseMap === 'swipe';
  const showProsperity =
    layerMode === 'prosperity' || (layerMode === 'boatcity' && boatCityProsperityOn);

  // Sync camera preset & reset transient popovers when switching main thematic layer
  useEffect(() => {
    setAnecdoteSiteId(null);
    if (!showProsperity) {
      setSelectedCommercialZoneId(null);
    }
    if (layerMode === 'theater') {
      const act = activeStoryline.acts[storyActIndex] || activeStoryline.acts[0];
      if (act) {
        const [lng, lat] = getEffectiveActCoord(act);
        setCamera({ lng, lat, zoom: act.zoom });
      }
      return;
    }
    setCamera(LAYER_PRESETS[layerMode]);
  }, [layerMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // 档案抽屉与地图浮层二选一：抽屉展开时收起所有浮层卡，避免两套弹窗叠加遮挡
  useEffect(() => {
    if (mobileSheetOpen) clearMapCards();
  }, [mobileSheetOpen, clearMapCards]);

  // Auto-fly camera to active Story Act in Theater mode：
  // 1) 三段式电影级抛物线运镜（Zoom-out 俯瞰行迹 → 弧线平移 → Zoom-in 俯冲聚焦），彻底告别生硬瞬移；
  // 2) 抵达落位且处于播映态（isAutoPlaying）时，平滑接力 Ken Burns 缓推镜（每幕缓推 +0.48 zoom），用户拖拽即自动让权。
  const cameraFlyRef = useRef<CameraState>(LAYER_PRESETS.evolution);
  const userOverrideTheaterCamRef = useRef(false);
  useEffect(() => {
    cameraFlyRef.current = camera;
  }, [camera]);
  useEffect(() => {
    if (isDragging) userOverrideTheaterCamRef.current = true;
  }, [isDragging]);

  useEffect(() => {
    if (layerMode !== 'theater') return;
    const act = activeStoryline.acts[storyActIndex];
    if (!act) return;
    userOverrideTheaterCamRef.current = false;
    const [lng, lat] = getEffectiveActCoord(act);
    const target: CameraState = { lng, lat, zoom: act.zoom };
    const from = cameraFlyRef.current;

    const dist = Math.hypot(target.lng - from.lng, target.lat - from.lat);
    const dz = Math.abs(target.zoom - from.zoom);
    // 跨镇/跨县自动计算优雅拉远弧顶（俯瞰整体路线后再俯冲聚焦目标）
    const arcDip = Math.min(2.15, dist * 4.2 + (dist > 0.08 ? 0.55 : 0) + dz * 0.15);
    const flyDuration = Math.min(1850, Math.max(950, 950 + dist * 900));
    const kenBurnsMaxDelta = 0.48;
    const kenBurnsDuration = 18000;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (userOverrideTheaterCamRef.current) return;
      const elapsed = now - start;
      if (elapsed <= flyDuration) {
        const t = Math.min(1, elapsed / flyDuration);
        // 平滑 S 曲线 ease-in-out cubic，起落不生硬
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const baseZoom = from.zoom + (target.zoom - from.zoom) * e;
        const dipZoom = arcDip * Math.sin(Math.PI * t);
        const next: CameraState = {
          lng: from.lng + (target.lng - from.lng) * e,
          lat: from.lat + (target.lat - from.lat) * e,
          zoom: Math.max(8.8, baseZoom - dipZoom),
        };
        cameraFlyRef.current = next;
        setCamera(next);
        raf = requestAnimationFrame(tick);
      } else if (isAutoPlaying) {
        // 播映期间极克制的 Ken Burns 缓推镜，让古图呼吸感十足
        const kbT = Math.min(1, (elapsed - flyDuration) / kenBurnsDuration);
        const nextZoom = Math.min(17.2, target.zoom + kenBurnsMaxDelta * kbT);
        const next: CameraState = { lng: target.lng, lat: target.lat, zoom: nextZoom };
        cameraFlyRef.current = next;
        setCamera(next);
        if (kbT < 1) raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layerMode, activeStoryline.id, storyActIndex, activeStoryline.acts, getEffectiveActCoord, isAutoPlaying]);

  // 剧场一键「全览路线」：自动计算当前剧目全部幕次包络框并平滑飞镜俯瞰全局
  useEffect(() => {
    if (layerMode !== 'theater' || !theaterOverviewNonce) return;
    const coords = activeStoryline.acts.map((a) => getEffectiveActCoord(a));
    if (!coords.length) return;
    userOverrideTheaterCamRef.current = false;
    const lngs = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    const centerLng = (Math.min(...lngs) + Math.max(...lngs)) * 0.5;
    const centerLat = (Math.min(...lats) + Math.max(...lats)) * 0.5;
    const span = Math.max(Math.max(...lngs) - Math.min(...lngs), Math.max(...lats) - Math.min(...lats));
    const targetZoom =
      span < 0.015 ? 14.3 : span < 0.08 ? 12.1 : span < 0.35 ? 10.7 : 9.6;
    const from = cameraFlyRef.current;
    let raf = 0;
    const start = performance.now();
    const dur = 820;
    const tick = (now: number) => {
      if (userOverrideTheaterCamRef.current) return;
      const t = Math.min(1, (now - start) / dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const next: CameraState = {
        lng: from.lng + (centerLng - from.lng) * e,
        lat: from.lat + (centerLat - from.lat) * e,
        zoom: from.zoom + (targetZoom - from.zoom) * e,
      };
      cameraFlyRef.current = next;
      setCamera(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [theaterOverviewNonce, layerMode, activeStoryline.acts, getEffectiveActCoord]);

  // Fly to focused site or township when requested externally
  useEffect(() => {
    if (!focusRequest) return;
    setCamera({
      lng: focusRequest.coord[0],
      lat: focusRequest.coord[1],
      zoom: focusRequest.zoom,
    });
  }, [focusRequest]);
  // Restore the viewport after the initial layer preset.
  useEffect(() => {
    if (!cityReturn.view) return;
    const { camera, bearing, swipePercent } = cityReturn.view;
    setCamera(camera);
    setBearing(bearing);
    setSwipePercent(swipePercent);
  }, []);


  useEffect(() => {
    if (usesRasterTiles) {
      tileErrorsRef.current = 0;
      setTileFallbackMode('autonavi');
    }
  }, [usesRasterTiles]);

  // 仅本地开发态（IS_GOOGLE_DEV_CALIBRATION）切换到 Google 校对底图：
  // 1. 若配置了 VITE_GOOGLE_MAPS_API_KEY，优先请求官方 Map Tiles API；
  // 2. 若未配置 Key 或官方 API 未开通 Billing/返回 403，自动切入免绑卡 Google 开发校对瓦片；
  // 3. 生产构建（npm run build）由 Vite 静态裁剪，绝不触发任何 Google 请求。
  useEffect(() => {
    if (!IS_GOOGLE_DEV_CALIBRATION || !usesRasterTiles || realMapProvider !== 'google') {
      if (realMapProvider === 'amap') {
        setGoogleStatus('idle');
        setGoogleNotice(null);
      }
      return;
    }

    if (!googleKeyConfigured) {
      tileErrorsRef.current = 0;
      setGoogleSession(null);
      setGoogleStatus('dev-tile');
      setGoogleNotice(null);
      return;
    }

    let cancelled = false;
    setGoogleStatus('loading');
    setGoogleNotice(null);

    getOrCreateGoogleTileSession(googleMapType, {
      apiKey: googleApiKey,
      forceRefresh: googleRetryNonce > 0,
    })
      .then((session) => {
        if (cancelled) return;
        tileErrorsRef.current = 0;
        setGoogleSession(session);
        setGoogleStatus('official');
        setGoogleNotice(null);
      })
      .catch((error) => {
        if (cancelled) return;
        tileErrorsRef.current = 0;
        setGoogleSession(null);
        // 官方 API 403/未开通结算时，在本地开发校对模式下自动切换至免绑卡 Google 校对瓦片
        setGoogleStatus('dev-tile');
        const reason = formatGoogleTileFallbackNotice(error);
        setGoogleNotice(
          reason.includes('鉴权失败')
            ? '开发校对模式 · 官方 API 暂未开通结算/权限，已切至免绑卡 Google 校对瓦片。'
            : '开发校对模式 · 官方会话未就绪，已尝试免绑卡 Google 校对瓦片。',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [
    usesRasterTiles,
    realMapProvider,
    googleMapType,
    googleApiKey,
    googleKeyConfigured,
    googleRetryNonce,
  ]);

  const isUsingGoogleOfficialTiles =
    IS_GOOGLE_DEV_CALIBRATION &&
    usesRasterTiles &&
    realMapProvider === 'google' &&
    googleStatus === 'official' &&
    Boolean(googleSession && googleApiKey);

  const isUsingGoogleDevTiles =
    IS_GOOGLE_DEV_CALIBRATION &&
    usesRasterTiles &&
    realMapProvider === 'google' &&
    googleStatus === 'dev-tile';

  const isUsingGoogleTiles = isUsingGoogleOfficialTiles || isUsingGoogleDevTiles;

  // Google 官方瓦片激活时按视口防抖查询版权归属；开发校对瓦片展示 © Google
  useEffect(() => {
    if (!IS_GOOGLE_DEV_CALIBRATION || !isUsingGoogleOfficialTiles || !googleSession || !googleApiKey) {
      setGoogleAttribution('© Google');
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const degPerPxLng = 360 / (256 * Math.pow(2, effectiveZoom));
      const degPerPxLat = degPerPxLng * Math.cos((camera.lat * Math.PI) / 180);
      const halfLng = Math.max(0.002, (size.width / 2) * degPerPxLng);
      const halfLat = Math.max(0.002, (size.height / 2) * degPerPxLat);
      fetchGoogleViewportAttribution({
        session: googleSession.session,
        apiKey: googleApiKey,
        zoom: effectiveZoom,
        north: Math.min(85, camera.lat + halfLat),
        south: Math.max(-85, camera.lat - halfLat),
        east: Math.min(180, camera.lng + halfLng),
        west: Math.max(-180, camera.lng - halfLng),
      }).then((text) => {
        if (!cancelled) setGoogleAttribution(text);
      });
    }, 600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isUsingGoogleOfficialTiles,
    googleSession,
    googleApiKey,
    effectiveZoom,
    camera.lng,
    camera.lat,
    size.width,
    size.height,
  ]);

  const centerWorldX = useMemo(
    () => lngToWorldX(camera.lng, effectiveZoom),
    [camera.lng, effectiveZoom],
  );
  const centerWorldY = useMemo(
    () => latToWorldY(camera.lat, effectiveZoom),
    [camera.lat, effectiveZoom],
  );

  // Rotation-aware Web Mercator projection (exact sync with rotated AMap tiles!)
  const project = useCallback(
    (coord: [number, number]): [number, number] => {
      const dx = lngToWorldX(coord[0], effectiveZoom) - centerWorldX;
      const dy = latToWorldY(coord[1], effectiveZoom) - centerWorldY;
      if (Math.abs(bearing) < 0.01) {
        return [size.width / 2 + dx, size.height / 2 + dy];
      }
      const rad = (-bearing * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return [
        size.width / 2 + dx * cos - dy * sin,
        size.height / 2 + dx * sin + dy * cos,
      ];
    },
    [size.width, size.height, effectiveZoom, centerWorldX, centerWorldY, bearing],
  );

  const metersPerPixel = useMemo(() => {
    const earthCircumference = 40075016.686;
    return (
      (earthCircumference * Math.cos((34.135 * Math.PI) / 180)) /
      (256 * Math.pow(2, effectiveZoom))
    );
  }, [effectiveZoom]);

  const metersToPixels = useCallback(
    (meters: number) => meters / metersPerPixel,
    [metersPerPixel],
  );

  const toPolylinePoints = useCallback(
    (coords: [number, number][]) => coords.map((c) => project(c).join(',')).join(' '),
    [project],
  );

  const getEffectiveSiteCoord = useCallback(
    (site: HistoricalSite): [number, number] => gateCoordOverrides[site.id] || site.coord,
    [gateCoordOverrides],
  );

  const emitGateCalibration = useCallback(
    (siteId: string, nextCoord: [number, number], overridesSnapshot?: Record<string, [number, number]>) => {
      const site = HISTORICAL_SITES[siteId];
      if (!site) return;
      const baseMeta = BOAT_CITY_GATE_META.find((g) => g.siteId === siteId);
      const originalCoord = baseMeta ? baseMeta.coord : site.coord;
      const mergedOverrides = { ...(overridesSnapshot || gateCoordOverrides), [siteId]: nextCoord };
      const allGates: Record<string, [number, number]> = {};
      BOAT_CITY_GATE_META.forEach((g) => {
        allGates[g.siteId] = mergedOverrides[g.siteId] || g.coord;
      });
      const deltaMeters = haversineDistanceMeters(originalCoord, nextCoord);

      onCalibrateGate?.({
        siteId,
        name: site.name,
        previousCoord: originalCoord,
        calibratedCoord: nextCoord,
        deltaMeters,
        allGates,
        timestamp: new Date().toISOString(),
      });
    },
    [gateCoordOverrides, onCalibrateGate],
  );

  const handleNudgeGate = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (!calibratingGateId) return;
      const site = HISTORICAL_SITES[calibratingGateId];
      if (!site) return;
      const currentCoord = gateCoordOverrides[calibratingGateId] || site.coord;
      const stepPx = metersToPixels(nudgeStepMeters);
      const screenDx = dir === 'right' ? stepPx : dir === 'left' ? -stepPx : 0;
      const screenDy = dir === 'down' ? stepPx : dir === 'up' ? -stepPx : 0;

      const rad = (bearing * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const worldDx = screenDx * cos - screenDy * sin;
      const worldDy = screenDx * sin + screenDy * cos;

      const nextWorldX = lngToWorldX(currentCoord[0], effectiveZoom) + worldDx;
      const nextWorldY = latToWorldY(currentCoord[1], effectiveZoom) + worldDy;
      const nextCoord: [number, number] = [
        Number(worldXToLng(nextWorldX, effectiveZoom).toFixed(6)),
        Number(worldYToLat(nextWorldY, effectiveZoom).toFixed(6)),
      ];

      const nextOverrides = { ...gateCoordOverrides, [calibratingGateId]: nextCoord };
      setGateCoordOverrides(nextOverrides);
      emitGateCalibration(calibratingGateId, nextCoord, nextOverrides);
    },
    [
      calibratingGateId,
      gateCoordOverrides,
      metersToPixels,
      nudgeStepMeters,
      bearing,
      effectiveZoom,
      emitGateCalibration,
    ],
  );

  const handleResetCalibratingGate = useCallback(() => {
    if (!calibratingGateId) return;
    const baseMeta = BOAT_CITY_GATE_META.find((g) => g.siteId === calibratingGateId);
    const site = HISTORICAL_SITES[calibratingGateId];
    const originalCoord = baseMeta ? baseMeta.coord : site?.coord;
    if (!originalCoord) return;

    const nextOverrides = { ...gateCoordOverrides };
    delete nextOverrides[calibratingGateId];
    setGateCoordOverrides(nextOverrides);
    emitGateCalibration(calibratingGateId, originalCoord, nextOverrides);
  }, [calibratingGateId, gateCoordOverrides, emitGateCalibration]);

  const handleStartGateDrag = useCallback(
    (e: React.PointerEvent, siteId: string) => {
      if (!isRotationMode || isImmersive) return;
      const site = HISTORICAL_SITES[siteId];
      if (!site || site.category !== 'gate') return;
      e.stopPropagation();
      const coord = gateCoordOverrides[siteId] || site.coord;
      setCalibratingGateId(siteId);
      setCompassDrawerOpen(false);
      setLayersDrawerOpen(false);
      containerRef.current?.setPointerCapture(e.pointerId);
      gateDragRef.current = {
        active: true,
        siteId,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startWorldX: lngToWorldX(coord[0], effectiveZoom),
        startWorldY: latToWorldY(coord[1], effectiveZoom),
        latestCoord: coord,
        moved: false,
      };
    },
    [isRotationMode, isImmersive, gateCoordOverrides, effectiveZoom],
  );

  const handleSelectGate = useCallback(
    (siteId: string) => {
      if (isImmersive) {
        onExitImmersive?.();
        return;
      }
      if (dragRef.current.moved) return;
      if (isRotationMode) {
        setCalibratingGateId(siteId);
        setCompassDrawerOpen(false);
        return;
      }
      const site = HISTORICAL_SITES[siteId];
      if (site) onSelectSite(site);
    },
    [isImmersive, onExitImmersive, isRotationMode, onSelectSite],
  );

  // Google 纯卫星影像在中国大陆为 WGS-84，拉取瓦片时将 GCJ-02 相机中心自动反算至 WGS-84，消除 ~500m 偏移；
  // 高德实景及 Google 街道/地形底图均为 GCJ-02，直接沿用历史舆图坐标中心。
  const tileCenterCoord = useMemo<[number, number]>(() => {
    if (isUsingGoogleTiles && googleMapType === 'satellite') {
      return gcj02ToWgs84(camera.lng, camera.lat);
    }
    return [camera.lng, camera.lat];
  }, [isUsingGoogleTiles, googleMapType, camera.lng, camera.lat]);

  const tileCenterWorldX = useMemo(
    () => lngToWorldX(tileCenterCoord[0], effectiveZoom),
    [tileCenterCoord, effectiveZoom],
  );
  const tileCenterWorldY = useMemo(
    () => latToWorldY(tileCenterCoord[1], effectiveZoom),
    [tileCenterCoord, effectiveZoom],
  );

  // Web Mercator raster tiles with diagonal overscan when rotated (zero corner gaps!)
  const visibleTiles = useMemo(() => {
    if (!usesRasterTiles) return [];
    if (!isUsingGoogleTiles && tileFallbackMode === 'offline') return [];
    const tz = Math.max(8, Math.min(17, Math.round(effectiveZoom)));
    const tileScale = Math.pow(2, effectiveZoom - tz);
    const renderedTilePx = 256 * tileScale;

    const halfW =
      Math.abs(bearing) < 0.01 ? size.width / 2 : Math.hypot(size.width, size.height) / 2;
    const halfH =
      Math.abs(bearing) < 0.01 ? size.height / 2 : Math.hypot(size.width, size.height) / 2;

    const minTx = Math.floor((tileCenterWorldX - halfW) / renderedTilePx);
    const maxTx = Math.floor((tileCenterWorldX + halfW) / renderedTilePx);
    const minTy = Math.floor((tileCenterWorldY - halfH) / renderedTilePx);
    const maxTy = Math.floor((tileCenterWorldY + halfH) / renderedTilePx);

    const tiles: { key: string; url: string; left: number; top: number; size: number }[] = [];
    const maxIndex = Math.pow(2, tz) - 1;

    for (let tx = minTx; tx <= maxTx; tx++) {
      if (tx < 0 || tx > maxIndex) continue;
      for (let ty = minTy; ty <= maxTy; ty++) {
        if (ty < 0 || ty > maxIndex) continue;
        const left = size.width / 2 + (tx * renderedTilePx - tileCenterWorldX);
        const top = size.height / 2 + (ty * renderedTilePx - tileCenterWorldY);
        const serverNum = ((tx + ty) & 3) + 1;
        const url =
          IS_GOOGLE_DEV_CALIBRATION && isUsingGoogleOfficialTiles && googleSession
            ? buildGoogleTileUrl(tz, tx, ty, googleSession.session, googleApiKey)
            : IS_GOOGLE_DEV_CALIBRATION && isUsingGoogleDevTiles
              ? buildGoogleDevCalibrationTileUrl(googleMapType, tz, tx, ty)
              : tileFallbackMode === 'autonavi'
                ? `https://webrd0${serverNum}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=8&x=${tx}&y=${ty}&z=${tz}`
                : `https://tile.openstreetmap.org/${tz}/${tx}/${ty}.png`;
        tiles.push({
          key: isUsingGoogleOfficialTiles
            ? `google-official-${googleMapType}-${tz}-${tx}-${ty}`
            : isUsingGoogleDevTiles
              ? `google-dev-${googleMapType}-${tz}-${tx}-${ty}`
              : `${tileFallbackMode}-${tz}-${tx}-${ty}`,
          url,
          left,
          top,
          size: renderedTilePx + 0.6,
        });
      }
    }
    return tiles;
  }, [
    usesRasterTiles,
    isUsingGoogleTiles,
    isUsingGoogleOfficialTiles,
    isUsingGoogleDevTiles,
    googleSession,
    googleApiKey,
    googleMapType,
    tileFallbackMode,
    effectiveZoom,
    tileCenterWorldX,
    tileCenterWorldY,
    size.width,
    size.height,
    bearing,
  ]);

  const handleTileError = () => {
    tileErrorsRef.current += 1;
    if (tileErrorsRef.current >= 4) {
      if (IS_GOOGLE_DEV_CALIBRATION && isUsingGoogleOfficialTiles) {
        tileErrorsRef.current = 0;
        invalidateGoogleTileSession(googleMapType, googleApiKey);
        setGoogleSession(null);
        setGoogleStatus('dev-tile');
        setGoogleNotice('开发校对模式 · 官方瓦片受限，已切至免绑卡 Google 校对瓦片。');
      } else if (IS_GOOGLE_DEV_CALIBRATION && isUsingGoogleDevTiles) {
        tileErrorsRef.current = 0;
        setGoogleStatus('fallback');
        setGoogleNotice('Google 校对瓦片暂不可达，已自动回退高德实景。');
        setTileFallbackMode('autonavi');
      } else if (tileFallbackMode === 'autonavi') {
        tileErrorsRef.current = 0;
        setTileFallbackMode('osm');
      } else if (tileFallbackMode === 'osm') {
        setTileFallbackMode('offline');
      }
    }
  };

  // Mobile GPS Live Location with WGS-84 -> GCJ-02 Mars Coordinate Calibration
  const stopGpsWatch = useCallback(() => {
    if (gpsWatchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
    }
    gpsHasFlownRef.current = false;
    setGps({ status: 'idle' });
  }, []);

  const handleToggleGpsLocation = useCallback(() => {
    if (gps.status === 'active' && gps.gcj02) {
      // Re-center on user's calibrated GCJ-02 position on second click
      setCamera({
        lng: gps.gcj02[0],
        lat: gps.gcj02[1],
        zoom: isWithinShuyangArea(gps.gcj02) ? Math.max(camera.zoom, 15.2) : 14.2,
      });
      return;
    }
    if (gps.status === 'locating') {
      stopGpsWatch();
      return;
    }

    if (!('geolocation' in navigator)) {
      setGps({ status: 'error', errorMsg: '当前浏览器不支持 GPS 定位。' });
      return;
    }

    // Request iOS 13+ DeviceOrientation permission on user gesture if supported
    const orientationApi = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    if (orientationApi && typeof orientationApi.requestPermission === 'function') {
      orientationApi.requestPermission().catch(() => {});
    }

    gpsHasFlownRef.current = false;
    setGps({ status: 'locating' });

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const rawLng = pos.coords.longitude;
        const rawLat = pos.coords.latitude;
        // Critical calibration: convert GPS WGS-84 to AMap GCJ-02 so dot aligns precisely on real streets!
        const gcj02 = wgs84ToGcj02(rawLng, rawLat);
        const distMeters = haversineDistanceMeters(gcj02, OLD_TOWN_ANCHOR);
        const speedHeading =
          typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)
            ? pos.coords.heading
            : null;

        setGps((prev) => ({
          status: 'active',
          gcj02,
          accuracy: Math.max(8, Math.round(pos.coords.accuracy || 25)),
          heading: speedHeading ?? prev.heading ?? null,
          distanceToOldTownMeters: distMeters,
        }));

        if (!gpsHasFlownRef.current) {
          gpsHasFlownRef.current = true;
          if (isWithinShuyangArea(gcj02)) {
            setCamera({ lng: gcj02[0], lat: gcj02[1], zoom: 15.2 });
          }
        }
      },
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? '定位权限未开启，请在浏览器或手机设置中允许定位。'
            : err.code === err.TIMEOUT
              ? 'GPS 信号获取超时，请移步室外重试。'
              : '暂无法获取当前 GPS 位置。';
        setGps({ status: 'error', errorMsg: msg });
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 3000,
      },
    );

    gpsWatchIdRef.current = watchId;
  }, [gps.status, gps.gcj02, camera.zoom, stopGpsWatch]);

  // Swipe curtain handlers
  const updateSwipeFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSwipePercent(Math.max(10, Math.min(90, pct)));
  }, []);

  const handleSwipePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    swipeDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSwipeFromClientX(e.clientX);
  };

  const handleSwipePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeDraggingRef.current) return;
    e.stopPropagation();
    updateSwipeFromClientX(e.clientX);
  };

  const handleSwipePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeDraggingRef.current) return;
    e.stopPropagation();
    swipeDraggingRef.current = false;
  };

  // Map pan, pinch-zoom, two-finger twist-rotate, gate calibration drag & tap-to-restore immersive UI
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, label, [data-map-control="true"]')) {
      return;
    }
    setLayersDrawerOpen(false);
    setCompassDrawerOpen(false);
    // 点地图空白处关闭局部信息弹窗，避免卡片长期悬停遮挡沙盘
    clearMapCards();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      wasPinchRef.current = false;
      const isRotateGesture = e.button === 2 || e.altKey;
      const rect = containerRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : size.width / 2;
      const cy = rect ? rect.top + rect.height / 2 : size.height / 2;

      dragRef.current = {
        active: true,
        mode: isRotateGesture ? 'rotate' : 'pan',
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startWorldX: centerWorldX,
        startWorldY: centerWorldY,
        startBearing: bearing,
        startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
        moved: false,
      };
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      wasPinchRef.current = true;
      dragRef.current.active = false;
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      pinchStartRef.current = { dist, angle, zoom: camera.zoom, bearing };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Active gate micro-calibration drag (screen-relative, rotation-aware!)
    if (gateDragRef.current?.active && gateDragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - gateDragRef.current.startX;
      const dy = e.clientY - gateDragRef.current.startY;
      if (Math.hypot(dx, dy) > 2) {
        gateDragRef.current.moved = true;
      }
      const rad = (bearing * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const worldDx = dx * cos - dy * sin;
      const worldDy = dx * sin + dy * cos;
      const nextLng = Number(
        worldXToLng(gateDragRef.current.startWorldX + worldDx, effectiveZoom).toFixed(6),
      );
      const nextLat = Number(
        worldYToLat(gateDragRef.current.startWorldY + worldDy, effectiveZoom).toFixed(6),
      );
      const nextCoord: [number, number] = [nextLng, nextLat];
      gateDragRef.current.latestCoord = nextCoord;
      const siteId = gateDragRef.current.siteId;
      setGateCoordOverrides((prev) => ({ ...prev, [siteId]: nextCoord }));
      return;
    }

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch zoom + twist rotation on mobile
    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / Math.max(10, pinchStartRef.current.dist);
      const nextZoom = clampUserZoom(pinchStartRef.current.zoom + Math.log2(ratio));
      setCamera((prev) => ({ ...prev, zoom: nextZoom }));

      const curAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      const deltaDeg = ((curAngle - pinchStartRef.current.angle) * 180) / Math.PI;
      if (Math.abs(deltaDeg) > 3.5) {
        setBearing(normalizeBearing(pinchStartRef.current.bearing - deltaDeg));
      }
      return;
    }

    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) {
      dragRef.current.moved = true;
    }

    if (dragRef.current.mode === 'rotate') {
      const rect = containerRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : size.width / 2;
      const cy = rect ? rect.top + rect.height / 2 : size.height / 2;
      const curAngle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const deltaDeg = ((curAngle - dragRef.current.startAngle) * 180) / Math.PI;
      setBearing(normalizeBearing(dragRef.current.startBearing - deltaDeg));
      return;
    }

    // Inverse-rotate screen pan vector by +bearing so drag always follows pointer naturally
    const rad = (bearing * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const worldDx = dx * cos - dy * sin;
    const worldDy = dx * sin + dy * cos;

    const nextLng = worldXToLng(dragRef.current.startWorldX - worldDx, effectiveZoom);
    const nextLat = worldYToLat(dragRef.current.startWorldY - worldDy, effectiveZoom);
    const clamped =
      isCountyViewUnbounded
        ? { lng: Math.max(117.5, Math.min(120.2, nextLng)), lat: Math.max(33.2, Math.min(35.2, nextLat)) }
        : clampCenterToCounty(nextLng, nextLat);
    setCamera((prev) => ({
      ...prev,
      lng: clamped.lng,
      lat: clamped.lat,
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gateDragRef.current?.active && gateDragRef.current.pointerId === e.pointerId) {
      const { siteId, latestCoord, moved } = gateDragRef.current;
      gateDragRef.current = null;
      if (moved) {
        emitGateCalibration(siteId, latestCoord);
      }
      return;
    }

    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (dragRef.current.pointerId === e.pointerId) {
      const wasTap = !dragRef.current.moved && !wasPinchRef.current && !swipeDraggingRef.current;
      dragRef.current.active = false;
      setIsDragging(false);
      if (isImmersive && wasTap) {
        onExitImmersive?.();
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-map-control="true"]')) return;
    const delta = e.deltaY < 0 ? 0.45 : -0.45;
    setCamera((prev) => ({
      ...prev,
      zoom: clampUserZoom(prev.zoom + delta),
    }));
  };

  const handleZoomStep = (delta: number) => {
    setCamera((prev) => ({
      ...prev,
      zoom: clampUserZoom(prev.zoom + delta),
    }));
  };

  const handleRotateStep = (deltaDeg: number) => {
    setIsRotationMode(true);
    setBearing((prev) => normalizeBearing(prev + deltaDeg));
  };

  const handleToggleRotationMode = () => {
    setIsRotationMode((prev) => {
      const next = !prev;
      if (!next) {
        setCalibratingGateId(null);
      }
      return next;
    });
  };

  const handleResetView = () => {
    setBearing(0);
    setIsRotationMode(false);
    setCalibratingGateId(null);
    if (layerMode === 'theater') {
      const act = activeStoryline.acts[storyActIndex];
      if (act) {
        const [lng, lat] = getEffectiveActCoord(act);
        setCamera({ lng, lat, zoom: act.zoom });
        return;
      }
    }
    setCamera(LAYER_PRESETS[layerMode]);
  };

  // Smart Multi-Function Compass Hub:
  // - Long press (>=350ms): toggle tool drawer directly regardless of angle
  // - Tap while rotated (|bearing|>=1) & drawer closed: instant snap back to North (0°)
  // - Tap while North-up (or while drawer open): toggle compact icon tool drawer
  const handleCompassHubPointerDown = () => {
    compassLongPressedRef.current = false;
    if (compassLongPressTimerRef.current !== null) {
      window.clearTimeout(compassLongPressTimerRef.current);
    }
    compassLongPressTimerRef.current = window.setTimeout(() => {
      compassLongPressedRef.current = true;
      setCompassDrawerOpen((o) => !o);
    }, 350);
  };

  const clearCompassLongPress = () => {
    if (compassLongPressTimerRef.current !== null) {
      window.clearTimeout(compassLongPressTimerRef.current);
      compassLongPressTimerRef.current = null;
    }
  };

  const handleCompassHubClick = () => {
    clearCompassLongPress();
    if (compassLongPressedRef.current) {
      compassLongPressedRef.current = false;
      return;
    }
    if (Math.abs(bearing) >= 1 && !compassDrawerOpen) {
      setBearing(0);
      return;
    }
    setCompassDrawerOpen((o) => !o);
  };

  // LOD-governed point visibility
  const { visiblePointIds, basePointSet } = useMemo(() => {
    if (layerMode === 'theater' || layerMode === 'prosperity') {
      return { visiblePointIds: [] as string[], basePointSet: new Set<string>() };
    }

    // 古今四至的四个界标在开启「古今四至」边界时绕过 LOD 过滤，任何缩放层级都强制显示。
    const forcedTerritoryIds =
      showTerritoryBounds ? new Set<string>(TERRITORY_SITE_IDS) : new Set<string>();

    if (isMacroScale) {
      const macroIds = new Set<string>();
      if (layerMode === 'evolution') {
        macroIds.add(currentEra.capitalSiteId);
        currentEra.activeSites.forEach((id) => {
          const s = HISTORICAL_SITES[id];
          if (s && (s.category === 'capital' || s.category === 'ancient-capital')) {
            macroIds.add(id);
          }
        });
      } else {
        macroIds.add('site_shucheng');
      }
      if (selectedSiteId && HISTORICAL_SITES[selectedSiteId]) {
        macroIds.add(selectedSiteId);
      }
      forcedTerritoryIds.forEach((id) => macroIds.add(id));
      return { visiblePointIds: Array.from(macroIds), basePointSet: macroIds };
    }

    const baseIds =
      layerMode === 'boatcity'
        ? BOAT_CITY_SITE_IDS
        : layerMode === 'evolution'
          ? currentEra.activeSites
          : TERRITORY_SITE_IDS;

    const baseSet = new Set<string>(baseIds);
    const merged = new Set<string>(baseIds);
    forcedTerritoryIds.forEach((id) => {
      merged.add(id);
      baseSet.add(id);
    });

    // 船城点位与切片统一归属专题轴：仅「船城古迹」模式挂载，不再由 isMicroScale 单独触发。
    if (isMicroScale && layerMode === 'boatcity') {
      BOAT_CITY_SITE_IDS.forEach((id) => {
        merged.add(id);
        baseSet.add(id);
      });
    }

    // 治所沿革模式下，严格按当前朝代截止年份过滤代表人物、人文地标与古建筑，杜绝历史“穿越”
    const eraEndYear = currentEra.endYear ?? 2026;
    const isVisibleInEra = (id: string) => {
      if (layerMode !== 'evolution') return true;
      const appearYear = SITE_APPEAR_YEAR[id];
      return appearYear === undefined || eraEndYear >= appearYear;
    };

    if (overlays.culturalLandmarks) {
      CULTURAL_LANDMARK_IDS.forEach((id) => {
        if (!isVisibleInEra(id)) return;
        if (isMicroScale) {
          if (id === 'cult_wuyinxian' || id === 'cult_liu_li' || id === 'cult_yuanmei') {
            merged.add(id);
          }
        } else {
          merged.add(id);
        }
      });

      // 治所沿革模式下放大至中微观时，老城代表性古建亦按始建朝代渐次浮现（宋紫阳观→明县署文庙四门→清书院奎星楼清真寺）
      if (layerMode === 'evolution' && effectiveZoom >= 11.4) {
        [
          'relic_ziyangguan',
          'relic_xianshu',
          'relic_dachengdian',
          'gate_yingxun',
          'relic_wenfengta',
          'relic_zhaode',
          'relic_kuixinglou',
          'relic_qingzhensi',
        ].forEach((id) => {
          if (isVisibleInEra(id)) merged.add(id);
        });
      }
    }

    return { visiblePointIds: Array.from(merged), basePointSet: baseSet };
  }, [
    layerMode,
    isMacroScale,
    isMicroScale,
    effectiveZoom,
    currentEra.capitalSiteId,
    currentEra.activeSites,
    currentEra.endYear,
    selectedSiteId,
    overlays.culturalLandmarks,
    showTerritoryBounds,
  ]);

  // Priority-sorted 4-direction screen-space label collision layout
  const laidOutMarkers = useMemo(() => {
    interface Candidate {
      site: HistoricalSite;
      x: number;
      y: number;
      priority: number;
      isCapital: boolean;
      isSelected: boolean;
      isHovered: boolean;
      isForced: boolean;
      labelText: string;
    }

    const candidates: Candidate[] = [];
    for (const siteId of visiblePointIds) {
      const site = HISTORICAL_SITES[siteId];
      if (!site) continue;
      const [x, y] = project(getEffectiveSiteCoord(site));
      if (x < -80 || x > size.width + 80 || y < -60 || y > size.height + 60) continue;

      const isCapital =
        (layerMode === 'evolution' && siteId === currentEra.capitalSiteId) ||
        (!isMicroScale && site.category === 'capital');
      const isSelected =
        selectedSiteId === siteId || (isRotationMode && calibratingGateId === siteId);
      const isHovered = hoveredFeature?.kind === 'site' && hoveredFeature.id === siteId;
      const isForced =
        showTerritoryBounds && TERRITORY_SITE_IDS.includes(siteId);

      let priority = 30;
      if (isSelected) priority = 100;
      else if (isHovered) priority = 95;
      else if (isForced) priority = 88;
      else if (isCapital || site.category === 'route-node') priority = 85;
      else if (site.category === 'gate') priority = 82;
      else if (basePointSet.has(siteId)) priority = 62;
      else if (site.category === 'wall-relic' || site.category === 'landmark') priority = 48;
      else priority = 32;

      const labelText =
        layerMode === 'evolution' && siteId === currentEra.capitalSiteId
          ? `${site.shortName} · 治所`
          : site.shortName;

      candidates.push({
        site,
        x,
        y,
        priority,
        isCapital,
        isSelected,
        isHovered,
        isForced,
        labelText,
      });
    }

    candidates.sort((a, b) => b.priority - a.priority);

    const occupied: ScreenRect[] = candidates.map((c) => ({
      x1: c.x - 7,
      y1: c.y - 7,
      x2: c.x + 7,
      y2: c.y + 7,
    }));

    return candidates.map((c) => {
      const w = estimateLabelWidth(c.labelText);
      const h = 19;
      const gap = c.isCapital || c.isSelected ? 11 : 9;

      const preferredSides: LabelSide[] =
        c.site.id === 'gate_xuanyi'
          ? ['left', 'top', 'bottom', 'right']
          : c.site.id === 'gate_yingxun' || c.site.id === 'gate_jukui'
            ? ['bottom', 'right', 'left', 'top']
            : ['right', 'top', 'left', 'bottom'];

      let chosenSide: LabelSide | null = null;
      let chosenRect: ScreenRect | null = null;

      for (const side of preferredSides) {
        let rect: ScreenRect;
        if (side === 'right') {
          rect = { x1: c.x + gap, y1: c.y - h / 2, x2: c.x + gap + w, y2: c.y + h / 2 };
        } else if (side === 'left') {
          rect = { x1: c.x - gap - w, y1: c.y - h / 2, x2: c.x - gap, y2: c.y + h / 2 };
        } else if (side === 'top') {
          rect = { x1: c.x - w / 2, y1: c.y - gap - h, x2: c.x + w / 2, y2: c.y - gap };
        } else {
          rect = { x1: c.x - w / 2, y1: c.y + gap, x2: c.x + w / 2, y2: c.y + gap + h };
        }

        if (rect.y1 < 56 || rect.x1 < 10 || rect.x2 > size.width - 58 || rect.y2 > size.height - 68) {
          continue;
        }

        const collides = occupied.some((occ) => {
          const isOwnPin =
            Math.abs((occ.x1 + occ.x2) / 2 - c.x) < 1 && Math.abs((occ.y1 + occ.y2) / 2 - c.y) < 1;
          if (isOwnPin) return false;
          return rectsOverlap(rect, occ, 3);
        });

        if (!collides) {
          chosenSide = side;
          chosenRect = rect;
          break;
        }
      }

      if (
        !chosenSide &&
        (c.isSelected || c.isHovered || c.isForced || c.isCapital || c.site.category === 'gate')
      ) {
        chosenSide = preferredSides[0];
        chosenRect = { x1: c.x + gap, y1: c.y - h / 2, x2: c.x + gap + w, y2: c.y + h / 2 };
      }

      if (chosenRect) {
        occupied.push(chosenRect);
      }

      return { ...c, labelSide: chosenSide };
    });
  }, [
    visiblePointIds,
    basePointSet,
    project,
    getEffectiveSiteCoord,
    size.width,
    size.height,
    layerMode,
    isMicroScale,
    currentEra.capitalSiteId,
    selectedSiteId,
    isRotationMode,
    calibratingGateId,
    hoveredFeature,
  ]);

  // Scale bar computation
  const scaleBar = useMemo(() => {
    const targetPx = 76;
    const meters = targetPx * metersPerPixel;
    const niceSteps = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
    const chosen = niceSteps.reduce((prev, curr) =>
      Math.abs(curr - meters) < Math.abs(prev - meters) ? curr : prev,
    );
    const widthPx = chosen / metersPerPixel;
    const label = chosen >= 1000 ? `${chosen / 1000} 公里` : `${chosen} 米`;
    return { widthPx: Math.max(36, Math.min(110, widthPx)), label };
  }, [metersPerPixel]);

  // 同源县域外轮廓：优先由当前 30 镇街外边界拓扑合并生成，保证县界与乡域最外缘 0 偏差完全重合
  const unifiedCountyRings = useMemo(() => {
    if (townshipCollection.source === 'builtin' && UNIFIED_COUNTY_OUTER_RINGS.length > 0) {
      return UNIFIED_COUNTY_OUTER_RINGS;
    }
    const extracted = extractUnifiedCountyOuterRings(townshipCollection);
    return extracted.length > 0 ? extracted : [MODERN_COUNTY_POLYGON];
  }, [townshipCollection]);

  // Precomputed vector paths —— 县域/历史边界保留真实拐点折线，与 30 镇街外轮廓严格重合
  const modernCountyPath = useMemo(
    () => unifiedCountyRings.map((ring) => sharpClosedPolygonPath(ring.map(project))).join(' '),
    [unifiedCountyRings, project],
  );
  // 四至短虚线：一条界标一处示意，不是闭合边界，避免与今界交叉、伪造史料精度
  const territoryTickPaths = useMemo(
    () =>
      TERRITORY_BOUNDARY_TICKS.map((tick) => {
        const [x1, y1] = project(tick.from);
        const [x2, y2] = project(tick.to);
        return { ...tick, d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}` };
      }),
    [project],
  );
  // 按历史时期对水系（1128黄河夺淮前 / 夺淮淤淀期 / 1950导沭整沂后）做动态分层
  const { waterPhase: eraWaterPhase, waterYearLimit } = useMemo((): {
    waterPhase: 'ancient' | 'yellow_river_1128' | 'modern_1950';
    waterYearLimit: number;
  } => {
    if (layerMode === 'evolution') {
      const endY = currentEra.endYear ?? 2026;
      // 统一走年代边界表：民国期 endYear=1949 < 1950，正确归入夺淮期而非今水系
      return { waterPhase: phaseFromEraEnd(endY), waterYearLimit: endY };
    }
    if (layerMode === 'theater') {
      if (activeStoryline.id === 'story_shenkuo' || activeStoryline.id === 'story_songjiang') {
        return { waterPhase: 'ancient', waterYearLimit: 1121 };
      }
      if (activeStoryline.id === 'story_yuanmei') {
        return { waterPhase: 'yellow_river_1128', waterYearLimit: 1766 };
      }
      return { waterPhase: 'modern_1950', waterYearLimit: 2026 };
    }
    if (layerMode === 'boatcity' || (layerMode === 'prosperity' && prosperityEraId !== 'modern')) {
      return { waterPhase: 'yellow_river_1128', waterYearLimit: 1948 };
    }
    return { waterPhase: 'modern_1950', waterYearLimit: 2026 };
  }, [layerMode, currentEra, activeStoryline.id, prosperityEraId]);

  // 手动切换优先于朝代推导；compare 三代并列时河道全集显示，湖泊用古湖盛期作底态。
  const effectiveWaterPhase = waterViewMode === 'auto' ? eraWaterPhase : waterViewMode;
  const lakeWaterPhase =
    waterViewMode === 'compare'
      ? ('ancient' as const)
      : effectiveWaterPhase === 'compare'
        ? ('ancient' as const)
        : effectiveWaterPhase;
  // 手动模式按各自年代上限过滤河道（原恒为 2026，导致 startYear 过滤失效）
  const effectiveYearLimit = (() => {
    if (waterViewMode === 'compare') return 2026;
    if (waterViewMode === 'auto') return waterYearLimit;
    return WATER_PHASE_YEAR_LIMIT[waterViewMode];
  })();

  const visibleRivers = useMemo(() => {
    const phase = effectiveWaterPhase;
    const withinYear = (river: (typeof SHUYANG_RIVERS)[number]) =>
      !river.startYear || effectiveYearLimit >= river.startYear;
    if (waterViewMode === 'compare') return SHUYANG_RIVERS;
    if (phase === 'ancient')
      return SHUYANG_RIVERS.filter((r) => r.epoch === 'ancient' && withinYear(r));
    if (phase === 'yellow_river_1128')
      return SHUYANG_RIVERS.filter(
        (r) => (r.epoch === 'ancient' || r.epoch === 'yellow_river_1128') && withinYear(r),
      );
    // 今水系只显示 1950 后人工河与仍在使用的自然河道；古沂水/古沭河/古渠退回历史年代视图
    return SHUYANG_RIVERS.filter(
      (r) => (r.epoch === 'modern_1950' || r.persistsToday) && withinYear(r),
    );
  }, [waterViewMode, effectiveWaterPhase, effectiveYearLimit]);

  const activeWaterPhase = waterViewMode === 'compare' ? ('compare' as const) : effectiveWaterPhase;
  const visibleCrossingMarks = useMemo(
    () => WATER_CROSSING_MARKS.filter((m) => m.views.includes(activeWaterPhase)),
    [activeWaterPhase],
  );
  // 图例随当前视图动态生成，避免一段百字长文在小屏过载
  const waterLegendText = (() => {
    const phase = lakeWaterPhase;
    const lakeLine =
      phase === 'ancient'
        ? '古湖盛期：硕项湖与桑墟湖并峙，青伊湖为桑墟浸灌而成'
        : phase === 'yellow_river_1128'
          ? '夺淮淤淀：古湖渐成水荡，骆马洼地蓄水成湖'
          : '当代水系：导沭整沂后古湖盆多排干淤垦为农田';
    const colorLine =
      waterViewMode === 'compare'
        ? '褐＝1128 前古水系 · 赭黄＝夺淮期 · 蓝＝1950 后；褐蓝相交为跨代叠压，不表示同时通流'
        : phase === 'ancient'
          ? '褐＝1128 年前古水系（古沂水 / 古沭河 / 古渠）'
          : phase === 'yellow_river_1128'
            ? '赭黄＝1128 夺淮后至 1949 的淤淀期水系'
            : '蓝＝1950 导沭整沂后的人工河与在用河道';
    return `${colorLine}。${lakeLine}。涵洞符号表示两河交叉而不汇流。`;
  })();

  const lakePaths = useMemo(
    () =>
      LAKE_POLYGONS.map((lake) => ({
        lake,
        d: smoothClosedPolygonPath(lake.polygon.map(project)),
        labelPos: project(lake.labelAt),
        islands: (lake.islands ?? []).map((island) => ({
          island,
          d: smoothClosedPolygonPath(island.polygon.map(project)),
          labelPos: project(island.labelAt),
        })),
      })),
    [project],
  );

  const renderHydrology = () => {
    const shuheDynamicWidth = Math.max(4.5, Math.min(26, metersToPixels(36)));
    const [chengneiWaterX, chengneiWaterY] = project([118.7768, 34.1319]);
    const [qingShuoBridgeA1x, qingShuoBridgeA1y] = project([119.062, 34.338]);
    const [qingShuoBridgeA2x, qingShuoBridgeA2y] = project([119.077, 34.339]);
    const [qingShuoBridgeB1x, qingShuoBridgeB1y] = project([119.056, 34.284]);
    const [qingShuoBridgeB2x, qingShuoBridgeB2y] = project([119.069, 34.287]);

    const openRiverCard = (
      e: React.MouseEvent,
      riverId: string,
      fallbackCoord: [number, number],
    ) => {
      e.stopPropagation();
      const willOpen = selectedRiverId !== riverId;
      clearMapCards();
      if (willOpen) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setSelectedRiverAnchor([e.clientX - rect.left, e.clientY - rect.top]);
        } else {
          setSelectedRiverAnchor(project(fallbackCoord));
        }
        setSelectedRiverId(riverId);
        onOpenMapCard?.();
      }
    };

    const renderRiverEndCap = (
      kind: 'true-source' | 'branch-tap' | 'confluence' | 'lake-mouth' | 'border-continue' | 'weir-end' | undefined,
      pt: [number, number],
      outDir: [number, number],
      isStart: boolean,
      strokeColor: string,
      strokeW: number,
      active: boolean,
      continueLabel: string | undefined,
      titleText: string,
      onClick: (e: React.MouseEvent) => void,
    ) => {
      const [px, py] = pt;
      const [ox, oy] = outDir;
      const inView = px >= -30 && px <= size.width + 30 && py >= -30 && py <= size.height + 30;
      if (!inView) return null;

      if (kind === 'border-continue') {
        // 跨境续延端：3 段渐隐虚线尾迹 + 流向小箭头 + 简洁去向注记，彻底消除断头感
        const segs = [
          { d0: 3, d1: 11, op: 0.68 },
          { d0: 14, d1: 21, op: 0.42 },
          { d0: 24, d1: 30, op: 0.18 },
        ];
        // 流向向量：起点处水流从外指向内（-outDir），终点处水流从内指向外（+outDir）
        const flowDx = isStart ? -ox : ox;
        const flowDy = isStart ? -oy : oy;
        const perpX = -flowDy;
        const perpY = flowDx;
        const tipDist = 15;
        const tipX = px + ox * tipDist + flowDx * 3.2;
        const tipY = py + oy * tipDist + flowDy * 3.2;
        const baseX = px + ox * tipDist - flowDx * 3.2;
        const baseY = py + oy * tipDist - flowDy * 3.2;
        const arrowPts = `${tipX.toFixed(1)},${tipY.toFixed(1)} ${(baseX + perpX * 3.1).toFixed(1)},${(baseY + perpY * 3.1).toFixed(1)} ${(baseX - perpX * 3.1).toFixed(1)},${(baseY - perpY * 3.1).toFixed(1)}`;
        const labelX = px + ox * 24;
        const labelY = py + oy * 24 + (oy >= 0 ? 10 : -5);
        const anchor = ox > 0.28 ? 'start' : ox < -0.28 ? 'end' : 'middle';

        return (
          <g style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={onClick}>
            <title>{titleText}</title>
            {segs.map((s, idx) => (
              <line
                key={idx}
                x1={px + ox * s.d0}
                y1={py + oy * s.d0}
                x2={px + ox * s.d1}
                y2={py + oy * s.d1}
                stroke={strokeColor}
                strokeWidth={Math.max(1.4, strokeW * (0.85 - idx * 0.18))}
                strokeLinecap="round"
                strokeOpacity={s.op}
              />
            ))}
            <polygon points={arrowPts} fill={strokeColor} fillOpacity={0.82} />
            {continueLabel && !isMicroScale && !isMacroScale && (
              <text
                x={labelX}
                y={labelY}
                textAnchor={anchor}
                fontSize={8.5}
                fontWeight={500}
                fill={strokeColor}
                stroke="#f7f4ee"
                strokeWidth={2.4}
                paintOrder="stroke"
                fontFamily="'Noto Sans SC', sans-serif"
              >
                {continueLabel}
              </text>
            )}
          </g>
        );
      }

      if (kind === 'lake-mouth') {
        // 入湖 / 出湖尾闾：沿切线向湖内探出柔和渐隐水舌，自然没入湖面
        const x1 = px + ox * 5.5;
        const y1 = py + oy * 5.5;
        const x2 = px + ox * 11;
        const y2 = py + oy * 11;
        return (
          <g style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={onClick}>
            <title>{titleText}</title>
            <line
              x1={px}
              y1={py}
              x2={x1}
              y2={y1}
              stroke={strokeColor}
              strokeWidth={Math.max(1.8, strokeW * 1.15)}
              strokeLinecap="round"
              strokeOpacity={0.42}
            />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={strokeColor}
              strokeWidth={Math.max(2.4, strokeW * 1.55)}
              strokeLinecap="round"
              strokeOpacity={0.18}
            />
          </g>
        );
      }

      if (kind === 'weir-end') {
        // 古堰终点（如八庙街第九堰）：垂直于河道的精巧拦水堰标
        const perpX = -oy;
        const perpY = ox;
        return (
          <g style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={onClick}>
            <title>{titleText}</title>
            <line
              x1={px - perpX * 5.5}
              y1={py - perpY * 5.5}
              x2={px + perpX * 5.5}
              y2={py + perpY * 5.5}
              stroke="#fcfaf6"
              strokeWidth={3.6}
              strokeLinecap="round"
            />
            <line
              x1={px - perpX * 5}
              y1={py - perpY * 5}
              x2={px + perpX * 5}
              y2={py + perpY * 5}
              stroke={strokeColor}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <circle cx={px} cy={py} r={active ? 3.5 : 2.3} fill={strokeColor} />
          </g>
        );
      }

      if (kind === 'branch-tap' || kind === 'confluence') {
        // 干流分水口 / 汇入口：紧贴干流的小巧接驳环，无悬空感
        return (
          <g style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={onClick}>
            <title>{titleText}</title>
            <circle
              cx={px}
              cy={py}
              r={active ? 4.8 : 3.2}
              fill="#fcfaf6"
              stroke={strokeColor}
              strokeWidth={1.4}
            />
            <circle cx={px} cy={py} r={active ? 2.2 : 1.5} fill={strokeColor} />
          </g>
        );
      }

      // 默认真源头（true-source）：同心水源标识
      return (
        <g style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={onClick}>
          <title>{titleText}</title>
          <circle
            cx={px}
            cy={py}
            r={active ? 6.2 : 4.6}
            fill="#fcfaf6"
            stroke={strokeColor}
            strokeWidth={1.6}
          />
          <circle cx={px} cy={py} r={active ? 3.1 : 2.2} fill={strokeColor} />
        </g>
      );
    };

    return (
      <>
        {!isMicroScale &&
          lakePaths.map(({ lake, d, labelPos, islands }) => {
            const isAncientPair = lake.lakeEvolution === 'ancient_pair';
            const isLuomaAncient =
              lake.lakeEvolution === 'post_1128' && lakeWaterPhase === 'ancient';

            let fillOpacity = usesRasterTiles ? 0.16 : 0.36;
            let strokeDash: string | undefined;
            let strokeOpacity = 0.68;
            let dynamicSubLabel = lake.subLabel;
            let showRipple = !usesRasterTiles;

            if (isAncientPair) {
              if (lakeWaterPhase === 'ancient') {
                fillOpacity = usesRasterTiles ? 0.22 : 0.42;
                strokeDash = undefined;
                dynamicSubLabel =
                  lake.id === 'lake_qingyi'
                    ? '桑墟湖浸灌而成 · 东接硕项湖'
                    : lake.id === 'lake_sangxu'
                      ? '东连青伊湖、西连茆圩 · 古湖盛期'
                      : '在东，跨沭阳—灌南—海州 · 古大湖盛期';
              } else if (lakeWaterPhase === 'yellow_river_1128') {
                fillOpacity = usesRasterTiles ? 0.11 : 0.22;
                strokeDash = '5 3';
                showRipple = false;
                dynamicSubLabel = '1128黄河夺淮泥沙淤淀·渐成水荡';
              } else {
                fillOpacity = usesRasterTiles ? 0.05 : 0.1;
                strokeDash = '4 3';
                strokeOpacity = 0.46;
                showRipple = false;
                dynamicSubLabel = '古湖盆·建国后排干淤垦为农田';
              }
            } else if (isLuomaAncient) {
              fillOpacity = usesRasterTiles ? 0.05 : 0.11;
              strokeDash = '4 4';
              strokeOpacity = 0.42;
              showRipple = false;
              dynamicSubLabel = '古骆马洼地（明清夺淮后渐蓄成湖）';
            }

            return (
              <g key={lake.id}>
                {/* 拟真浅滩外岸晕染层：还原苏北平原浅湖的港汊浅水过渡带 */}
                {(!isAncientPair || lakeWaterPhase !== 'modern_1950') && !isLuomaAncient && (
                  <path
                    d={d}
                    fill="none"
                    stroke={isAncientPair ? '#9bc2d1' : '#7baec4'}
                    strokeWidth={isAncientPair ? 5.2 : 4.2}
                    strokeLinejoin="round"
                    strokeOpacity={usesRasterTiles ? 0.14 : 0.26}
                  />
                )}
                {/* 湖体水深渐变主面 */}
                <path
                  d={d}
                  fill={isAncientPair || isLuomaAncient ? 'url(#lakeAncientGrad)' : 'url(#lakeDeepGrad)'}
                  fillOpacity={fillOpacity}
                  stroke={isAncientPair || isLuomaAncient ? '#4f7b91' : '#3d6f87'}
                  strokeWidth={isAncientPair || isLuomaAncient ? 1.1 : 1.25}
                  strokeDasharray={strokeDash}
                  strokeOpacity={strokeOpacity}
                />
                {/* 古舆图水波肌理暗纹（盛期及常驻大湖显示） */}
                {showRipple && (
                  <path
                    d={d}
                    fill="url(#lakeRipplePattern)"
                    fillOpacity={isAncientPair ? 0.65 : 0.55}
                    stroke="#eef7fa"
                    strokeWidth={0.75}
                    strokeOpacity={0.35}
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                {/* 硕项湖等古大湖内历史湖心岛（如太平巷岛·今沂涛镇）：盛期与夺淮期显露孤岛轮廓，当代淤垦随湖淡融 */}
                {islands.length > 0 && lakeWaterPhase !== 'modern_1950' &&
                  islands.map(({ island, d: islandD, labelPos: islandLabelPos }) => (
                    <g key={island.id} style={{ pointerEvents: 'none' }}>
                      <path
                        d={islandD}
                        fill={usesRasterTiles ? '#f3ead9' : '#f4eee2'}
                        fillOpacity={lakeWaterPhase === 'ancient' ? 0.92 : 0.72}
                        stroke="#8a7452"
                        strokeWidth={1.15}
                        strokeDasharray={lakeWaterPhase === 'ancient' ? undefined : '3 2'}
                        strokeOpacity={lakeWaterPhase === 'ancient' ? 0.85 : 0.6}
                      />
                      <path
                        d={islandD}
                        fill="none"
                        stroke="#c7b592"
                        strokeWidth={3.2}
                        strokeOpacity={lakeWaterPhase === 'ancient' ? 0.38 : 0.2}
                      />
                      <text
                        x={islandLabelPos[0]}
                        y={islandLabelPos[1] - 1}
                        textAnchor="middle"
                        fontSize={9.2}
                        fontWeight={600}
                        fill="#5c3e1e"
                        stroke="#faf6ee"
                        strokeWidth={2.5}
                        paintOrder="stroke"
                        fontFamily="'Noto Serif SC', serif"
                      >
                        {island.name}
                      </text>
                      {island.subLabel && !isMacroScale && (
                        <text
                          x={islandLabelPos[0]}
                          y={islandLabelPos[1] + 10.5}
                          textAnchor="middle"
                          fontSize={7.8}
                          fill="#6b5539"
                          stroke="#faf6ee"
                          strokeWidth={2.1}
                          paintOrder="stroke"
                        >
                          {island.subLabel}
                        </text>
                      )}
                    </g>
                  ))}
                <text
                  x={labelPos[0]}
                  y={labelPos[1]}
                  textAnchor="middle"
                  fontSize={lake.id === 'lake_luoma' ? 11.5 : 10}
                  fontWeight={600}
                  fill={isAncientPair || isLuomaAncient ? '#37596b' : '#1f495e'}
                  stroke="#f7f4ee"
                  strokeWidth={2.8}
                  paintOrder="stroke"
                  fontFamily="'Noto Serif SC', serif"
                >
                  {lake.name}
                </text>
                {dynamicSubLabel && !isMacroScale && (lake.id === 'lake_luoma' || isAncientPair) && (
                  <text
                    x={labelPos[0]}
                    y={labelPos[1] + 13}
                    textAnchor="middle"
                    fontSize={8.8}
                    fill="#355e75"
                    stroke="#f7f4ee"
                    strokeWidth={2.4}
                    paintOrder="stroke"
                  >
                    {dynamicSubLabel}
                  </text>
                )}
              </g>
            );
          })}

        {/* 古湖盛期青伊湖—硕项湖窄湖峡水桥过渡（体现两湖相接一体，夺淮后自动淡隐） */}
        {!isMicroScale && lakeWaterPhase === 'ancient' && (
          <g style={{ pointerEvents: 'none' }}>
            <line
              x1={qingShuoBridgeA1x}
              y1={qingShuoBridgeA1y}
              x2={qingShuoBridgeA2x}
              y2={qingShuoBridgeA2y}
              stroke="#7aa8bd"
              strokeWidth={7.5}
              strokeLinecap="round"
              strokeOpacity={usesRasterTiles ? 0.18 : 0.34}
            />
            <line
              x1={qingShuoBridgeB1x}
              y1={qingShuoBridgeB1y}
              x2={qingShuoBridgeB2x}
              y2={qingShuoBridgeB2y}
              stroke="#7aa8bd"
              strokeWidth={6}
              strokeLinecap="round"
              strokeOpacity={usesRasterTiles ? 0.16 : 0.3}
            />
          </g>
        )}

        {/* 桑墟湖故址已并入 LAKE_POLYGONS（lake_sangxu），与青伊湖同用不规则多边形边界与同一套年代视图样式 */}

        {visibleRivers.map((river, riverIdx) => {
          const projectedPts = river.path.map(project);
          const riverPathD = smoothOpenPolylinePath(projectedPts);
          const [lx, ly] = project(river.labelAt);
          const isMainRiver =
            river.id === 'river_yihe' ||
            river.id === 'river_shuhe' ||
            river.id === 'river_xinyihe';
          const isCanal1950 = river.kind === 'canal-1950';
          const isSelectedRiver = selectedRiverId === river.id;
          const strokeColor =
            waterViewMode !== 'auto'
              ? WATER_EPOCH_COLORS[river.epoch || 'ancient']
              : isCanal1950
                ? '#2f6c8c'
                : isMainRiver
                  ? '#3e7791'
                  : '#5b8ea6';
          const strokeW =
            isMicroScale && river.id === 'river_shuhe'
              ? shuheDynamicWidth
              : river.width * 0.9;

          const startPt = projectedPts[0];
          const endPt = projectedPts[projectedPts.length - 1];
          const unitDir = (from: [number, number], to: [number, number]): [number, number] => {
            const dx = to[0] - from[0];
            const dy = to[1] - from[1];
            const m = Math.hypot(dx, dy) || 1;
            return [dx / m, dy / m];
          };
          const startOutDir = unitDir(projectedPts[1] ?? startPt, startPt);
          const endOutDir = unitDir(projectedPts[projectedPts.length - 2] ?? endPt, endPt);

          return (
            <g key={river.id}>
              {/* 柔和河岸浅晕（选中时转为暖朱砂高亮外描边） */}
              <path
                d={riverPathD}
                fill="none"
                stroke={isSelectedRiver ? '#8c2d19' : '#f7f4ee'}
                strokeWidth={isSelectedRiver ? strokeW + 5.2 : strokeW + 2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={isSelectedRiver ? 0.34 : usesRasterTiles ? 0.48 : 0.62}
              />
              {/* 河道主体平滑贝塞尔曲线 */}
              <path
                d={riverPathD}
                fill="none"
                stroke={strokeColor}
                strokeWidth={strokeW}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={river.dashed ? '6 4' : undefined}
                strokeOpacity={isSelectedRiver ? 0.96 : isMainRiver || isCanal1950 ? 0.84 : 0.72}
              />
              {/* 中心水光筋线 */}
              <path
                d={riverPathD}
                fill="none"
                stroke="#eef7fa"
                strokeWidth={Math.max(0.85, strokeW * 0.24)}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={0.56}
              />
              {/* 水向光带：沿平滑 path 顺序（源→尾闾）循环推进的短亮段，示意水流方向；
                  无恒定流向的季节性浸灌水道（flowDirectional=false）不显示光带，避免误导。 */}
              {waterFlowOn && river.flowDirectional !== false && (
                <path
                  d={riverPathD}
                  fill="none"
                  stroke={WATER_FLOW_COLORS[river.epoch || (isCanal1950 ? 'modern_1950' : 'ancient')]}
                  strokeWidth={Math.max(2.1, strokeW * 0.58)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={isMainRiver || isCanal1950 ? 0.92 : 0.78}
                  className={`water-flow ${
                    riverIdx % 3 === 0 ? 'water-flow-fast' : riverIdx % 3 === 2 ? 'water-flow-slow' : ''
                  }`}
                  style={{ animationDelay: `${-(riverIdx * 1.3)}s` }}
                />
              )}
              {/* 全河道透明宽热区：点河道任意位置均可弹出源流考据卡并高亮整条河 */}
              <path
                d={riverPathD}
                fill="none"
                stroke="transparent"
                strokeWidth={Math.max(12, strokeW + 8)}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                onClick={(e) => openRiverCard(e, river.id, river.labelAt)}
              >
                <title>{`${river.name}（点击查看源头→尾闾与历代流向考据）`}</title>
              </path>

              {/* 起点与终点语义化收口：区分真源、干流接驳、入湖渐隐、古堰与跨境续延 */}
              {renderRiverEndCap(
                river.startCap ?? 'true-source',
                startPt,
                startOutDir,
                true,
                strokeColor,
                strokeW,
                isSelectedRiver,
                river.startContinueLabel,
                `${river.name} · 源头：${river.source.name}`,
                (e) => openRiverCard(e, river.id, river.source.coord),
              )}
              {river.endCap &&
                renderRiverEndCap(
                  river.endCap,
                  endPt,
                  endOutDir,
                  false,
                  strokeColor,
                  strokeW,
                  isSelectedRiver,
                  river.endContinueLabel,
                  `${river.name} · 尾闾：${river.mouth.name}`,
                  (e) => openRiverCard(e, river.id, river.mouth.coord),
                )}

              {!isMicroScale && (
                <text
                  x={lx}
                  y={ly}
                  fontSize={isMainRiver || isCanal1950 ? 10.5 : 9.4}
                  fill={isSelectedRiver ? '#8c2d19' : isMainRiver || isCanal1950 ? '#1e4a61' : '#345c70'}
                  fontWeight={isSelectedRiver || isMainRiver || isCanal1950 ? 600 : 500}
                  stroke="#f7f4ee"
                  strokeWidth={2.8}
                  paintOrder="stroke"
                  fontFamily="'Noto Sans SC', sans-serif"
                  style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                  onClick={(e) => openRiverCard(e, river.id, river.labelAt)}
                >
                  {waterViewMode === 'compare'
                    ? `〔${WATER_EPOCH_TAGS[river.epoch || 'ancient']}〕${river.name}`
                    : river.name}
                </text>
              )}
              {isMicroScale && river.id === 'river_shuhe' && effectiveZoom >= 13.8 && (
                <text
                  x={chengneiWaterX}
                  y={chengneiWaterY + 14}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={600}
                  fill="#1e4a61"
                  stroke="#f7f4ee"
                  strokeWidth={2.8}
                  paintOrder="stroke"
                  fontFamily="'Noto Serif SC', serif"
                >
                  前沭河（今老沭河）
                </text>
              )}
            </g>
          );
        })}

        {/* 水系交叉注记：汇流 / 涵洞立交 / 跨代叠压，避免把相交误读成连通 */}
        {visibleCrossingMarks.map((mark) => {
          const [mx, my] = project(mark.at);
          const isOverlap = mark.kind === 'epoch-overlap';
          const stroke = isOverlap
            ? '#8c5a35'
            : mark.kind === 'underpass'
              ? '#7a4b2c'
              : '#2f6c8c';
          const radius = isMicroScale ? 3.2 : 4.6;
          return (
            <g
              key={mark.id}
              style={{ pointerEvents: 'auto', cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation();
                const willOpen = selectedCrossingId !== mark.id;
                clearMapCards();
                if (willOpen) {
                  setSelectedCrossingId(mark.id);
                  onOpenMapCard?.();
                }
              }}
            >
              <title>{`${mark.label}：${mark.note}`}</title>
              {isOverlap ? (
                <>
                  <circle
                    cx={mx}
                    cy={my}
                    r={radius + 1.4}
                    fill="#f7f4ee"
                    stroke={stroke}
                    strokeWidth={1.05}
                    strokeDasharray="2 1.5"
                    strokeOpacity={0.9}
                  />
                  <path
                    d={`M${mx - 2.1},${my - 2.1} L${mx + 2.1},${my + 2.1} M${mx + 2.1},${my - 2.1} L${mx - 2.1},${my + 2.1}`}
                    stroke={stroke}
                    strokeWidth={1.2}
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <circle
                    cx={mx}
                    cy={my}
                    r={radius + 1}
                    fill="#fffdf8"
                    stroke={stroke}
                    strokeWidth={1.6}
                  />
                  <circle cx={mx} cy={my} r={1.8} fill={stroke} />
                  {!isMicroScale && (
                    <text
                      x={mx + radius + 4}
                      y={my - radius - 1}
                      fontSize={8.6}
                      fill={stroke}
                      stroke="#f7f4ee"
                      strokeWidth={2.2}
                      paintOrder="stroke"
                      fontFamily="'Noto Sans SC', sans-serif"
                    >
                      {mark.label}
                    </text>
                  )}
                </>
              )}
            </g>
          );
        })}
      </>
    );
  };

  const subdistrictShapes = useMemo(
    () =>
      MODERN_SUBDISTRICT_POLYGONS.map((sub) => ({
        sub,
        d: sharpClosedPolygonPath(sub.polygon.map(project)),
        labelPos: project(sub.labelAt),
      })),
    [project],
  );
  const townshipGeoShapes = useMemo(
    () =>
      townshipCollection.features.map((feat) => ({
        feature: feat,
        d: geoJsonGeometryToSvgPath(feat.geometry, project),
        labelPos: project(feat.properties.center),
      })),
    [townshipCollection, project],
  );

  // 双轨足迹集合：到访(GPS)实心绿优先级高于考据(沙盘点选)浅绿
  const visitedSet = useMemo(() => new Set(visitedIds), [visitedIds]);
  const exploredSet = useMemo(
    () => new Set(exploredIds.filter((id) => !visitedIds.includes(id))),
    [exploredIds, visitedIds],
  );

  // 镇街标注避让：复用史迹点的四方向避让思路，主城密集街道不再叠字。
  // 优先级：选中 > 悬停 > 街道（中心密集，最需要避让）> 普通镇。
  const townshipLabelLayout = useMemo(() => {
    type Cand = {
      id: string;
      x: number;
      y: number;
      text: string;
      w: number;
      priority: number;
      isStreet: boolean;
    };
    const cands: Cand[] = townshipGeoShapes
      .filter(({ labelPos }) => labelPos[0] > -60 && labelPos[0] < size.width + 60 && labelPos[1] > -40 && labelPos[1] < size.height + 40)
      .map(({ feature, labelPos }) => {
        const p = feature.properties;
        const isStreet = p.kind === 'street';
        const text = isStreet && effectiveZoom >= 11.6 ? p.name : p.name.replace(/(镇|乡)$/, '');
        const isSelected = selectedTownshipId === p.id;
        const isHovered = hoveredFeature?.kind === 'township' && hoveredFeature.id === p.id;
        return {
          id: p.id,
          x: labelPos[0],
          y: labelPos[1],
          text,
          w: estimateLabelWidth(text),
          priority: isSelected ? 100 : isHovered ? 90 : isStreet ? 60 : 40,
          isStreet,
        };
      })
      .sort((a, b) => b.priority - a.priority);

    const occupied: ScreenRect[] = [];
    const result = new Map<string, { dx: number; dy: number; visible: boolean }>();
    const sides: LabelSide[] = ['bottom', 'right', 'top', 'left'];
    for (const c of cands) {
      const h = 13;
      const gap = 7;
      let placed = false;
      // 街道在中观层级允许更小间距，减少隐藏
      const pad = c.isStreet ? 1 : 3;
      for (const side of sides) {
        let dx = 0;
        let dy = 0;
        let rect: ScreenRect;
        if (side === 'right') {
          dx = c.w / 2 + gap;
          rect = { x1: c.x + gap, y1: c.y - h / 2, x2: c.x + gap + c.w, y2: c.y + h / 2 };
        } else if (side === 'left') {
          dx = -(c.w / 2 + gap);
          rect = { x1: c.x - gap - c.w, y1: c.y - h / 2, x2: c.x - gap, y2: c.y + h / 2 };
        } else if (side === 'top') {
          dy = -(gap + h / 2);
          rect = { x1: c.x - c.w / 2, y1: c.y - gap - h, x2: c.x + c.w / 2, y2: c.y - gap };
        } else {
          dy = gap + h / 2;
          rect = { x1: c.x - c.w / 2, y1: c.y + gap, x2: c.x + c.w / 2, y2: c.y + gap + h };
        }
        if (rect.x1 < 6 || rect.x2 > size.width - 6 || rect.y1 < 50 || rect.y2 > size.height - 60) continue;
        const collides = occupied.some((occ) => rectsOverlap(rect, occ, pad));
        if (!collides) {
          occupied.push(rect);
          result.set(c.id, { dx, dy, visible: true });
          placed = true;
          break;
        }
      }
      // 选中/悬停项即使冲突也强制显示（贴原位）
      if (!placed && c.priority >= 90) result.set(c.id, { dx: 0, dy: 0, visible: true });
      else if (!placed) result.set(c.id, { dx: 0, dy: 0, visible: false });
    }
    return result;
  }, [
    townshipGeoShapes,
    size.width,
    size.height,
    effectiveZoom,
    selectedTownshipId,
    hoveredFeature,
  ]);

  // Single subtle range circle ONLY when actively inspecting an approximate ancient capital/landmark
  const selectedRangeSite = useMemo(() => {
    if (!selectedSiteId || layerMode === 'theater') return null;
    const site = HISTORICAL_SITES[selectedSiteId];
    if (
      !site ||
      site.precision !== 'approximate' ||
      site.radius <= 0 ||
      (site.category !== 'ancient-capital' && site.category !== 'landmark')
    ) {
      return null;
    }
    return site;
  }, [selectedSiteId, layerMode]);

  const activeReferenceCount =
    (adminAreaMode !== 'none' ? 1 : 0) +
    (overlays.hydrologyAndRoads ? 1 : 0) +
    (overlays.culturalLandmarks ? 1 : 0) +
    (overlays.historicRoutes ? 1 : 0) +
    (overlays.knowledgeLinks ? 1 : 0);

  // 时间幕之间不再画静态直线：不同年代的点位本就不是一条真实道路，
  // 连线只在自动播映时用流光带表达「镜头转场」，停播即消失，只留幕次图钉。
  const currentStoryAct = activeStoryline.acts[storyActIndex] || activeStoryline.acts[0];

  const normalizedCompassDeg = Math.round(((bearing % 360) + 360) % 360);

  // Shared content for Bottom-Left Google Maps Layers Drawer (Consumer-facing, zero import/export)
  const renderLayersPanelContent = () => (
    <div className="space-y-3.5 text-xs">
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#ede7dc]">
        <div>
          <div className="font-semibold text-[#1f1b16]">舆图底图与分层图例</div>
          <div className="text-[11px] text-[#7c7163] mt-0.5 font-data">
            {LOD_META[lodTier].detail}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setLayersDrawerOpen(false)}
          className="min-h-[40px] min-w-[40px] -mr-1 -mt-1 flex items-center justify-center rounded-md text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
          aria-label="关闭图层面板"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Section 1: Mutually Exclusive Base Map (Swipe Default First) */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-[#7c7163]">1. 底图模式（默认古今卷帘）</div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'swipe', label: '古今卷帘', desc: '默认对比' },
              { id: 'vector', label: '矢量古图', desc: '宣纸线绘' },
              {
                id: 'realmap',
                label:
                  IS_GOOGLE_DEV_CALIBRATION && realMapProvider === 'google'
                    ? 'Google 校对'
                    : '高德地图',
                desc:
                  IS_GOOGLE_DEV_CALIBRATION && realMapProvider === 'google'
                    ? `DEV · ${GOOGLE_MAP_TYPE_META[googleMapType].shortLabel}`
                    : '现代路网',
              },
            ] as const
          ).map((b) => {
            const active = baseMap === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onChangeBaseMap(b.id)}
                className={`p-2 rounded-lg border text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[#8c2d19] bg-[#f7efe6] text-[#8c2d19]'
                    : 'border-[#dfd7c8] bg-white text-[#574e44] hover:bg-[#f5f0e5]'
                }`}
              >
                <div className="h-8 w-full rounded mb-1.5 overflow-hidden border border-[#dfd7c8]/80 relative">
                  {b.id === 'swipe' && (
                    <div className="w-full h-full flex">
                      <div className="w-1/2 h-full bg-[#efe4ce]" />
                      <div className="w-[1.5px] h-full bg-[#8c2d19]" />
                      <div className="flex-1 h-full bg-[#dce8ef]" />
                    </div>
                  )}
                  {b.id === 'vector' && (
                    <div
                      className="w-full h-full"
                      style={{
                        background:
                          'linear-gradient(135deg, #faf6ec 0%, #e8dcc4 100%), repeating-linear-gradient(0deg, transparent, transparent 7px, rgba(139,115,85,0.2) 8px)',
                      }}
                    >
                      <div className="absolute inset-x-1 top-3 h-0.5 bg-[#4b7b94]/60 rounded" />
                      <div className="absolute left-3 top-2 w-2 h-2 rotate-45 bg-[#8c2d19]" />
                    </div>
                  )}
                  {b.id === 'realmap' && (
                    <div className="w-full h-full bg-[#e6eef2] relative">
                      <div className="absolute inset-x-0 top-3 h-1 bg-[#f5d59c]" />
                      <div className="absolute inset-y-0 left-4 w-1 bg-[#ffffff]" />
                      <div className="absolute inset-x-1 bottom-1.5 h-0.5 bg-[#5a93b0]" />
                    </div>
                  )}
                </div>
                <div className="font-medium text-[11px] leading-tight">{b.label}</div>
                <div className="text-[10px] text-[#7c7163] leading-tight mt-0.5">{b.desc}</div>
              </button>
            );
          })}
        </div>

        {/* 仅开发态（npm run dev）可见：Google 地图地理校对底图；生产构建（npm run build）自动隐藏，线上用户始终使用高德地图 */}
        {IS_GOOGLE_DEV_CALIBRATION && (
          <div className="pt-1.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#7c7163] font-medium">开发校对底图（仅 DEV）</span>
              <span className="text-[10px] text-[#8c8070]">
                {realMapProvider === 'google'
                  ? isUsingGoogleOfficialTiles
                    ? `官方 API · ${GOOGLE_MAP_TYPE_META[googleMapType].label}`
                    : isUsingGoogleDevTiles
                      ? `免绑卡校对 · ${GOOGLE_MAP_TYPE_META[googleMapType].label}`
                      : googleStatus === 'loading'
                        ? '正在连接 Google…'
                        : '已回退高德地图'
                  : '高德（生产默认）'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setRealMapProvider('amap');
                  setGoogleNotice(null);
                }}
                className={`min-h-[34px] px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                  realMapProvider === 'amap'
                    ? 'border-[#8c2d19] bg-[#f7efe6] text-[#8c2d19]'
                    : 'border-[#dfd7c8] bg-white text-[#574e44] hover:bg-[#f5f0e5]'
                }`}
              >
                高德地图（线上）
              </button>
              <button
                type="button"
                onClick={() => {
                  setRealMapProvider('google');
                  if (baseMap === 'vector') {
                    onChangeBaseMap('swipe');
                  }
                }}
                className={`min-h-[34px] px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  realMapProvider === 'google'
                    ? 'border-[#8c2d19] bg-[#f7efe6] text-[#8c2d19]'
                    : 'border-[#dfd7c8] bg-white text-[#574e44] hover:bg-[#f5f0e5]'
                }`}
              >
                <span>Google 校对</span>
                <span className="px-1 py-0.5 rounded bg-[#ede7dc] text-[9px] text-[#7c7163]">
                  DEV
                </span>
              </button>
            </div>

            {realMapProvider === 'google' && (
              <div className="space-y-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  {(['roadmap', 'satellite', 'terrain'] as const).map((gType) => {
                    const active = googleMapType === gType;
                    return (
                      <button
                        key={gType}
                        type="button"
                        onClick={() => {
                          setGoogleMapType(gType);
                          if (baseMap === 'vector') {
                            onChangeBaseMap('swipe');
                          }
                        }}
                        className={`min-h-[30px] px-2 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1f4e70] bg-[#e9f1f7] text-[#1f4e70]'
                            : 'border-[#dfd7c8] bg-white text-[#574e44] hover:bg-[#f5f0e5]'
                        }`}
                      >
                        {GOOGLE_MAP_TYPE_META[gType].label}
                      </button>
                    );
                  })}
                </div>
                <div className="text-[10px] leading-relaxed text-[#7c7163]">
                  {googleMapType === 'satellite'
                    ? 'Google 卫星影像已自动启用 GCJ-02 → WGS-84 视口纠偏，对齐明清城门与水系（生产构建自动隐藏此入口）。'
                    : `${GOOGLE_MAP_TYPE_META[googleMapType].desc}（仅本地开发校对可见，生产上线用户仍使用高德地图）。`}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 水系年代视图：默认跟随朝代，也可手动只看某一代或三代并列（水向动画默认常开） */}
        <div className="pt-1.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#7c7163]">水系年代视图</span>
            {waterViewMode !== 'auto' && (
              <button
                type="button"
                onClick={() => setWaterViewMode('auto')}
                className="text-[#8c2d19] hover:underline cursor-pointer"
              >
                恢复跟随朝代
              </button>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                { id: 'auto', label: '跟随朝代' },
                { id: 'ancient', label: '古水系' },
                { id: 'yellow_river_1128', label: '夺淮期' },
                { id: 'modern_1950', label: '今水系' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setWaterViewMode(m.id)}
                className={`min-h-[34px] px-1 rounded-md border text-[10.5px] transition-colors cursor-pointer ${
                  waterViewMode === m.id
                    ? 'bg-[#1f1b16] border-[#1f1b16] text-[#fcfaf6]'
                    : 'bg-[#f7f4ee] border-[#cfc4b0] text-[#574e44] hover:bg-[#ede7dc]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              setWaterViewMode(waterViewMode === 'compare' ? 'auto' : 'compare')
            }
            className={`w-full min-h-[34px] rounded-md border text-[11px] transition-colors cursor-pointer ${
              waterViewMode === 'compare'
                ? 'bg-[#8c2d19] border-[#732312] text-[#fcfaf6]'
                : 'bg-[#f7f4ee] border-[#cfc4b0] text-[#574e44] hover:bg-[#ede7dc]'
            }`}
          >
            三代并列对照
          </button>
          <button
            type="button"
            onClick={() => setWaterLegendOpen((v) => !v)}
            aria-expanded={waterLegendOpen}
            className="w-full inline-flex items-center justify-between gap-1 text-[10.5px] text-[#8c2d19] cursor-pointer"
          >
            <span>当前视图图例与考据说明</span>
            <span>{waterLegendOpen ? '收起 ▴' : '展开 ▾'}</span>
          </button>
          {waterLegendOpen && (
            <div className="space-y-2 pt-1">
              <p className="text-[10px] leading-relaxed text-[#8c8070]">{waterLegendText}</p>
              <div className="pt-1.5 border-t border-[#ede7dc]">
                <div className="text-[10px] font-medium text-[#6f6356] mb-1.5">
                  舆图地标图形图例
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                  {MAP_GLYPH_LEGEND_ITEMS.map((item) => (
                    <div
                      key={item.kind}
                      className="flex items-center gap-1.5 text-[10px] text-[#574e44]"
                    >
                      <MapMarkerGlyph kind={item.kind} size={16} legend />
                      <span className="truncate">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 古水系底图范围：默认仅矢量古图，勾选后高德实景也叠加 */}
        <button
          type="button"
          onClick={() => onChangeShowHydrologyOnRealMap(!showHydrologyOnRealMap)}
          className={`w-full mt-1.5 p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
            showHydrologyOnRealMap ? 'bg-[#f7efe6] hover:bg-[#f3e8da]' : 'hover:bg-[#f3ede2]'
          }`}
        >
          <span
            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
              showHydrologyOnRealMap
                ? 'bg-[#8c2d19] border-[#8c2d19] text-[#fcfaf6]'
                : 'bg-white border-[#bfb29b]'
            }`}
          >
            {showHydrologyOnRealMap && <Check className="w-3 h-3" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-[#1f1b16]">
              {IS_GOOGLE_DEV_CALIBRATION && realMapProvider === 'google'
                ? '古水系叠加 Google 校对底图'
                : '古水系叠加高德地图'}
            </span>
            <span className="block text-[10.5px] text-[#7c7163] mt-0.5">
              默认仅在矢量古图显示 · 勾选后古今两图均显沂沭古水系
            </span>
          </span>
        </button>
      </div>

      {/* Section 2: 精简行政边界与独立「古今四至」界标开关 */}
      <div className="pt-2.5 border-t border-[#ede7dc] space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#7c7163]">2. 行政边界</span>
          <span className="text-[#8c8070]">按需显隐区划</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'townships', label: `${townshipCollection.features.length}镇街` },
              { id: 'none', label: '无界' },
            ] as const
          ).map((item) => {
            const active =
              item.id === 'townships' ? adminAreaMode === 'townships' : adminAreaMode === 'none';
            const locked =
              item.id === 'none' &&
              !overlays.hydrologyAndRoads &&
              !overlays.culturalLandmarks &&
              !showFourBounds;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                disabled={locked}
                onClick={() => onChangeAdminAreaMode(item.id)}
                className={`min-h-[44px] px-2 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#732312]'
                    : 'bg-white text-[#574e44] border-[#dfd7c8] hover:bg-[#f3ede2]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={showTerritoryBounds}
          onClick={() =>
            onToggleFourBounds
              ? onToggleFourBounds()
              : onChangeAdminAreaMode(adminAreaMode === 'boundaries' ? 'townships' : 'boundaries')
          }
          className={`w-full min-h-[44px] px-2.5 py-1.5 rounded-md border text-[11px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
            showTerritoryBounds
              ? 'bg-[#f7efe6] text-[#8c2d19] border-[#b85d3b]/60'
              : 'bg-white text-[#574e44] border-[#dfd7c8] hover:bg-[#f3ede2]'
          }`}
        >
          <span>叠加古今四至界标</span>
          <span
            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
              showTerritoryBounds
                ? 'bg-[#8c2d19] border-[#8c2d19] text-[#fcfaf6]'
                : 'bg-white border-[#bfb29b]'
            }`}
          >
            {showTerritoryBounds && <Check className="w-3 h-3" />}
          </span>
        </button>
      </div>

      {/* Section 3: Independent Semantic Overlays（默认收起） */}
      <details className="pt-2.5 border-t border-[#ede7dc] group">
        <summary className="flex items-center justify-between text-[11px] cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
          <span className="font-medium text-[#7c7163]">3. 专题要素叠层 ▾</span>
          <span className="text-[#8c8070]">至少保留 1 项参考</span>
        </summary>
        <div className="mt-2 space-y-1.5">

        {(
          [
            {
              key: 'hydrologyAndRoads',
              label: '沂沭古水系',
              sub: '三古湖 · 古沂水 · 古沭河 · 百渠九堰 · 柴米河',
              swatch: 'bg-[#3a7491]',
            },
            {
              key: 'culturalLandmarks',
              label: '人物古迹与人文点标',
              sub: '沿革模式随朝代显现 · 虞姬 · 沈括 · 袁枚 · 胡家花园等',
              swatch: 'bg-[#2d5e43]',
            },
            {
              key: 'historicRoutes',
              label: '陆路古驿道与商道',
              sub: '官驿 · 商贸 · 近郊 · 军事（流向默认开启）',
              swatch: 'bg-[#a6642c]',
            },
            {
              key: 'knowledgeLinks',
              label: '知识库地理锚点',
              sub: '古湖群 · 治水网 · 船城主轴 · 官驿（仅跳转，不重绘几何）',
              swatch: 'bg-[#6f5b9a]',
            },
          ] as const
        ).map((opt) => {
          const checked = overlays[opt.key];
          const locked = checked && activeReferenceCount <= 1;
          return (
            <button
              key={opt.key}
              type="button"
              aria-disabled={locked}
              onClick={() => onToggleOverlay(opt.key)}
              className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors ${
                locked ? 'bg-[#f4efe4]/80 cursor-not-allowed' : 'hover:bg-[#f3ede2] cursor-pointer'
              }`}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                  checked
                    ? locked
                      ? 'bg-[#8c2d19]/65 border-[#8c2d19]/65 text-[#fcfaf6]'
                      : 'bg-[#8c2d19] border-[#8c2d19] text-[#fcfaf6]'
                    : 'bg-white border-[#bfb29b]'
                }`}
              >
                {checked && <Check className="w-3 h-3" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-1 text-xs font-medium text-[#1f1b16]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${opt.swatch}`} />
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {locked && <span className="text-[10px] text-[#8c2d19] shrink-0">保底</span>}
                </span>
                <span className="block text-[10.5px] text-[#7c7163] mt-0.5">{opt.sub}</span>
              </span>
            </button>
          );
        })}
        </div>
      </details>

      {/* 船城切片开关只在档案栏保留一份；此处仅保留手机端比例尺，沙盘四角尽量留白 */}
      {isMicroScale && layerMode === 'boatcity' && (
        <div className="pt-2.5 border-t border-[#ede7dc] flex items-center gap-2 text-[10.5px] font-data text-[#7c7163]">
          <span>比例尺 · {scaleBar.label}</span>
          <span
            className="inline-block h-1.5 border-x border-b border-[#7c7163]"
            style={{ width: `${scaleBar.widthPx}px` }}
          />
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      onWheel={handleWheel}
      className={`relative w-full h-full overflow-hidden select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ backgroundColor: '#ede6d8' }}
      aria-label="沭阳历史沿革交互式时空舆图"
    >
      {/* 沉浸氛围：focus / immersive 档加轻微暗角，让宣纸底图与流光动画更聚焦 */}
      {(isFocus || isImmersive) && (
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{ boxShadow: 'inset 0 0 120px rgba(31,27,22,0.26)' }}
        />
      )}
      {/* LAYER 1: Real Map Web Mercator Tile Underlay (AMap GCJ-02 / Google Map Tiles, Rotation-Aware + Vertical Swipe Clip) */}
      {usesRasterTiles && (isUsingGoogleTiles || tileFallbackMode !== 'offline') && (
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{
            filter:
              isUsingGoogleTiles && googleMapType === 'satellite'
                ? 'none'
                : baseMap === 'swipe'
                  ? 'sepia(0.04) saturate(0.95)'
                  : 'sepia(0.08) saturate(0.9) contrast(0.97)',
            clipPath: baseMap === 'swipe' ? `inset(0 0 0 ${swipePercent}%)` : undefined,
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              transform: Math.abs(bearing) > 0.01 ? `rotate(${-bearing}deg)` : undefined,
              transformOrigin: '50% 50%',
            }}
          >
            {visibleTiles.map((tile) => (
              <img
                key={tile.key}
                src={tile.url}
                alt=""
                draggable={false}
                referrerPolicy={
                  isUsingGoogleOfficialTiles ? 'strict-origin-when-cross-origin' : 'no-referrer'
                }
                onError={handleTileError}
                style={{
                  position: 'absolute',
                  left: `${tile.left}px`,
                  top: `${tile.top}px`,
                  width: `${tile.size}px`,
                  height: `${tile.size}px`,
                  maxWidth: 'none',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* LAYER 1.5: 沂沭古水系实景叠层 —— 默认关闭，勾选后与矢量古图同时显示。
          swipe 模式仅覆盖右侧实景瓦片区，realmap 模式覆盖全屏；与矢量侧 renderHydrology 互斥不重复。 */}
      {showHydrologyOnRealMap &&
        overlays.hydrologyAndRoads &&
        usesRasterTiles &&
        (isUsingGoogleTiles || tileFallbackMode !== 'offline') && (
          <svg
            width={size.width}
            height={size.height}
            viewBox={`0 0 ${size.width} ${size.height}`}
            className="absolute inset-0 w-full h-full block pointer-events-none"
            style={{
              clipPath: baseMap === 'swipe' ? `inset(0 0 0 ${swipePercent}%)` : undefined,
            }}
          >
            <g opacity={0.7} style={{ pointerEvents: 'none' }}>
              {renderHydrology()}
            </g>
          </svg>
        )}

      {/* LAYER 2: 宣纸淡雅古舆图底衬（已移除计里画方方格，保持清爽干净） */}
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        className="absolute inset-0 w-full h-full block pointer-events-none"
        style={{
          clipPath:
            baseMap === 'swipe' && tileFallbackMode !== 'offline'
              ? `inset(0 ${100 - swipePercent}% 0 0)`
              : undefined,
        }}
      >
        <defs>
          <radialGradient id="paperVignette" cx="50%" cy="50%" r="72%">
            <stop offset="0%" stopColor="#faf6ec" stopOpacity="1" />
            <stop offset="100%" stopColor="#e7dece" stopOpacity="1" />
          </radialGradient>
        </defs>

        {(baseMap === 'vector' || baseMap === 'swipe' || tileFallbackMode === 'offline') && (
          <rect x={0} y={0} width={size.width} height={size.height} fill="url(#paperVignette)" />
        )}
      </svg>

      {/* LAYER 3: Main High-DPI Vector Cartographic SVG Layer with 3-Tier Low-Saturation Boundaries */}
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        className="absolute inset-0 w-full h-full block"
      >
        <defs>
          <marker
            id="routeArrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#8c2d19" />
          </marker>
          <marker
            id="storyArrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={activeStoryline.accentColor} />
          </marker>
          <radialGradient id="heatGradPeak" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8c1d12" stopOpacity="0.62" />
            <stop offset="48%" stopColor="#c44524" stopOpacity="0.34" />
            <stop offset="78%" stopColor="#e88c38" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#e88c38" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heatGradHigh" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b84a1e" stopOpacity="0.5" />
            <stop offset="52%" stopColor="#db8232" stopOpacity="0.26" />
            <stop offset="82%" stopColor="#ecc26d" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ecc26d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heatGradMild" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c48a3a" stopOpacity="0.38" />
            <stop offset="56%" stopColor="#e2c278" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#e2c278" stopOpacity="0" />
          </radialGradient>
          {/* 湖泊拟真深浅水色渐变与古典水波纹 */}
          <radialGradient id="lakeDeepGrad" cx="46%" cy="44%" r="58%">
            <stop offset="0%" stopColor="#4f88a6" />
            <stop offset="65%" stopColor="#72a3bc" />
            <stop offset="100%" stopColor="#a7c8d6" />
          </radialGradient>
          <radialGradient id="lakeAncientGrad" cx="48%" cy="46%" r="56%">
            <stop offset="0%" stopColor="#6598b0" />
            <stop offset="64%" stopColor="#8ab3c4" />
            <stop offset="100%" stopColor="#bdd6df" />
          </radialGradient>
          <pattern id="lakeRipplePattern" width="22" height="12" patternUnits="userSpaceOnUse">
            <path
              d="M 1 6 Q 6 3.5 11 6 T 21 6"
              fill="none"
              stroke="#e8f4f8"
              strokeWidth="0.7"
              strokeOpacity="0.42"
            />
          </pattern>
          <clipPath id="swipeLeftHydroClip">
            <rect
              x={0}
              y={0}
              width={(size.width * swipePercent) / 100}
              height={size.height}
            />
          </clipPath>
          {/* 轻度 2.5D 纸艺微立体滤镜：赋予县域与船城轮廓克制的沙盘台座层次，不倾斜视角、零交互错位 */}
          <filter id="countyPlinthShadow" x="-8%" y="-8%" width="116%" height="122%">
            <feDropShadow dx="0" dy="3.5" stdDeviation="2.8" floodColor="#5c4a35" floodOpacity="0.22" />
          </filter>
          <filter id="boatCityRelief" x="-12%" y="-12%" width="124%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#4a2b1d" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* 县域聚焦遮罩：除「时空剧场」「古今四至」外，置于 SVG 最底层，仅遮挡县外底图瓦片，不遮挡矢量古湖与边缘文字 */}
        {!isCountyViewUnbounded && modernCountyPath && (
          <g data-layer="county-only-mask" style={{ pointerEvents: 'none' }}>
            <path
              d={`M ${-size.width * 3} ${-size.height * 3} H ${size.width * 4} V ${size.height * 4} H ${-size.width * 3} Z ${modernCountyPath}`}
              fill={usesRasterTiles ? '#ece5d6' : '#efe8da'}
              fillRule="evenodd"
              fillOpacity={1}
            />
            <path
              d={modernCountyPath}
              fill="none"
              stroke="#8b765b"
              strokeWidth={5}
              strokeOpacity={0.1}
              strokeLinejoin="round"
            />
            <path
              d={modernCountyPath}
              fill="none"
              stroke="#5b7489"
              strokeWidth={1.15}
              strokeDasharray="6 3"
              strokeOpacity={0.6}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* TIER 1 (COUNTY — Desaturated Slate-Blue #5b7489): L1 Macro Contour (Zoom < 10) */}
        {isMacroScale && (
          <g style={{ pointerEvents: 'none' }}>
            {!usesRasterTiles && (
              <path
                d={modernCountyPath}
                transform="translate(0, 3.2)"
                fill="#c8b99f"
                fillRule="evenodd"
                fillOpacity={0.34}
                stroke="#8b765b"
                strokeWidth={1.2}
                strokeOpacity={0.28}
              />
            )}
            <path
              d={modernCountyPath}
              fill={usesRasterTiles ? '#5b7489' : '#faf6ec'}
              fillRule="evenodd"
              fillOpacity={usesRasterTiles ? 0.025 : 0.24}
              stroke="#5b7489"
              strokeWidth={1.15}
              strokeDasharray="6 3"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeOpacity={0.58}
              filter={!usesRasterTiles ? 'url(#countyPlinthShadow)' : undefined}
            />
          </g>
        )}

        {/* TIER 1 + TIER 2: L2 County Boundaries & Soft-Bordered 6 Modern Subdistricts (10 <= Zoom <= 13) */}
        {lodTier === 'L2' && showTerritoryBounds && (
          <g>
            {/* Modern County Boundary (Desaturated Slate-Blue Long-Dash Hairline + Subtle 2.5D Plinth) */}
            {!usesRasterTiles && (
              <path
                d={modernCountyPath}
                transform="translate(0, 2.8)"
                fill="#c8b99f"
                fillRule="evenodd"
                fillOpacity={0.26}
                stroke="#8b765b"
                strokeWidth={1.1}
                strokeOpacity={0.24}
              />
            )}
            <path
              d={modernCountyPath}
              fill={usesRasterTiles ? '#5b7489' : '#faf6ec'}
              fillRule="evenodd"
              fillOpacity={usesRasterTiles ? 0.02 : 0.2}
              stroke="#5b7489"
              strokeWidth={1.15}
              strokeDasharray="6 3"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeOpacity={showTerritoryBounds ? 0.62 : 0.48}
              filter={!usesRasterTiles ? 'url(#countyPlinthShadow)' : undefined}
            />
            {showTerritoryBounds &&
              effectiveZoom <= 11.2 &&
              (() => {
                const [cx, cy] = project([118.77, 34.035]);
                return (
                  <g transform={`translate(${cx}, ${cy})`} style={{ pointerEvents: 'none' }}>
                    <text
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={600}
                      fill="#3e5669"
                      stroke="#f7f4ee"
                      strokeWidth={3}
                      paintOrder="stroke"
                      fontFamily="'Noto Serif SC', serif"
                    >
                      青灰长虚线：当今沭阳县域（约2294平方公里）
                    </text>
                    <text
                      y={16}
                      textAnchor="middle"
                      fontSize={10}
                      fill="#7c6848"
                      stroke="#f7f4ee"
                      strokeWidth={3}
                      paintOrder="stroke"
                      fontFamily="'Noto Serif SC', serif"
                    >
                      四至界标点：西建陵山·北安峰山·东高沟·南六塘河（非闭合边界）
                    </text>
                  </g>
                );
              })()}

            {/* TIER 2 (MODERN SUBDISTRICTS — Muted Celadon-Sage #4d7560 Fine Dashed Hairline) */}
            {effectiveZoom >= 11.2 &&
              subdistrictShapes.map(({ sub, d, labelPos }) => {
                const isSelected = selectedSiteId === sub.siteId;
                const isHovered =
                  hoveredFeature?.kind === 'subdistrict' && hoveredFeature.id === sub.siteId;
                return (
                  <g
                    key={sub.siteId}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredFeature({ kind: 'subdistrict', id: sub.siteId })}
                    onMouseLeave={() =>
                      setHoveredFeature((prev) =>
                        prev?.kind === 'subdistrict' && prev.id === sub.siteId ? null : prev,
                      )
                    }
                    onClick={() => {
                      if (isImmersive) {
                        onExitImmersive?.();
                        return;
                      }
                      if (dragRef.current.moved) return;
                      const site = HISTORICAL_SITES[sub.siteId];
                      if (site) onSelectSite(site);
                    }}
                  >
                    <path
                      d={d}
                      fill="#587a68"
                      fillOpacity={isSelected ? 0.14 : isHovered ? 0.085 : 0.025}
                      stroke={isSelected ? '#8c2d19' : isHovered ? '#3d614e' : '#4d7560'}
                      strokeWidth={isSelected ? 1.45 : isHovered ? 1.1 : 0.8}
                      strokeDasharray="3 2.5"
                      strokeOpacity={isSelected ? 0.82 : isHovered ? 0.65 : 0.42}
                    />
                    <text
                      x={labelPos[0]}
                      y={labelPos[1]}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={9.8}
                      fontWeight={isSelected || isHovered ? 600 : 500}
                      fill={isSelected ? '#8c2d19' : '#3a5748'}
                      stroke="#fcfaf6"
                      strokeWidth={2.6}
                      paintOrder="stroke"
                      fontFamily="'Noto Serif SC', serif"
                      style={{ pointerEvents: 'none' }}
                    >
                      {sub.name}
                    </text>
                  </g>
                );
              })}
          </g>
        )}

        {/* TIER 2: 30-Township Polygons — L2/L3 连续渲染面域作底，标注分级显示（L3 仅选中/悬停） */}
        {(lodTier === 'L2' || lodTier === 'L3') && adminAreaMode === 'townships' && (
          <g>
            {/* Tier 1: Whisper-light County Outer Dashed Line (与 30 镇街最外缘同源 0 偏差重合) */}
            <path
              d={modernCountyPath}
              fill="none"
              fillRule="evenodd"
              stroke="#5b7489"
              strokeWidth={1.1}
              strokeDasharray="6 3"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeOpacity={0.44}
            />
            {[...townshipGeoShapes]
              .sort((a, b) => {
                // 视觉置顶序：普通(0) < 已考据(1) < 已到访(2) < 悬停(3) < 当前选中(4)，避免选中边框被邻镇盖断
                const rank = (id: string) =>
                  selectedTownshipId === id
                    ? 4
                    : hoveredFeature?.kind === 'township' && hoveredFeature.id === id
                      ? 3
                      : visitedSet.has(id)
                        ? 2
                        : exploredSet.has(id)
                          ? 1
                          : 0;
                return rank(a.feature.properties.id) - rank(b.feature.properties.id);
              })
              .map(({ feature, d, labelPos }) => {
              const p = feature.properties;
              const isSelected = selectedTownshipId === p.id;
              const isHovered = hoveredFeature?.kind === 'township' && hoveredFeature.id === p.id;
              const isStreet = p.kind === 'street';
              // 双轨足迹：到访实心绿、考据浅绿，选中朱砂描边仍优先
              const isVisited = visitedSet.has(p.id);
              const isExplored = exploredSet.has(p.id);
              // L3 微观层级保留镇街面域作底图，但标注只在选中/悬停时出现，避免与专题层抢视觉
              const labelLayout = townshipLabelLayout.get(p.id);
              const showLabel =
                isSelected ||
                isHovered ||
                (!isMicroScale &&
                  labelLayout?.visible === true &&
                  ((!isStreet && effectiveZoom >= 10.2) ||
                    (isStreet && effectiveZoom >= 11.4)));

              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredFeature({ kind: 'township', id: p.id })}
                  onMouseLeave={() =>
                    setHoveredFeature((prev) =>
                      prev?.kind === 'township' && prev.id === p.id ? null : prev,
                    )
                  }
                  onClick={() => {
                    if (isImmersive) {
                      onExitImmersive?.();
                      return;
                    }
                    if (dragRef.current.moved) return;
                    onSelectTownship(feature);
                  }}
                >
                  <path
                    d={d}
                    fillRule="evenodd"
                    fill={isVisited ? '#256644' : isExplored ? '#7fae8c' : isStreet ? '#587a68' : p.fillColor}
                    fillOpacity={
                      isSelected
                        ? 0.32
                        : isVisited
                          ? 0.5
                          : isExplored
                            ? 0.34
                            : isHovered
                              ? 0.14
                              : usesRasterTiles
                                ? 0.03
                                : 0.05
                    }
                    // 区块已用填色区分，默认不描边；选中朱砂连续实线 > 到访 > 考据 > 悬停（不再使用碎虚线避免断续感）
                    stroke={
                      isSelected
                        ? '#8c2d19'
                        : isVisited
                          ? '#1d5a3c'
                          : isExplored
                            ? '#5f8f6f'
                            : isHovered
                              ? '#3e614e'
                              : 'none'
                    }
                    strokeWidth={isSelected ? 1.45 : isVisited || isExplored ? 1.1 : isHovered ? 1.1 : 0}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeOpacity={isSelected ? 0.92 : isVisited ? 0.72 : isExplored ? 0.58 : isHovered ? 0.68 : 0}
                  />
                  {showLabel && (
                    <text
                      x={labelPos[0] + (labelLayout?.dx ?? 0)}
                      y={labelPos[1] + (labelLayout?.dy ?? 0)}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={isSelected || isHovered ? 10.5 : isStreet ? 9.8 : 9.4}
                      fontWeight={isSelected || isHovered ? 600 : 500}
                      fill={isSelected ? '#8c2d19' : isStreet ? '#3a5748' : '#4a4339'}
                      stroke="#fcfaf6"
                      strokeWidth={2.6}
                      paintOrder="stroke"
                      fontFamily="'Noto Sans SC', sans-serif"
                      style={{ pointerEvents: 'none' }}
                    >
                      {isStreet && effectiveZoom >= 11.6 ? p.name : p.name.replace(/(镇|乡)$/, '')}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}


        {/* HYDROLOGY, REAL-SHAPE LAKES, REGIONAL ROADS & GEOMORPHIC POINTS (LOD-Filtered) */}
        {overlays.hydrologyAndRoads && (
          <g opacity={baseMap === 'realmap' ? 0.62 : 0.88} style={{ pointerEvents: 'none' }}>
            {baseMap !== 'realmap' && (
              <g
                clipPath={
                  baseMap === 'swipe' && tileFallbackMode !== 'offline'
                    ? 'url(#swipeLeftHydroClip)'
                    : undefined
                }
              >
                {renderHydrology()}
              </g>
            )}

            {/* 铁路（新长铁路）灰虚线按用户定稿移除：沙盘只保留公路交通线，避免静态虚线干扰水系与沿革判读 */}
            {lodTier === 'L2' &&
              REGIONAL_ROADS.filter((road) => road.kind !== 'railway').map((road) => {
                const [lx, ly] = project(road.labelAt);
                const isHighway = road.kind === 'highway';
                return (
                  <g key={road.id}>
                    {isHighway && (
                      <polyline
                        points={toPolylinePoints(road.path)}
                        fill="none"
                        stroke="#8a5a2b"
                        strokeWidth={2.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity={0.28}
                      />
                    )}
                    <polyline
                      points={toPolylinePoints(road.path)}
                      fill="none"
                      stroke={isHighway ? '#bf8a4f' : '#9c8c76'}
                      strokeWidth={isHighway ? 1.35 : 1.1}
                      strokeDasharray={road.kind === 'national' ? '5 3.5' : undefined}
                      strokeLinecap="round"
                      strokeOpacity={0.62}
                    />
                    {/* 公路名称常驻，避免放大后变成无名虚线；铁路虚线已按定稿移除。 */}
                    {(isHighway || road.kind === 'national') && (
                      <text
                        x={lx + 4}
                        y={ly}
                        fontSize={9}
                        fill="#5c5142"
                        stroke="#f7f4ee"
                        strokeWidth={2.6}
                        paintOrder="stroke"
                        className="font-data"
                      >
                        {road.name}
                      </text>
                    )}
                  </g>
                );
              })}

            {!isMacroScale &&
              MING_QING_GEOMORPHIC_POINTS.map((pt) => {
                if (pt.id === 'geo_zhangshan' && effectiveWaterPhase !== 'modern_1950') return null;
                if (pt.id === 'geo_bamiao' && waterYearLimit < 1054) return null;
                if (pt.kind === 'wetland' && !isMicroScale) return null;
                if (pt.kind !== 'wetland' && isMicroScale) return null;
                const [gx, gy] = project(pt.coord);

                if (pt.kind === 'water-gate') {
                  return (
                    <g key={pt.id} transform={`translate(${gx}, ${gy})`}>
                      <rect
                        x={-4.5}
                        y={-3.5}
                        width={9}
                        height={7}
                        fill="#fcfaf6"
                        stroke="#25546e"
                        strokeWidth={1.2}
                        rx={1}
                      />
                      <line x1={-1.8} y1={-3.5} x2={-1.8} y2={3.5} stroke="#25546e" strokeWidth={0.85} />
                      <line x1={1.8} y1={-3.5} x2={1.8} y2={3.5} stroke="#25546e" strokeWidth={0.85} />
                      <text
                        x={7}
                        y={3}
                        fontSize={9.2}
                        fontWeight={600}
                        fill="#25546e"
                        stroke="#f7f4ee"
                        strokeWidth={2.6}
                        paintOrder="stroke"
                      >
                        {pt.name}
                      </text>
                    </g>
                  );
                }

                if (pt.kind === 'wetland') {
                  return (
                    <g key={pt.id} transform={`translate(${gx}, ${gy})`}>
                      <path
                        d="M -12 2 Q -6 -2 0 2 T 12 2 M -8 6 Q -4 3 1 6 T 9 6"
                        fill="none"
                        stroke="#4a7a91"
                        strokeWidth={0.95}
                        strokeOpacity={0.62}
                      />
                      <text
                        y={16}
                        textAnchor="middle"
                        fontSize={9}
                        fill="#355d73"
                        stroke="#f7f4ee"
                        strokeWidth={2.5}
                        paintOrder="stroke"
                        fontFamily="'Noto Serif SC', serif"
                      >
                        {pt.name}（古水荡）
                      </text>
                    </g>
                  );
                }

                if (baseMap === 'realmap' && pt.id !== 'geo_hanshan' && pt.id !== 'geo_anfeng') {
                  return null;
                }
                return (
                  <g key={pt.id} transform={`translate(${gx}, ${gy})`}>
                    <path
                      d="M -8 4 L -3 -5 L 1.5 2 L 5.5 -3 L 9.5 4 Z"
                      fill="#b8aa90"
                      fillOpacity={0.6}
                      stroke="#7a6b54"
                      strokeWidth={0.85}
                    />
                    <text
                      y={14}
                      textAnchor="middle"
                      fontSize={9}
                      fill="#5c4f3e"
                      stroke="#f7f4ee"
                      strokeWidth={2.5}
                      paintOrder="stroke"
                      fontFamily="'Noto Serif SC', serif"
                    >
                      {pt.name}
                    </text>
                  </g>
                );
              })}

            {!isMicroScale &&
              baseMap === 'vector' &&
              effectiveZoom <= 10.8 &&
              NEIGHBORS.map((nb) => {
                const [nx, ny] = project(nb.coord);
                return (
                  <text
                    key={nb.name}
                    x={nx}
                    y={ny}
                    textAnchor="middle"
                    fontSize={10.5}
                    fill="#8a7e6c"
                    letterSpacing="0.14em"
                    fontFamily="'Noto Serif SC', serif"
                  >
                    {nb.name}
                  </text>
                );
              })}
          </g>
        )}

        {/* LAND ROUTE LAYER: 官驿（赭实线）/ 商贸（橄榄绿）/ 近郊（灰褐虚线），四门进出不穿北垣 */}
        {overlays.historicRoutes &&
          !isMacroScale &&
          HISTORIC_ROUTES.map((route, routeIdx) => {
            const [lx, ly] = project(route.labelAt);
            const isMilitary = route.kind === 'military';
            const routeStroke =
              route.kind === 'official'
                ? '#a6642c'
                : route.kind === 'commerce'
                  ? '#6b7d4a'
                  : isMilitary
                    ? '#7a3b5c'
                    : '#8f8574';
            const routeDash: string | undefined = isMilitary
              ? '11 3 2 3'
              : route.dashed || route.kind === 'commute'
                ? '7 5'
                : undefined;
            const outerDash = routeDash ?? '7 5';
            const segments: { pts: [number, number][]; dash: string | undefined }[] =
              route.solidRange
                ? [
                    { pts: route.path.slice(0, route.solidRange[0] + 1), dash: outerDash },
                    {
                      pts: route.path.slice(route.solidRange[0], route.solidRange[1] + 1),
                      dash: undefined,
                    },
                    { pts: route.path.slice(route.solidRange[1]), dash: outerDash },
                  ].filter((s) => s.pts.length >= 2)
                : [{ pts: route.path, dash: routeDash }];
            return (
              <g key={route.id}>
                <g
                  clipPath={
                    baseMap === 'swipe' && tileFallbackMode !== 'offline'
                      ? 'url(#swipeLeftHydroClip)'
                      : undefined
                  }
                >
                  {segments.map((seg, si) => {
                    const segD = smoothOpenPolylinePath(seg.pts.map(project));
                    const flowClass =
                      routeIdx % 3 === 0 ? 'route-flow-fast' : routeIdx % 3 === 1 ? '' : 'route-flow-slow';
                    return (
                      <g key={`seg-${si}`}>
                        {/* 走向底线：流动模式下淡化成「路网脉络」，静态模式下恢复原始清晰度 */}
                        <path
                          d={segD}
                          fill="none"
                          stroke={routeStroke}
                          strokeWidth={isMicroScale ? 3.4 : 2.6}
                          strokeDasharray={seg.dash}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeOpacity={
                            routeFlowOn
                              ? baseMap === 'realmap'
                                ? 0.3
                                : 0.38
                              : baseMap === 'realmap'
                                ? 0.72
                                : 0.9
                          }
                        />
                        {!seg.dash && (
                          <path
                            d={segD}
                            fill="none"
                            stroke="#f6e9d2"
                            strokeWidth={0.8}
                            strokeDasharray="2 7"
                            strokeLinecap="round"
                            strokeOpacity={routeFlowOn ? 0.4 : 0.85}
                          />
                        )}
                        {/* 流动光带：短亮段沿路径循环推进，各路线错峰，呈现「驿马穿行」动态而非全铺 */}
                        {routeFlowOn && (
                          <path
                            d={segD}
                            fill="none"
                            stroke={routeStroke}
                            strokeWidth={isMicroScale ? 4 : 3.2}
                            strokeLinecap="round"
                            className={`route-flow ${flowClass}`}
                            style={{ animationDelay: `${-(routeIdx * 1.4 + si * 0.6)}s` }}
                            strokeOpacity={0.95}
                          />
                        )}
                      </g>
                    );
                  })}
                </g>
                {effectiveZoom <= 11.5 && !isMicroScale && (
                  <text
                    x={lx}
                    y={ly - 6}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={600}
                    fill={routeStroke}
                    stroke="#f7f4ee"
                    strokeWidth={2.6}
                    paintOrder="stroke"
                    className="font-editorial"
                  >
                    {route.route_name}
                  </text>
                )}
                {route.id === 'SY-Route-01' && overlays.knowledgeLinks && !isMicroScale && onJumpToGazetteer && (
                  <g
                    role="button"
                    aria-label="查看知识库词条：海淮官驿、马陵古道与东西水陆商道"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onJumpToGazetteer({ tab: 'culture', itemId: 'SY-G-04', label: '官驿商道' })}
                  >
                    <title>知识库：SY-G-04 官驿商道</title>
                    <rect
                      x={lx - 38}
                      y={ly + 3}
                      width={76}
                      height={16}
                      rx={8}
                      fill="#f4efe4"
                      stroke="#6f5b9a"
                      strokeWidth={0.8}
                      strokeOpacity={0.8}
                    />
                    <text
                      x={lx}
                      y={ly + 14}
                      textAnchor="middle"
                      fontSize={9}
                      fill="#6f5b9a"
                      className="font-editorial"
                    >
                      KB · 官驿商道
                    </text>
                  </g>
                )}
                {route.waypoints.map((wp, idx) => {
                  const [wx, wy] = project(wp.coord);
                  const isSel = selectedRouteWaypoint === `${route.id}:${idx}`;
                  const nodeKey = `${route.id}:${idx}`;
                  const approachPt = wp.approachCoord ? project(wp.approachCoord) : null;
                  return (
                    <g key={`wp-wrap-${nodeKey}`}>
                      {approachPt && (
                        <g>
                          <path
                            d={`M ${approachPt[0]} ${approachPt[1]} L ${wx} ${wy}`}
                            fill="none"
                            stroke="#8c2d19"
                            strokeWidth={1}
                            strokeDasharray="3 3"
                            strokeOpacity={0.7}
                          />
                          <circle
                            cx={approachPt[0]}
                            cy={approachPt[1]}
                            r={5}
                            fill="#fcfaf6"
                            stroke="#8c2d19"
                            strokeWidth={1.2}
                          />
                          {!isMicroScale && (
                            <text
                              x={approachPt[0] + 8}
                              y={approachPt[1] - 4}
                              fontSize={9}
                              fill="#8c2d19"
                              stroke="#f7f4ee"
                              strokeWidth={2.4}
                              paintOrder="stroke"
                              className="font-editorial"
                            >
                              迎恩桥·接诏
                            </text>
                          )}
                        </g>
                      )}
                      <g
                        transform={`translate(${wx}, ${wy})`}
                        style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        clearMapCards();
                        setSelectedRouteWaypoint(nodeKey);
                        onOpenMapCard?.();
                      }}
                    >
                      <circle
                        r={isSel ? 8 : 6.4}
                        fill="#8c2d19"
                        fillOpacity={0.16}
                        stroke="#a6642c"
                        strokeOpacity={0.5}
                        strokeWidth={0.8}
                      />
                      <rect
                        x={-3.4}
                        y={-3.4}
                        width={6.8}
                        height={6.8}
                        rx={1}
                        transform="rotate(45)"
                        fill={isSel ? '#fcfaf6' : '#a6642c'}
                        stroke="#8c2d19"
                        strokeWidth={1.4}
                      />
                      {!isMicroScale && (!routeFlowOn || isSel || effectiveZoom >= 12.5) && (
                        <text
                          y={17}
                          textAnchor="middle"
                          fontSize={9}
                          fill="#7a4a1c"
                          stroke="#f7f4ee"
                          strokeWidth={2.4}
                          paintOrder="stroke"
                          className="font-editorial"
                        >
                          {wp.node_name}
                        </text>
                      )}
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}

        {/* LAND ROUTE EXIT ARROWS + WATER/LAND INTERFACES: 出县方向箭头与水陆接口标记 */}
        {overlays.historicRoutes && !isMacroScale && (
          <g
            clipPath={
              baseMap === 'swipe' && tileFallbackMode !== 'offline'
                ? 'url(#swipeLeftHydroClip)'
                : undefined
            }
          >
            {ROUTE_EXIT_ARROWS.map((arrow) => {
              const [ax, ay] = project(arrow.at);
              const [tx, ty] = project(arrow.to);
              const color =
                arrow.routeId === 'SY-Route-05'
                  ? '#7a3b5c'
                  : arrow.routeId === 'SY-Route-03' || arrow.routeId === 'SY-Route-01B'
                    ? '#6b7d4a'
                    : '#a6642c';
              return (
                <g key={arrow.routeId}>
                  <path
                    d={`M ${ax} ${ay} L ${tx} ${ty}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.6}
                    strokeDasharray="4 3"
                    strokeLinecap="round"
                    markerEnd="url(#routeArrow)"
                    strokeOpacity={0.85}
                  />
                  {!isMicroScale && (
                    <text
                      x={tx}
                      y={ty - 5}
                      textAnchor="middle"
                      fontSize={8.5}
                      fill={color}
                      stroke="#f7f4ee"
                      strokeWidth={2.2}
                      paintOrder="stroke"
                      className="font-editorial"
                    >
                      {arrow.label}
                    </text>
                  )}
                </g>
              );
            })}
            {WATER_LAND_INTERFACES.map((iface) => {
              const [ix, iy] = project(iface.coord);
              return (
                <g key={iface.name}>
                  <circle
                    cx={ix}
                    cy={iy}
                    r={3.2}
                    fill="#fcfaf6"
                    stroke="#2f6c8c"
                    strokeWidth={1.2}
                  />
                  {isMicroScale && (
                    <text
                      x={ix + 6}
                      y={iy + 2}
                      fontSize={8}
                      fill="#2f6c8c"
                      stroke="#f7f4ee"
                      strokeWidth={2}
                      paintOrder="stroke"
                      className="font-editorial"
                    >
                      {iface.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}


        {/* EVOLUTION LAYER: Capital Migration Route */}
        {layerMode === 'evolution' && currentEra.migrationPath.length >= 2 && (
          <polyline
            points={toPolylinePoints(currentEra.migrationPath)}
            fill="none"
            stroke="#8c2d19"
            strokeWidth={2}
            strokeDasharray="8 6"
            strokeLinecap="round"
            markerMid="url(#routeArrow)"
            markerEnd="url(#routeArrow)"
          />
        )}

        {/* TIER 3 (ANCIENT CITY — Muted Terracotta #a64b37): Dynamic L3 Boat City Vector Slice */}
        {/* 船城切片归属专题轴：仅「船城古迹」模式挂载，不再由 isMicroScale 单独触发。
            商贸热力 / 时空剧场 / 治所沿革即使处于 L3 微观尺度，也不叠加船城城墙与街网。 */}
        {isMicroScale && layerMode === 'boatcity' && (
          <BoatCityVectorSlice
            project={project}
            toPolylinePoints={toPolylinePoints}
            boatCityToggles={boatCityToggles}
            usesRasterTiles={usesRasterTiles}
            effectiveZoom={effectiveZoom}
            bearing={bearing}
            selectedSiteId={selectedSiteId}
            isRotationMode={isRotationMode}
            calibratingGateId={calibratingGateId}
            gateCoordOverrides={gateCoordOverrides}
            onSelectGate={handleSelectGate}
          />
        )}

        {/* COMMERCIAL PROSPERITY HEATMAP LAYER (Ming -> Qing -> Republic -> Modern)
            拟真形态：沿街带状有机轮廓 + 多核心密度叠加 + 弧形圆角渐变羽化边 */}
        {showProsperity && (
          <g data-layer="commercial-prosperity-heatmap" style={{ pointerEvents: 'none' }}>
            {COMMERCIAL_ZONES.map((zone) => {
              const rec = zone.eras[prosperityEraId];
              if (!rec || rec.intensity <= 0) return null;
              const [zx, zy] = project(zone.coord);
              const rPx = Math.max(
                28,
                Math.min(190, metersToPixels(zone.radiusMeters) * (0.68 + rec.intensity / 180)),
              );
              const isPeak = rec.intensity >= 80;
              const isHigh = rec.intensity >= 55;
              const gradId = isPeak
                ? 'url(#heatGradPeak)'
                : isHigh
                  ? 'url(#heatGradHigh)'
                  : 'url(#heatGradMild)';
              const isSelectedZone = selectedCommercialZoneId === zone.id;

              // 街道走向（相对正北顺时针），抵消地图旋转后得到屏幕上的角度
              const axisDeg = (zone.axisDeg ?? 0) - bearing;
              const elong = zone.elongation ?? 1;
              const rx = rPx * elong;
              const ry = rPx;
              const axisRad = (axisDeg * Math.PI) / 180;
              const cosA = Math.cos(axisRad);
              const sinA = Math.sin(axisRad);
              const seedBase = `${zone.id}-${prosperityEraId}`;

              const mainPath = heatBlobPath({
                cx: zx,
                cy: zy,
                rx,
                ry,
                axisDeg,
                seed: seedBase,
                wobble: 0.62,
              });

              // 次级商业核：沿主轴错位叠加，形成不规则密度与柔和过渡
              const subPaths = HEAT_SUB_CORES.map((core) => {
                const dxPx = core.dx * rx;
                const dyPx = core.dy * ry;
                const ccx = zx + dxPx * cosA - dyPx * sinA;
                const ccy = zy + dxPx * sinA + dyPx * cosA;
                return {
                  key: core.seedSuffix,
                  opacity: core.opacity,
                  d: heatBlobPath({
                    cx: ccx,
                    cy: ccy,
                    rx: rx * core.scale,
                    ry: ry * core.scale,
                    axisDeg,
                    seed: `${seedBase}-${core.seedSuffix}`,
                    wobble: 0.85,
                  }),
                };
              });

              return (
                <g key={`heat-${zone.id}`}>
                  {subPaths.map((sub) => (
                    <path
                      key={`sub-${zone.id}-${sub.key}`}
                      d={sub.d}
                      fill={gradId}
                      fillOpacity={sub.opacity}
                    />
                  ))}
                  <path
                    d={mainPath}
                    fill={gradId}
                    fillOpacity={isSelectedZone ? 0.98 : 0.88}
                  />
                </g>
              );
            })}
          </g>
        )}


        {/* SPATIOTEMPORAL STORY THEATER：常驻全剧水墨虚线总览 + 已演幕次实线推进 + 播映流光 */}
        {layerMode === 'theater' && (
          <g style={{ pointerEvents: 'none' }}>
            {/* 全剧背景虚线总览：切入剧场即见完整地理脉络 */}
            <polyline
              points={toPolylinePoints(
                activeStoryline.acts.map((a) => getEffectiveActCoord(a)),
              )}
              fill="none"
              stroke={activeStoryline.accentColor}
              strokeWidth={2.0}
              strokeOpacity={isAutoPlaying ? 0.36 : 0.56}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="5 6"
            />
            {/* 已演进至当前幕次的实线高亮轨迹 */}
            {storyActIndex > 0 && (
              <polyline
                points={toPolylinePoints(
                  activeStoryline.acts.slice(0, storyActIndex + 1).map((a) => getEffectiveActCoord(a)),
                )}
                fill="none"
                stroke={activeStoryline.accentColor}
                strokeWidth={2.8}
                strokeOpacity={0.84}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerMid="url(#storyArrow)"
                markerEnd="url(#storyArrow)"
              />
            )}
            {/* 播映中的动态流光引导线 */}
            {isAutoPlaying && (
              <polyline
                points={toPolylinePoints(
                  activeStoryline.acts.map((a) => getEffectiveActCoord(a)),
                )}
                fill="none"
                stroke={activeStoryline.accentColor}
                strokeWidth={3.4}
                strokeLinecap="round"
                className="story-transition-flow"
              />
            )}
            {currentStoryAct &&
              (() => {
                const [ax, ay] = project(getEffectiveActCoord(currentStoryAct));
                return (
                  <g>
                    <circle
                      cx={ax}
                      cy={ay}
                      r={24}
                      fill="none"
                      stroke={activeStoryline.accentColor}
                      strokeWidth={1.1}
                      strokeOpacity={0.35}
                    >
                      <animate attributeName="r" values="16;32;16" dur="2.8s" repeatCount="indefinite" />
                      <animate attributeName="stroke-opacity" values="0.45;0.05;0.45" dur="2.8s" repeatCount="indefinite" />
                    </circle>
                    <circle
                      cx={ax}
                      cy={ay}
                      r={18}
                      fill={activeStoryline.accentColor}
                      fillOpacity={0.16}
                      stroke={activeStoryline.accentColor}
                      strokeWidth={1.3}
                      strokeOpacity={0.58}
                    >
                      <animate attributeName="r" values="13;22;13" dur="2.2s" repeatCount="indefinite" />
                      <animate
                        attributeName="fill-opacity"
                        values="0.24;0.06;0.24"
                        dur="2.2s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                );
              })()}
          </g>
        )}

        {/* SINGLE Subtle Scholarly Range Circle ONLY When Actively Inspecting an Approximate Ancient Capital */}
        {selectedRangeSite &&
          (() => {
            const [cx, cy] = project(selectedRangeSite.coord);
            const rPx = Math.max(16, Math.min(160, metersToPixels(selectedRangeSite.radius)));
            return (
              <circle
                cx={cx}
                cy={cy}
                r={rPx}
                fill="#8c2d19"
                fillOpacity={0.07}
                stroke="#8c2d19"
                strokeWidth={1.15}
                strokeDasharray="4 4"
                strokeOpacity={0.68}
                style={{ pointerEvents: 'none' }}
              />
            );
          })()}

        {/* LIVE CALIBRATED MOBILE GPS BLUE BEACON + ACCURACY HALO + COMPASS HEADING CONE (GCJ-02) */}
        {gps.status === 'active' &&
          gps.gcj02 &&
          (() => {
            const [gx, gy] = project(gps.gcj02);
            const accPx = Math.max(14, Math.min(140, metersToPixels(gps.accuracy || 25)));
            const coneAngle =
              typeof gps.heading === 'number' ? gps.heading - bearing : null;
            return (
              <g transform={`translate(${gx}, ${gy})`} style={{ pointerEvents: 'none' }}>
                <circle
                  cx={0}
                  cy={0}
                  r={accPx}
                  fill="#1a73e8"
                  fillOpacity={0.12}
                  stroke="#1a73e8"
                  strokeWidth={1}
                  strokeOpacity={0.35}
                />
                {coneAngle !== null && (
                  <path
                    d="M 0 0 L -15 -34 A 36 36 0 0 1 15 -34 Z"
                    fill="#1a73e8"
                    fillOpacity={0.28}
                    transform={`rotate(${coneAngle})`}
                  />
                )}
                <circle cx={0} cy={0} r={10} fill="#1a73e8" fillOpacity={0.22}>
                  <animate attributeName="r" values="7;15;7" dur="2s" repeatCount="indefinite" />
                  <animate
                    attributeName="fill-opacity"
                    values="0.32;0.04;0.32"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle
                  cx={0}
                  cy={0}
                  r={6}
                  fill="#1a73e8"
                  stroke="#ffffff"
                  strokeWidth={2.2}
                />
              </g>
            );
          })()}

        {/* 知识库地理锚点：复用既有图层，仅 3 个最小跳转点（官驿复用路线标签） */}
        {overlays.knowledgeLinks && !isMacroScale && onJumpToGazetteer && (
          <g>
            {KNOWLEDGE_GEO_ANCHORS.filter((a) => a.layer !== 'route').map((anchor) => {
              const visible =
                anchor.layer === 'hydrology' ? overlays.hydrologyAndRoads : layerMode === 'boatcity';
              if (!visible) return null;
              const [kx, ky] = project(anchor.coord);
              return (
                <g
                  key={anchor.id}
                  role="button"
                  aria-label={`查看知识库词条：${anchor.label}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    onJumpToGazetteer({
                      tab: 'culture',
                      itemId: anchor.id,
                      label: anchor.shortLabel,
                    })
                  }
                >
                  <title>{anchor.label}</title>
                  <circle
                    cx={kx}
                    cy={ky - 14}
                    r={8}
                    fill="#fcfaf6"
                    stroke="#6f5b9a"
                    strokeWidth={1.2}
                  />
                  <text
                    x={kx}
                    y={ky - 10.5}
                    textAnchor="middle"
                    fontSize={8}
                    fontWeight={700}
                    fill="#6f5b9a"
                    pointerEvents="none"
                  >
                    K
                  </text>
                  {!isMicroScale && (
                    <text
                      x={kx + 11}
                      y={ky - 11}
                      fontSize={9}
                      fill="#6f5b9a"
                      stroke="#f7f4ee"
                      strokeWidth={2.2}
                      paintOrder="stroke"
                      pointerEvents="none"
                      className="font-editorial"
                    >
                      {anchor.shortLabel}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

      </svg>

      {/* LAYER 4: Interactive HTML Point Markers & Story Act Numbered Pins */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {layerMode === 'theater'
          ? activeStoryline.acts.map((act, idx) => {
              const [x, y] = project(getEffectiveActCoord(act));
              if (x < -80 || x > size.width + 80 || y < -60 || y > size.height + 60) return null;
              const isCurrent = idx === storyActIndex;
              const isVisited = idx < storyActIndex;
              return (
                <button
                  key={act.id}
                  type="button"
                  data-map-control="true"
                  onClick={() => {
                    if (isImmersive) {
                      onExitImmersive?.();
                      return;
                    }
                    onSelectStoryAct(idx);
                  }}
                  style={{
                    transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
                    zIndex: isCurrent ? 30 : 18 + idx,
                  }}
                  className="pointer-events-auto absolute top-0 left-0 min-h-[44px] min-w-[44px] flex items-center justify-center group focus-visible:outline-none cursor-pointer"
                  aria-label={`第${act.actNumber}幕：${act.placeName}`}
                >
                  <span
                    className={`rounded-full flex items-center justify-center font-bold font-data ring-2 ring-[#fcfaf6] shadow-sm transition-transform duration-150 ${
                      isCurrent
                        ? 'w-7 h-7 text-xs text-[#fcfaf6] scale-110'
                        : isVisited
                          ? 'w-6 h-6 text-[11px] text-[#fcfaf6] opacity-90 group-hover:scale-110'
                          : 'w-6 h-6 text-[11px] bg-[#fcfaf6] border-2 group-hover:scale-110'
                    }`}
                    style={
                      isCurrent || isVisited
                        ? { backgroundColor: activeStoryline.accentColor }
                        : {
                            borderColor: activeStoryline.accentColor,
                            color: activeStoryline.accentColor,
                          }
                    }
                  >
                    {act.actNumber}
                  </span>
                  <span
                    className={`pointer-events-none absolute left-[calc(50%+16px)] top-1/2 -translate-y-1/2 whitespace-nowrap leading-none ${
                      isCurrent
                        ? 'px-2.5 py-1.5 rounded-lg border border-[#c8b28e] bg-[#fbf8f0]/96 text-[#1f1b16] text-xs font-editorial font-semibold shadow-[0_6px_18px_rgba(44,32,20,0.16)] backdrop-blur-sm'
                        : 'text-[11px] font-medium text-[#2c251d]'
                    }`}
                    style={
                      !isCurrent
                        ? {
                            textShadow:
                              '0 0 3px #fcfaf6, 0 0 3px #fcfaf6, 1px 0 0 #fcfaf6, -1px 0 0 #fcfaf6',
                          }
                        : undefined
                    }
                  >
                    {act.placeName}
                  </span>
                </button>
              );
            })
          : laidOutMarkers.map((m) => {
              const { site, x, y, isCapital, isSelected, isHovered, labelText, labelSide } = m;
              const isGate = site.category === 'gate';
              const isCultural = site.category === 'cultural';
              const isGateCalibratable = isGate && isRotationMode && !isImmersive;
              const isGateCalibrating = isGateCalibratable && calibratingGateId === site.id;
              const glyphKind = resolveSiteGlyphKind(site);
              const markerSize = isCapital || isGate ? 24 : 20;

              const labelPositionClass =
                isCapital || isGate
                  ? labelSide === 'right'
                    ? 'left-[calc(50%+15px)] top-1/2 -translate-y-1/2'
                    : labelSide === 'left'
                      ? 'right-[calc(50%+15px)] top-1/2 -translate-y-1/2'
                      : labelSide === 'top'
                        ? 'bottom-[calc(50%+15px)] left-1/2 -translate-x-1/2'
                        : 'top-[calc(50%+15px)] left-1/2 -translate-x-1/2'
                  : labelSide === 'right'
                    ? 'left-[calc(50%+13px)] top-1/2 -translate-y-1/2'
                    : labelSide === 'left'
                      ? 'right-[calc(50%+13px)] top-1/2 -translate-y-1/2'
                      : labelSide === 'top'
                        ? 'bottom-[calc(50%+13px)] left-1/2 -translate-x-1/2'
                        : 'top-[calc(50%+13px)] left-1/2 -translate-x-1/2';

              return (
                <button
                  key={site.id}
                  type="button"
                  data-map-control="true"
                  title={
                    isGateCalibratable
                      ? `${site.name}：点击或拖动微调 GCJ-02 坐标`
                      : `${site.name}（${site.eraLabel}）`
                  }
                  onMouseEnter={() => setHoveredFeature({ kind: 'site', id: site.id })}
                  onMouseLeave={() =>
                    setHoveredFeature((prev) =>
                      prev?.kind === 'site' && prev.id === site.id ? null : prev,
                    )
                  }
                  onPointerDown={
                    isGateCalibratable ? (e) => handleStartGateDrag(e, site.id) : undefined
                  }
                  onClick={() => {
                    if (isImmersive) {
                      onExitImmersive?.();
                      return;
                    }
                    if (isGateCalibratable) {
                      setCalibratingGateId(site.id);
                      setCompassDrawerOpen(false);
                      return;
                    }
                    if (site.anecdote && site.gazetteerLink) {
                      setAnecdoteSiteId(site.id);
                    } else {
                      setAnecdoteSiteId(null);
                    }
                    onSelectSite(site);
                  }}
                  style={{
                    transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
                    zIndex: isGateCalibrating
                      ? 34
                      : isSelected
                        ? 30
                        : isHovered
                          ? 28
                          : isCapital || isGate
                            ? 20
                            : site.anecdote
                              ? 18
                              : 14,
                  }}
                  className={`pointer-events-auto absolute top-0 left-0 min-h-[44px] min-w-[44px] flex items-center justify-center group focus-visible:outline-none ${
                    isGateCalibratable ? 'cursor-move touch-none' : 'cursor-pointer'
                  }`}
                  aria-label={
                    isGateCalibratable ? `微调 ${site.name} 坐标` : `查看 ${site.name} 详情`
                  }
                >
                  {isGateCalibratable && (
                    <span
                      className={`pointer-events-none absolute rounded-full border border-dashed transition-transform ${
                        isGateCalibrating
                          ? 'w-10 h-10 border-[#8c2d19] bg-[#8c2d19]/12'
                          : 'w-8 h-8 border-[#a64b37]/80 bg-[#fcfaf6]/35'
                      }`}
                    />
                  )}
                  {!isGateCalibratable && isSelected && (
                    <span className="pointer-events-none absolute w-8 h-8 rounded-full border border-[#8c2d19]/55 bg-[#8c2d19]/12" />
                  )}
                  <MapMarkerGlyph
                    kind={glyphKind}
                    size={markerSize}
                    selected={isSelected}
                    hovered={isHovered}
                    calibrating={isGateCalibrating}
                    hasAnecdote={Boolean(site.anecdote)}
                  />

                  {labelSide && (
                    <span
                      className={`pointer-events-none absolute whitespace-nowrap leading-none transition-colors ${labelPositionClass} ${
                        isGateCalibrating
                          ? 'px-1.5 py-0.5 rounded bg-[#8c2d19] text-[#fcfaf6] text-[11px] font-semibold shadow-md'
                          : isSelected
                            ? 'px-1.5 py-0.5 rounded bg-[#8c2d19] text-[#fcfaf6] text-[11px] font-semibold shadow-sm'
                            : isHovered
                              ? 'px-1.5 py-0.5 rounded bg-[#1f1b16] text-[#fcfaf6] text-[11px] font-medium shadow-sm'
                              : isCapital
                                ? 'px-1.5 py-0.5 rounded bg-[#fcfaf6]/92 border border-[#8c2d19]/40 text-[#8c2d19] text-[11px] font-semibold shadow-2xs'
                                : isGate
                                  ? 'px-1.5 py-0.5 rounded bg-[#fcfaf6]/90 border border-[#a64b37]/35 text-[11px] font-semibold text-[#7a2a18] shadow-2xs'
                                  : site.anecdote
                                    ? 'px-1.5 py-0.5 rounded bg-[#fcfaf6]/92 border border-[#b89558]/60 text-[11px] font-semibold text-[#6e471a] shadow-2xs'
                                    : isCultural
                                      ? 'text-[11px] font-medium text-[#1f4731]'
                                      : 'text-[11.5px] font-medium text-[#2c251d]'
                      }`}
                      style={
                        !isGateCalibrating &&
                        !isSelected &&
                        !isHovered &&
                        !isCapital &&
                        !isGate &&
                        !site.anecdote
                          ? {
                              textShadow:
                                '0 0 3px #fcfaf6, 0 0 3px #fcfaf6, 0 0 4px #fcfaf6, 1px 0 0 #fcfaf6, -1px 0 0 #fcfaf6',
                            }
                          : undefined
                      }
                    >
                      {isGateCalibrating ? `${labelText} · 校准中` : labelText}
                    </span>
                  )}
                </button>
              );
            })}

        {/* Interactive Commercial Zone Markers (prosperity mode / 2D boatcity overlay)
            标题默认隐藏，hover / 选中 / 触摸时展示；无边框、无热力打分。
            移动端无 hover：触摸与选中同样触发标题显示。 */}
        {showProsperity &&
          (() => {
            const items = COMMERCIAL_ZONES.map((zone: CommercialZone) => {
              const rec = zone.eras[prosperityEraId];
              if (!rec) return null;
              const [x, y] = project(zone.coord);
              if (x < -40 || x > size.width + 40 || y < -40 || y > size.height + 40) return null;
              return { zone, x, y };
            }).filter((v): v is NonNullable<typeof v> => v !== null);

            return items.map(({ zone, x, y }) => {
              const isSel = selectedCommercialZoneId === zone.id;
              const isHovered = hoveredCommercialZoneId === zone.id;
              const showTitle = isSel || isHovered;
              return (
                <button
                  key={`zone-pin-${zone.id}`}
                  type="button"
                  data-map-control="true"
                  onClick={() => {
                    if (isImmersive) {
                      onExitImmersive?.();
                      return;
                    }
                    const selecting = selectedCommercialZoneId !== zone.id;
                    setSelectedCommercialZoneId(selecting ? zone.id : null);
                    if (selecting) onSelectCommercialZone?.(zone.id);
                  }}
                  onPointerEnter={() => setHoveredCommercialZoneId(zone.id)}
                  onPointerLeave={() => setHoveredCommercialZoneId(null)}
                  onTouchStart={() => setHoveredCommercialZoneId(zone.id)}
                  style={{
                    transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
                    zIndex: showTitle ? 34 : 24,
                  }}
                  className="pointer-events-auto absolute top-0 left-0 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                  aria-label={`查看 ${zone.name} 业态记录`}
                >
                  <MapMarkerGlyph
                    kind="market"
                    size={isSel ? 20 : 17}
                    selected={isSel}
                    hovered={isHovered}
                  />
                  {showTitle && (
                    <span className="absolute left-1/2 top-1/2 ml-3.5 -translate-y-1/2 whitespace-nowrap text-[12px] font-medium text-[#2a2018] pointer-events-none [text-shadow:0_1px_2px_rgba(252,250,246,0.95),0_0_4px_rgba(252,250,246,0.9)]">
                      {zone.shortName}
                    </span>
                  )}
                </button>
              );
            });
          })()}
      </div>

      {/* LAYER 4A2: 陆路古驿道节点信息弹窗 */}
      {!isImmersive &&
        overlays.historicRoutes &&
        selectedRouteWaypoint &&
        (() => {
          const [routeId, wpIdxRaw] = selectedRouteWaypoint.split(':');
          const wpIdx = Number(wpIdxRaw);
          const route = HISTORIC_ROUTES.find((r) => r.id === routeId);
          const wp = route?.waypoints[wpIdx];
          if (!route || !wp) return null;
          const [wx, wy] = project(wp.coord);
          const cardW = Math.min(316, size.width - 24);
          const left = Math.max(12, Math.min(size.width - cardW - 12, wx - cardW / 2));
          const top = Math.max(58, Math.min(size.height - 250, wy > size.height / 2 ? wy - 232 : wy + 22));
          return (
            <div
              data-map-control="true"
              style={{ left: `${left}px`, top: `${top}px`, width: `${cardW}px` }}
              className="absolute z-40 p-3.5 rounded-xl bg-[#fcfaf6]/98 backdrop-blur-sm border border-[#a6642c]/55 shadow-xl text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-[#ede7dc]">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-medium text-[#8a5220]">
                    {route.route_name} · {route.epochLabel}
                  </div>
                  <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial leading-snug">
                    {wp.node_name}
                  </h4>
                  <div className="text-[10.5px] text-[#7c7163] mt-0.5">{wp.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRouteWaypoint(null)}
                  className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] shrink-0 cursor-pointer"
                  aria-label="关闭驿道节点弹窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11.5px] text-[#3b332a] leading-relaxed">{wp.note}</p>
              <div className="text-[10.5px] text-[#7c7163] border-t border-[#ede7dc] pt-1.5">
                <span className="font-medium">今地：</span>
                {wp.modern_location}
                <span className="mx-1.5 text-[#c9bda9]">|</span>
                <span className="font-medium">功能：</span>
                {route.historical_function}
              </div>
              {(wp.viaGate || wp.approachCoord) && (
                <div className="text-[10.5px] text-[#7c7163] border-t border-[#ede7dc] pt-1.5 space-y-0.5">
                  {wp.viaGate && (
                    <div>
                      <span className="font-medium">进出城门：</span>
                      {wp.viaGate}
                    </div>
                  )}
                  {wp.approachCoord && (
                    <div>
                      <span className="font-medium">接诏示意：</span>
                      县城东侧迎恩桥（示意位置，非城门）
                    </div>
                  )}
                </div>
              )}
              {wpIdx === route.waypoints.length - 1 && route.sourceNote && (
                <p className="text-[10px] text-[#8c8070] leading-relaxed italic">{route.sourceNote}</p>
              )}
            </div>
          );
        })()}

      {/* LAYER 4A3: 水系交叉注记信息卡（汇流/涵洞/跨代叠压），仅文本，无预生成配音 */}
      {!isImmersive &&
        selectedCrossingId &&
        (() => {
          const mark = WATER_CROSSING_MARKS.find((m) => m.id === selectedCrossingId);
          if (!mark) return null;
          const [mx, my] = project(mark.at);
          const cardW = Math.min(280, size.width - 24);
          const left = Math.max(12, Math.min(size.width - cardW - 12, mx - cardW / 2));
          const top = Math.max(58, Math.min(size.height - 150, my > size.height / 2 ? my - 140 : my + 18));
          const kindLabel =
            mark.kind === 'confluence' ? '汇流' : mark.kind === 'underpass' ? '立交涵洞' : '跨代叠压';
          return (
            <div
              data-map-control="true"
              style={{ left: `${left}px`, top: `${top}px`, width: `${cardW}px` }}
              className="absolute z-40 p-3.5 rounded-xl bg-[#fcfaf6]/98 border border-[#2f6c8c]/50 shadow-xl text-xs space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-[#ede7dc]">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-medium text-[#2f6c8c]">水系交叉 · {kindLabel}</div>
                  <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial leading-snug">{mark.label}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCrossingId(null)}
                  className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] shrink-0 cursor-pointer"
                  aria-label="关闭水系交叉注记弹窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11.5px] text-[#3b332a] leading-relaxed">{mark.note}</p>
            </div>
          );
        })()}

      {/* 河流源头考据卡：源头→尾闾→流向，仅文本，无预生成配音 */}
      {!isImmersive &&
        selectedRiverId &&
        (() => {
          const river = SHUYANG_RIVERS.find((r) => r.id === selectedRiverId);
          if (!river) return null;
          const [sx, sy] = selectedRiverAnchor ?? project(river.labelAt);
          const cardW = Math.min(300, size.width - 24);
          const left = Math.max(12, Math.min(size.width - cardW - 12, sx - cardW / 2));
          const top = Math.max(58, Math.min(size.height - 210, sy > size.height / 2 ? sy - 190 : sy + 18));
          const epochTag = WATER_EPOCH_TAGS[river.epoch || 'ancient'];
          return (
            <div
              data-map-control="true"
              style={{ left: `${left}px`, top: `${top}px`, width: `${cardW}px` }}
              className="absolute z-40 p-3.5 rounded-xl bg-[#fcfaf6]/98 border border-[#2f6c8c]/50 shadow-xl text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-[#ede7dc]">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-medium text-[#2f6c8c]">水系源流 · {epochTag}</div>
                  <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial leading-snug">{river.name}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRiverId(null)}
                  className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] shrink-0 cursor-pointer"
                  aria-label="关闭河流源流弹窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                <p className="text-[11.5px] text-[#3b332a] leading-relaxed">
                  <span className="font-semibold text-[#2f6c8c]">源头　</span>
                  <span className="font-medium">{river.source.name}</span>　{river.source.note}
                </p>
                <p className="text-[11.5px] text-[#3b332a] leading-relaxed">
                  <span className="font-semibold text-[#2f6c8c]">尾闾　</span>
                  <span className="font-medium">{river.mouth.name}</span>　{river.mouth.note}
                </p>
                <p className="text-[11.5px] text-[#3b332a] leading-relaxed">
                  <span className="font-semibold text-[#2f6c8c]">流向　</span>
                  {river.flowNote}
                </p>
              </div>
              {river.flowDirectional === false ? (
                <p className="text-[10px] text-[#9c907f] border-t border-[#ede7dc] pt-1.5 italic">
                  此水道无恒定流向，未呈现单向流动动画。
                </p>
              ) : (
                <p className="text-[10px] text-[#9c907f] border-t border-[#ede7dc] pt-1.5 italic">
                  光带自源头向尾闾推进，示意流向。
                </p>
              )}
            </div>
          );
        })()}

      {/* LAYER 4B: Monument Historical Anecdote Popover (文峰塔 / 大成殿 / 紫藤花园 / 怀文书院) */}
      {!isImmersive &&
        anecdoteSiteId &&
        HISTORICAL_SITES[anecdoteSiteId] &&
        HISTORICAL_SITES[anecdoteSiteId].anecdote &&
        HISTORICAL_SITES[anecdoteSiteId].gazetteerLink &&
        (() => {
          const site = HISTORICAL_SITES[anecdoteSiteId];
          const [mx, my] = project(getEffectiveSiteCoord(site));
          const cardW = Math.min(292, size.width - 24);
          const left = Math.max(12, Math.min(size.width - cardW - 12, mx - cardW / 2));
          const placeAbove = my > 220;
          const top = placeAbove
            ? Math.max(58, my - 186)
            : Math.min(size.height - 196, my + 20);
          return (
            <div
              data-map-control="true"
              style={{ left: `${left}px`, top: `${top}px`, width: `${cardW}px` }}
              className="absolute z-40 p-3.5 rounded-xl bg-[#fcfaf6]/97 backdrop-blur-sm border border-[#8c2d19]/45 shadow-xl text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-[#ede7dc]">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-medium text-[#8c2d19]">{site.eraLabel}</div>
                  <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial leading-snug">
                    {site.name}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setAnecdoteSiteId(null)}
                  className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] shrink-0 cursor-pointer"
                  aria-label="关闭古迹轶事弹窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[12px] text-[#3b332a] leading-relaxed">{site.anecdote}</p>
              <div className="pt-1 flex items-center justify-between gap-2">
                <span className="text-[10px] text-[#7c7163] truncate">
                  {site.precision === 'exact' ? '实址坐标' : '文献推算方位'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const target = site.gazetteerLink!;
                    setAnecdoteSiteId(null);
                    onJumpToGazetteer?.(target);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>深入考据 →</span>
                </button>
              </div>
            </div>
          );
        })()}

      {/* LAYER 4C: Commercial Prosperity Zone Trade Record Popover (prosperity / 2D boatcity overlay) */}
      {!isImmersive &&
        showProsperity &&
        selectedCommercialZoneId &&
        (() => {
          const zone = COMMERCIAL_ZONES.find((z) => z.id === selectedCommercialZoneId);
          if (!zone) return null;
          const rec = zone.eras[prosperityEraId];
          const eraMeta =
            COMMERCIAL_PROSPERITY_ERAS.find((e) => e.id === prosperityEraId) ||
            COMMERCIAL_PROSPERITY_ERAS[1];
          const [zx, zy] = project(zone.coord);
          const cardW = Math.min(316, size.width - 24);
          const left = Math.max(12, Math.min(size.width - cardW - 12, zx - cardW / 2));
          const top = Math.max(60, Math.min(size.height - 260, zy > size.height / 2 ? zy - 244 : zy + 24));

          return (
            <div
              data-map-control="true"
              style={{ left: `${left}px`, top: `${top}px`, width: `${cardW}px` }}
              className="absolute z-40 p-3.5 rounded-xl bg-[#fcfaf6]/98 backdrop-blur-sm border border-[#8c2d19]/50 shadow-xl text-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-[#ede7dc]">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#8c2d19]">
                    <Flame className="w-3 h-3" />
                    <span>
                      {eraMeta.label} · 繁华指数 {rec.intensity}/100
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial leading-snug mt-0.5">
                    {zone.name}
                  </h4>
                  <p className="text-[10.5px] text-[#7c7163] mt-0.5">{zone.modernAnchor}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCommercialZoneId(null)}
                  className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] shrink-0 cursor-pointer"
                  aria-label="关闭业态记录弹窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#1f1b16]">{rec.headline}</div>
                <div className="flex flex-wrap gap-1">
                  {rec.trades.map((trade) => (
                    <span
                      key={trade}
                      className="px-1.5 py-0.5 rounded bg-[#f4ebe0] text-[10.5px] text-[#6e471a]"
                    >
                      {trade}
                    </span>
                  ))}
                </div>
                <p className="text-[11.5px] text-[#3b332a] leading-relaxed">{rec.record}</p>
                <p className="text-[10px] text-[#7c7163]">依据：{rec.source}</p>
              </div>

              {/* 4-Era Evolution Sparkbars */}
              <div className="pt-2 border-t border-[#ede7dc] grid grid-cols-4 gap-1.5">
                {COMMERCIAL_PROSPERITY_ERAS.map((e) => {
                  const val = zone.eras[e.id].intensity;
                  const active = e.id === prosperityEraId;
                  return (
                    <div
                      key={e.id}
                      className={`p-1 rounded text-center border ${
                        active
                          ? 'bg-[#f7efe6] border-[#8c2d19]/50'
                          : 'bg-[#f7f4ee] border-[#ede7dc]'
                      }`}
                    >
                      <div className="text-[10px] text-[#574e44]">{e.shortLabel}</div>
                      <div className="h-1.5 w-full rounded-full bg-[#e6dfd2] overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${val}%`,
                            backgroundColor:
                              val >= 80 ? '#8c1d12' : val >= 55 ? '#c45b24' : '#c48a3a',
                          }}
                        />
                      </div>
                      <div className="text-[9.5px] font-data text-[#7c7163] mt-0.5">{val}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

      {/* LAYER 5: DEFAULT ANCIENT vs MODERN SWIPE SPLIT DIVIDER */}
      {baseMap === 'swipe' && (
        <div
          data-map-control="true"
          role="slider"
          aria-label="古今时空卷帘对比滑杆"
          aria-valuemin={10}
          aria-valuemax={90}
          aria-valuenow={Math.round(swipePercent)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setSwipePercent((p) => Math.max(10, p - 4));
            if (e.key === 'ArrowRight') setSwipePercent((p) => Math.min(90, p + 4));
          }}
          onPointerDown={handleSwipePointerDown}
          onPointerMove={handleSwipePointerMove}
          onPointerUp={handleSwipePointerUp}
          onPointerCancel={handleSwipePointerUp}
          style={{ left: `${swipePercent}%` }}
          className="absolute top-0 bottom-0 -translate-x-1/2 w-10 z-25 flex items-center justify-center cursor-ew-resize touch-none group focus-visible:outline-none"
        >
          <div className="w-[1.5px] h-full bg-[#8c2d19]/85 shadow-[0_0_8px_rgba(31,27,22,0.3)]" />
          <div className="absolute top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#8c2d19] text-[#fcfaf6] border-2 border-[#fcfaf6] shadow-md flex items-center justify-center group-hover:scale-105 transition-transform">
            <MoveHorizontal className="w-4 h-4" />
          </div>
          {!isImmersive && !isFocus && (
            <>
              <span className="pointer-events-none absolute bottom-16 right-[calc(50%+12px)] px-2 py-1 rounded bg-[#fcfaf6]/92 border border-[#cfc4b0] text-[10.5px] font-medium text-[#732312] whitespace-nowrap shadow-xs">
                古 · 线绘舆图
              </span>
              <span className="pointer-events-none absolute bottom-16 left-[calc(50%+12px)] px-2 py-1 rounded bg-[#1f1b16]/88 text-[#fcfaf6] text-[10.5px] font-medium whitespace-nowrap shadow-xs">
                {isUsingGoogleTiles
                  ? GOOGLE_MAP_TYPE_META[googleMapType].swipeLabel
                  : '今 · 高德地图'}
              </span>
            </>
          )}
        </div>
      )}

      {/* TRANSIENT AUTO-FADING IMMERSIVE HINT (VANISHES COMPLETELY AFTER 1.8S) */}
      {isImmersive && showImmersiveHint && (
        <div className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-lg bg-[#1f1b16]/82 text-[#fcfaf6] text-xs font-medium tracking-wide shadow-md whitespace-nowrap">
          沉浸视图 · 轻触地图任意处恢复界面
        </div>
      )}

      {/* ==================== FOUR-CORNER ANCHOR CONTAINERS (HIDDEN IN IMMERSIVE MODE) ==================== */}
      {!isImmersive && (
        <>
          {/* ANCHOR 1 (TOP-LEFT): Compact 4-Mode Thematic Switcher */}
          <div
            data-map-control="true"
            data-corner-anchor="top-left"
            className="absolute top-3 left-3 z-25 max-w-[calc(100%-72px)] flex flex-col items-start gap-1.5 pointer-events-none"
          >
            <div
              role="tablist"
              aria-label="舆图专题模式"
              className="pointer-events-auto relative inline-flex items-center p-1 rounded-xl bg-[#fcfaf6]/94 backdrop-blur-md border border-[#d6c9b4] shadow-[0_6px_20px_rgba(44,34,22,0.08)] max-w-full overflow-x-auto no-scrollbar scroll-fade-x"
            >
              {/* 朱砂指示条：随选中项平滑滑动，取代整块实底跳变 */}
              <span
                aria-hidden="true"
                className="absolute bottom-1 h-[2px] rounded-full bg-[#8c2d19] pointer-events-none transition-[left,width] duration-300 ease-out"
                style={{ left: layerIndicator.left, width: layerIndicator.width }}
              />
              {LAYER_META.map((item, idx) => {
                const active = layerMode === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      layerTabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeLayerMode(item.id)}
                    className={`px-2.5 md:px-3 py-1.5 text-xs rounded-lg whitespace-nowrap shrink-0 transition-colors duration-200 min-h-[40px] cursor-pointer ${
                      active
                        ? 'text-[#8c2d19] font-semibold'
                        : 'text-[#574e44] font-medium hover:text-[#8c2d19]'
                    }`}
                  >
                    <span className="hidden md:inline">{item.label}</span>
                    <span className="md:hidden">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {showProsperity && (
              <div className="pointer-events-auto inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#fcfaf6]/95 border border-[#dfd7c8] shadow-xs text-[10.5px] text-[#574e44]">
                <Flame className="w-3.5 h-3.5 text-[#8c2d19] shrink-0" />
                <span>商贸热力</span>
                <span className="inline-flex items-center gap-1">
                  <span>淡</span>
                  <span
                    className="w-14 h-2 rounded-full inline-block"
                    style={{
                      background:
                        'linear-gradient(90deg, #e2c278 0%, #db8232 50%, #8c1d12 100%)',
                    }}
                  />
                  <span>极盛</span>
                </span>
                <span className="hidden sm:inline text-[#8c8070]">· 点色块查业态</span>
              </div>
            )}

            {IS_GOOGLE_DEV_CALIBRATION &&
              usesRasterTiles &&
              realMapProvider === 'google' &&
              googleStatus === 'loading' && (
                <div className="pointer-events-auto px-2.5 py-1 rounded-md bg-[#fcfaf6]/95 border border-[#cfc4b0] text-[11px] text-[#574e44]">
                  正在连接 Google 地图（{GOOGLE_MAP_TYPE_META[googleMapType].label}）…
                </div>
              )}

            {IS_GOOGLE_DEV_CALIBRATION &&
              usesRasterTiles &&
              realMapProvider === 'google' &&
              googleNotice && (
                <div className="pointer-events-auto flex flex-wrap items-center gap-2 px-2.5 py-1 rounded-md bg-[#fcfaf6]/95 border border-[#cfc4b0] text-[11px] text-[#574e44] shadow-xs">
                  <span>{googleNotice}</span>
                  {googleStatus === 'fallback' && (
                    <button
                      type="button"
                      onClick={() => setGoogleRetryNonce((n) => n + 1)}
                      className="text-[#8c2d19] font-medium hover:underline cursor-pointer"
                    >
                      重试
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setGoogleNotice(null)}
                    className="text-[#7c7163] hover:text-[#1f1b16] cursor-pointer"
                  >
                    隐藏提示
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRealMapProvider('amap');
                      setGoogleNotice(null);
                    }}
                    className="text-[#7c7163] hover:text-[#1f1b16] cursor-pointer"
                  >
                    切回高德
                  </button>
                </div>
              )}

            {usesRasterTiles && !isUsingGoogleTiles && tileFallbackMode === 'offline' && (
              <div className="pointer-events-auto px-2.5 py-1 rounded-md bg-[#fcfaf6]/95 border border-[#cfc4b0] text-[11px] text-[#574e44]">
                在线实景瓦片暂不可用，已保持高精度矢量舆图。
              </div>
            )}
          </div>

          {/* ANCHOR 2 (TOP-RIGHT): Mobile Immersive Trigger + Contextual Rotation/GPS Strips Only */}
          <div
            data-map-control="true"
            data-corner-anchor="top-right"
            className="absolute top-3 right-3 z-25 flex flex-col items-end gap-1.5 pointer-events-none"
          >
            <div className="flex items-center gap-1.5">
              {/* Rotation & Gate Calibration Contextual Strip (Only when Rotation Mode is ON) */}
              {isRotationMode && (
                <div className="pointer-events-auto inline-flex items-center gap-2 px-2.5 min-h-[40px] rounded-xl bg-[#fcfaf6]/95 backdrop-blur-sm border border-[#8c2d19]/45 shadow-sm text-[11px] text-[#1f1b16]">
                  <span className="font-medium text-[#8c2d19] whitespace-nowrap">
                    旋转校准 · 点城门微调
                  </span>
                  {effectiveZoom < 13.5 && (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeLayerMode('boatcity');
                        setCamera({ lng: OLD_TOWN_ANCHOR[0], lat: OLD_TOWN_ANCHOR[1], zoom: 15.2 });
                      }}
                      className="text-[11px] font-medium text-[#2b506e] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      定位船城
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRotationMode(false);
                      setCalibratingGateId(null);
                    }}
                    className="min-h-[40px] min-w-[40px] rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
                    aria-label="退出旋转校准模式"
                    title="退出旋转校准模式"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Mobile-First Immersive Mode Toggle Icon (Hidden on Desktop >= 1024px) */}
              {onToggleImmersive && (
                <button
                  type="button"
                  onClick={onToggleImmersive}
                  className="pointer-events-auto lg:hidden min-h-[44px] min-w-[44px] rounded-xl bg-[#fcfaf6]/95 backdrop-blur-sm border border-[#dfd7c8] shadow-sm flex items-center justify-center text-[#1f1b16] active:scale-95 transition-transform cursor-pointer"
                  aria-label="进入沉浸模式"
                  title="沉浸模式：隐藏所有界面，轻触地图任意处恢复"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Non-Intrusive Corner GPS Calibration Readout (Only while locating / active / error) */}
            {gps.status !== 'idle' && (
              <div className="pointer-events-auto max-w-[232px] px-2.5 py-1.5 rounded-xl bg-[#fcfaf6]/95 backdrop-blur-sm border border-[#cfc4b0] shadow-sm text-[11px] text-[#3b332a] flex flex-col gap-1">
                {gps.status === 'locating' && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#1a73e8] font-medium">正在获取 GPS 并校对…</span>
                    <button
                      type="button"
                      onClick={stopGpsWatch}
                      className="text-[#7c7163] hover:text-[#1f1b16] cursor-pointer"
                      aria-label="取消定位"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {gps.status === 'error' && (
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#8c2d19] leading-snug">{gps.errorMsg}</span>
                    <button
                      type="button"
                      onClick={stopGpsWatch}
                      className="text-[#7c7163] hover:text-[#1f1b16] shrink-0 cursor-pointer"
                      aria-label="关闭提示"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {gps.status === 'active' && gps.gcj02 && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1a73e8]">GPS 已纠偏 (GCJ-02)</span>
                      <button
                        type="button"
                        onClick={stopGpsWatch}
                        className="text-[#7c7163] hover:text-[#1f1b16] cursor-pointer"
                        aria-label="关闭GPS实景定位"
                        title="停止实时定位"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[10.5px] text-[#574e44] font-data leading-tight">
                      距迎薰门 {formatDistanceLabel(gps.distanceToOldTownMeters || 0)} · ±
                      {gps.accuracy}m
                    </div>
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCamera({
                            lng: gps.gcj02![0],
                            lat: gps.gcj02![1],
                            zoom: isWithinShuyangArea(gps.gcj02!) ? 15.2 : 14.4,
                          })
                        }
                        className="text-[10.5px] font-medium text-[#1a73e8] hover:underline cursor-pointer"
                      >
                        移至我处
                      </button>
                      <span className="text-[#cfc4b0]">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeLayerMode('boatcity');
                          setCamera({ lng: OLD_TOWN_ANCHOR[0], lat: OLD_TOWN_ANCHOR[1], zoom: 15.2 });
                        }}
                        className="text-[10.5px] font-medium text-[#8c2d19] hover:underline cursor-pointer"
                      >
                        回迎薰门
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ANCHOR 3 (BOTTOM-LEFT): Google Maps Square Layers FAB + Minimal Unboxed Scale + Gate Calibration Pod */}
          <div
            data-map-control="true"
            data-corner-anchor="bottom-left"
            className="absolute left-3 bottom-3 z-30 flex flex-col items-start gap-2 pointer-events-none"
          >
            {/* Contextual Corner Gate Micro-Calibration Pod (Only when Rotation Mode ON & a Gate is clicked) */}
            {isRotationMode &&
              calibratingGateId &&
              HISTORICAL_SITES[calibratingGateId] &&
              (() => {
                const gateSite = HISTORICAL_SITES[calibratingGateId];
                const baseMeta = BOAT_CITY_GATE_META.find((g) => g.siteId === calibratingGateId);
                const originalCoord = baseMeta ? baseMeta.coord : gateSite.coord;
                const currentCoord = gateCoordOverrides[calibratingGateId] || originalCoord;
                const offsetMeters = haversineDistanceMeters(originalCoord, currentCoord);
                const isModified = offsetMeters >= 0.2;

                return (
                  <div className="pointer-events-auto w-[228px] p-2.5 rounded-xl bg-[#fcfaf6]/96 backdrop-blur-sm border border-[#8c2d19]/40 shadow-lg text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#ede7dc]">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1f1b16] truncate">
                          {gateSite.shortName} · 微调
                        </div>
                        <div className="text-[10.5px] font-data text-[#574e44] mt-0.5">
                          {currentCoord[0].toFixed(6)}, {currentCoord[1].toFixed(6)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCalibratingGateId(null)}
                        className="min-h-[40px] min-w-[40px] rounded-md flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc] shrink-0 cursor-pointer"
                        aria-label="收起城门微调"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Step Size Selector + Offset Readout */}
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-data text-[#7c7163]">
                        偏移 {offsetMeters.toFixed(1)}m
                      </span>
                      <div className="inline-flex items-center p-0.5 rounded-md bg-[#ede7dc]">
                        {([2, 10] as const).map((step) => (
                          <button
                            key={step}
                            type="button"
                            onClick={() => setNudgeStepMeters(step)}
                            className={`min-h-[36px] px-2.5 rounded text-[11px] font-data transition-colors cursor-pointer ${
                              nudgeStepMeters === step
                                ? 'bg-[#8c2d19] text-[#fcfaf6] font-medium'
                                : 'text-[#574e44] hover:text-[#1f1b16]'
                            }`}
                          >
                            {step}m
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Compact Screen-Relative Directional Nudge D-Pad */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="grid grid-cols-3 gap-1 w-[132px]">
                        <span />
                        <button
                          type="button"
                          onClick={() => handleNudgeGate('up')}
                          className="h-10 w-10 rounded-md bg-[#f7f4ee] hover:bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center text-[#1f1b16] active:scale-95 cursor-pointer"
                          aria-label="向上微调城门"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span />
                        <button
                          type="button"
                          onClick={() => handleNudgeGate('left')}
                          className="h-10 w-10 rounded-md bg-[#f7f4ee] hover:bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center text-[#1f1b16] active:scale-95 cursor-pointer"
                          aria-label="向左微调城门"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNudgeGate('down')}
                          className="h-10 w-10 rounded-md bg-[#f7f4ee] hover:bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center text-[#1f1b16] active:scale-95 cursor-pointer"
                          aria-label="向下微调城门"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNudgeGate('right')}
                          className="h-10 w-10 rounded-md bg-[#f7f4ee] hover:bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center text-[#1f1b16] active:scale-95 cursor-pointer"
                          aria-label="向右微调城门"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5 flex-1">
                        <button
                          type="button"
                          onClick={() => {
                            emitGateCalibration(calibratingGateId, currentCoord);
                            setCalibrationLoggedFlash(true);
                            window.setTimeout(() => setCalibrationLoggedFlash(false), 1500);
                          }}
                          className="min-h-[40px] px-2 rounded-md bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-[11px] font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <Terminal className="w-3 h-3 shrink-0" />
                          <span>{calibrationLoggedFlash ? '已打印' : '打印坐标'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isModified}
                          onClick={handleResetCalibratingGate}
                          className="min-h-[40px] px-2 rounded-md bg-[#f7f4ee] hover:bg-[#ede7dc] disabled:opacity-40 border border-[#dfd7c8] text-[#574e44] text-[11px] font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Undo2 className="w-3 h-3 shrink-0" />
                          <span>还原</span>
                        </button>
                      </div>
                    </div>

                    <div className="text-[10px] text-[#7c7163] leading-tight">
                      亦可直接拖拽城门点位，坐标自动打印至控制台。
                    </div>
                  </div>
                );
              })()}

            <div className="flex items-end gap-2.5">
              <div className="relative pointer-events-auto">
                <button
                  type="button"
                  onClick={() => {
                    setCompassDrawerOpen(false);
                    setLayersDrawerOpen((o) => !o);
                  }}
                  aria-expanded={layersDrawerOpen}
                  aria-label="展开底图与图层设置"
                  className={`w-[52px] h-[52px] rounded-xl overflow-hidden border-2 shadow-md transition-transform active:scale-95 flex flex-col justify-between relative cursor-pointer ${
                    layersDrawerOpen ? 'border-[#8c2d19]' : 'border-[#fcfaf6]'
                  }`}
                  style={{
                    background:
                      baseMap === 'vector'
                        ? 'linear-gradient(135deg, #faf6ec 0%, #e4d5b7 100%)'
                        : baseMap === 'swipe'
                          ? 'linear-gradient(90deg, #efe4ce 0%, #efe4ce 48%, #8c2d19 49%, #8c2d19 51%, #d6e6ef 52%, #d6e6ef 100%)'
                          : 'linear-gradient(135deg, #e4edf2 0%, #c8dce6 100%)',
                  }}
                >
                  <span className="self-end m-1 w-4 h-4 rounded-sm bg-[#fcfaf6]/90 text-[#1f1b16] flex items-center justify-center shadow-2xs">
                    <Layers className="w-2.5 h-2.5" />
                  </span>
                  <span className="w-full py-0.5 text-[10px] font-semibold text-center bg-[#1f1b16]/75 text-[#fcfaf6] tracking-wide">
                    图层
                  </span>
                </button>

                {/* Desktop Left-Edge Anchored Popover */}
                {layersDrawerOpen && (
                  <div className="hidden sm:block absolute left-0 bottom-[62px] w-[296px] max-h-[calc(100dvh-230px)] overflow-y-auto p-3.5 rounded-xl bg-[#fcfaf6] border border-[#cfc4b0] shadow-xl z-40">
                    {renderLayersPanelContent()}
                  </div>
                )}
              </div>

              {/* 比例尺收进 sm 以上；手机端由图层面板承载，沙盘四角尽量留白 */}
              <div
                className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 pb-1 text-[10.5px] font-data text-[#3b332a]"
                style={{
                  textShadow:
                    '0 0 3px #fcfaf6, 0 0 3px #fcfaf6, 1px 0 0 #fcfaf6, -1px 0 0 #fcfaf6',
                }}
              >
                <span
                  className="inline-block h-1.5 border-x border-b border-[#3b332a]"
                  style={{ width: `${scaleBar.widthPx}px` }}
                />
                <span>{scaleBar.label}</span>
              </div>

              {/* Google Map Tiles API 官方版权归属（仅在 Google 瓦片激活时展示，遵循服务条款） */}
              {isUsingGoogleTiles && (
                <div
                  title={googleAttribution}
                  className="pointer-events-none pb-1 max-w-[180px] sm:max-w-[240px] truncate text-[10px] font-data text-[#3b332a]"
                  style={{
                    textShadow:
                      '0 0 3px #fcfaf6, 0 0 3px #fcfaf6, 1px 0 0 #fcfaf6, -1px 0 0 #fcfaf6',
                  }}
                >
                  {googleAttribution}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Compact Bottom Sheet for Layers Drawer (< 640px) */}
          {layersDrawerOpen && (
            <div
              data-map-control="true"
              className="sm:hidden fixed inset-0 z-50 flex items-end bg-[#1f1b16]/35 backdrop-blur-[1px]"
              onClick={() => setLayersDrawerOpen(false)}
            >
              <div
                className="w-full max-h-[72dvh] overflow-y-auto bg-[#fcfaf6] rounded-t-2xl border-t border-[#cfc4b0] p-4 pb-safe shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-10 h-1 rounded-full bg-[#cfc4b0] mx-auto mb-3" />
                {renderLayersPanelContent()}
              </div>
            </div>
          )}

          {/* 剧场播映聚光暗角：播放态柔和压暗四周，突出中心运镜与行迹光带（纯装饰不拦点击） */}
          {layerMode === 'theater' && isAutoPlaying && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-15 transition-opacity duration-700"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(31,27,22,0) 42%, rgba(28,22,16,0.22) 82%, rgba(22,17,12,0.42) 100%)',
              }}
            />
          )}

          {/* ANCHOR 4 (BOTTOM-RIGHT THUMB ZONE): 极简直观操控组（GPS 定位 + 放大 / 缩小 / 复位视角），一步直达 */}
          <div
            data-map-control="true"
            data-corner-anchor="bottom-right"
            className="absolute right-3 bottom-3 z-25 flex flex-col items-end gap-1.5"
          >
            {/* Button 1: 手机 GPS 实景定位 */}
            <button
              type="button"
              onClick={handleToggleGpsLocation}
              className={`min-h-[42px] min-w-[42px] rounded-xl border shadow-sm flex items-center justify-center transition-colors active:scale-95 cursor-pointer ${
                gps.status === 'active'
                  ? 'bg-[#1a73e8] text-white border-[#1557b0]'
                  : gps.status === 'locating'
                    ? 'bg-[#e8f0fe] text-[#1a73e8] border-[#1a73e8]/50'
                    : 'bg-[#fcfaf6]/95 text-[#1f1b16] border-[#dfd7c8] hover:bg-[#ede7dc]'
              }`}
              aria-label="手机GPS实景定位"
              title="手机 GPS 实景定位（自动纠偏至高德 GCJ-02 坐标系）"
            >
              <Crosshair className="w-4 h-4" />
            </button>

            {/* Button 2-4: 放大 / 缩小 / 复位视角（去除普通用户无需使用的旋转与城门调试按钮） */}
            <div className="flex flex-col rounded-xl overflow-hidden border border-[#d6c9b4] bg-[#fcfaf6]/94 backdrop-blur-md shadow-[0_6px_20px_rgba(44,34,22,0.08)] divide-y divide-[#ebe3d5]">
              <button
                type="button"
                onClick={() => handleZoomStep(0.75)}
                className="min-h-[40px] min-w-[42px] hover:bg-[#ede7dc] text-[#1f1b16] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="放大地图"
                title="放大（Z>13自动加载船城矢量切片）"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomStep(-0.75)}
                className="min-h-[40px] min-w-[42px] hover:bg-[#ede7dc] text-[#1f1b16] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="缩小地图"
                title="缩小（Z<10仅显县域轮廓）"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="min-h-[40px] min-w-[42px] hover:bg-[#ede7dc] text-[#8c2d19] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="复位视角"
                title="复位当前专题默认视角"
              >
                <LocateFixed className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
