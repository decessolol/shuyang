import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { BUILTIN_TOWNSHIPS_GEOJSON, UNIFIED_COUNTY_OUTER_RINGS } from '../src/data/shuyangTownshipsGeoJson';
import { REAL_TOWNSHIP_GEOMETRIES } from '../src/data/realTownshipBoundaries';
import { HISTORIC_ROUTES, MODERN_COUNTY_POLYGON } from '../src/data/shuyangData';
import { pointInPolygon } from '../src/utils/coordTransform';

let pass = 0;
let fail = 0;
const ok = (name: string, cond: boolean, extra = '') => {
  if (cond) {
    pass++;
    console.log('PASS', name, extra);
  } else {
    fail++;
    console.log('FAIL', name, extra);
  }
};

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8').replace(/\r\n/g, '\n');
const geoSource = read('src/data/realTownshipBoundaries.ts');
const collectionSource = read('src/data/shuyangTownshipsGeoJson.ts');
const rootsSource = read('src/components/RootsCardView.tsx');

const features = BUILTIN_TOWNSHIPS_GEOJSON.features;
ok('30 镇街要素齐全', features.length === 30, `${features.length}`);
ok('collection 标注真实边界', BUILTIN_TOWNSHIPS_GEOJSON.name.includes('真实行政边界'));
ok('数据源注释标明 GCJ-02', geoSource.includes('GCJ-02'));
ok('数据源注释标明 2021 区划', geoSource.includes('2021 年区划调整'));
ok('地图使用真实几何优先', collectionSource.includes('REAL_TOWNSHIP_GEOMETRIES[seed.name]'));
ok('算法仅作兜底', collectionSource.includes('仅作为某镇街缺失真实几何时的兜底'));
ok('打卡图不再宣称算法示意', !rootsSource.includes('镇街分区为算法示意'));

const realNames = Object.keys(REAL_TOWNSHIP_GEOMETRIES);
ok('真实几何覆盖 30 镇街', realNames.length === 30, `${realNames.length}`);
const missing = features.filter((f) => !REAL_TOWNSHIP_GEOMETRIES[f.properties.name]);
ok('全部镇街命中真实几何', missing.length === 0, missing.map((f) => f.properties.name).join(','));

const mustHave = ['龙庙镇', '章集街道', '西圩乡', '青伊湖镇', '桑墟镇', '沭城街道'];
const mustNotHave = ['东小店乡', '张圩乡', '周集乡', '官墩乡', '茆圩乡', '汤涧镇', '湖东镇', '北丁集乡', '万匹乡', '青伊湖农场', '沭阳经济开发区'];
mustHave.forEach((n) => ok(`保留现行镇街 ${n}`, realNames.includes(n)));
mustNotHave.forEach((n) => ok(`撤并旧名已归并 ${n}`, !realNames.includes(n)));

let pointCount = 0;
let minX = Infinity;
let maxX = -Infinity;
let minY = Infinity;
let maxY = -Infinity;
let multiCount = 0;
const allRings: [number, number][][] = [];
for (const f of features) {
  const g = f.geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  if (g.type === 'MultiPolygon') multiCount++;
  for (const poly of polys) {
    for (const ring of poly) {
      allRings.push(ring);
      for (const p of ring) {
        pointCount++;
        minX = Math.min(minX, p[0]);
        maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]);
        maxY = Math.max(maxY, p[1]);
      }
    }
  }
}
ok('真实边界顶点量级充分', pointCount > 8000, `${pointCount}`);
ok('存在 MultiPolygon 合并结果', multiCount > 0, `${multiCount}`);

const bx = MODERN_COUNTY_POLYGON.map((p) => p[0]);
const by = MODERN_COUNTY_POLYGON.map((p) => p[1]);
const countyMinX = Math.min(...bx);
const countyMaxX = Math.max(...bx);
const countyMinY = Math.min(...by);
const countyMaxY = Math.max(...by);
ok('西界与县界吻合', Math.abs(minX - countyMinX) < 0.002, `${minX} vs ${countyMinX}`);
ok('东界与县界吻合', Math.abs(maxX - countyMaxX) < 0.002, `${maxX} vs ${countyMaxX}`);
ok('南界与县界吻合', Math.abs(minY - countyMinY) < 0.002, `${minY} vs ${countyMinY}`);
ok('北界与县界吻合', Math.abs(maxY - countyMaxY) < 0.003, `${maxY} vs ${countyMaxY}`);

// 每个镇街的点都应落在县域包围盒内（GCJ-02 转换正确性硬校验）
const outside = features.filter((f) => {
  const g = f.geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.some((poly) =>
    poly.some((ring) =>
      ring.some((p) => p[0] < countyMinX - 0.003 || p[0] > countyMaxX + 0.003 || p[1] < countyMinY - 0.003 || p[1] > countyMaxY + 0.003),
    ),
  );
});
ok('无县外飞点（坐标转换正确）', outside.length === 0, outside.map((f) => f.properties.name).join(','));

// 同源县域外轮廓：顶点全部取自 30 镇街真实外边（0 偏差重合）
const mapSource = read('src/components/CartographicMap.tsx');
const allTownVertexSet = new Set<string>();
for (const ring of allRings) {
  for (const p of ring) allTownVertexSet.add(`${p[0].toFixed(5)},${p[1].toFixed(5)}`);
}
const unifiedPts = UNIFIED_COUNTY_OUTER_RINGS.flat();
const unifiedUnmatched = unifiedPts.filter((p) => !allTownVertexSet.has(`${p[0].toFixed(5)},${p[1].toFixed(5)}`));
ok('同源县界主环顶点充分', (UNIFIED_COUNTY_OUTER_RINGS[0]?.length ?? 0) > 1500, `${UNIFIED_COUNTY_OUTER_RINGS[0]?.length ?? 0}`);
ok('同源县界与30镇街外边0偏差重合', unifiedUnmatched.length === 0, `偏差点${unifiedUnmatched.length}`);
ok('地图使用同源县界外轮廓', mapSource.includes('UNIFIED_COUNTY_OUTER_RINGS'));
ok('镇街图层含置顶排序与evenodd防空格', mapSource.includes('fillRule="evenodd"') && mapSource.includes('视觉置顶序'));
ok('30镇街不再误将主城6街道淡出成空格', !mapSource.includes('精确街道面域层（subdistrictShapes）已在 ≥11.2 绘制'));

// 路线节点必须落在对应目标镇街真实多边形内（防止扎下花木带飘到庙头等错位）
const townIn = (coord: [number, number], townName: string): boolean => {
  const g = REAL_TOWNSHIP_GEOMETRIES[townName];
  if (!g) return false;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.some((poly) => {
    const outer = poly[0] as [number, number][];
    if (!pointInPolygon(coord, outer)) return false;
    for (let i = 1; i < poly.length; i++) {
      if (pointInPolygon(coord, poly[i] as [number, number][])) return false;
    }
    return true;
  });
};
const routeNodeChecks: Array<{ routeId: string; nodePrefix: string; expectTown: string }> = [
  { routeId: 'SY-Route-03', nodePrefix: '扎下花木带', expectTown: '扎下镇' },
  { routeId: 'SY-Route-01', nodePrefix: '阴平故城', expectTown: '潼阳镇' },
  { routeId: 'SY-Route-01', nodePrefix: '钱集古镇', expectTown: '钱集镇' },
  { routeId: 'SY-Route-05', nodePrefix: '阴平故城', expectTown: '潼阳镇' },
];
for (const { routeId, nodePrefix, expectTown } of routeNodeChecks) {
  const route = HISTORIC_ROUTES.find((r) => r.id === routeId);
  const wp = route?.waypoints.find((w) => w.node_name.startsWith(nodePrefix));
  ok(
    `路线节点落位正确 ${routeId} ${nodePrefix}→${expectTown}`,
    Boolean(wp && townIn(wp.coord, expectTown)),
    wp ? wp.coord.join(',') : 'missing',
  );
}

console.log(`\n结果: ${pass} PASS / ${fail} FAIL`);
if (fail > 0) process.exit(1);
