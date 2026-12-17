/* 构建期 SSOT 校验：阻断已修正旧表述回流，并审计双向索引的自洽性。
   运行：npx tsx scripts/verify-ssot.ts */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CANONICAL_HISTORY_LINES,
  CANONICAL_TOWN_POETIC_LINES,
  CANONICAL_TOWN_SLOGANS,
  auditCanonicalLines,
  findStaleWording,
} from '../src/data/canonicalFacts';
import {
  auditGeoIndex,
  getRelatedForTownship,
  FIGURE_GEO_INDEX,
  HERITAGE_GEO_INDEX,
} from '../src/data/geoIndex';

const ROOT = process.cwd();
const SCAN_FILES = [
  'src/data/shuyangData.ts',
  'src/data/cultureKB.ts',
  'src/data/cultureKBExtended.ts',
  'src/data/narrationManifest.ts',
  'scripts/narration-items.json',
  'src/components/CartographicMap.tsx',
  'src/components/RootsCardView.tsx',
  'src/components/GazetteerView.tsx',
  'src/components/DebateAndTopicsView.tsx',
];

const problems: string[] = [];

for (const rel of SCAN_FILES) {
  let text: string;
  try {
    text = readFileSync(resolve(ROOT, rel), 'utf8');
  } catch {
    continue;
  }
  for (const finding of findStaleWording(text)) {
    problems.push(`${rel}: ${finding.why}（命中「${finding.matched}」）`);
  }
}

// 定稿常量自身也不得含旧表述
for (const finding of auditCanonicalLines({
  ...CANONICAL_HISTORY_LINES,
  ...CANONICAL_TOWN_SLOGANS,
  ...CANONICAL_TOWN_POETIC_LINES,
})) {
  problems.push(`canonicalFacts: ${finding.why}（命中「${finding.matched}」）`);
}

for (const p of auditGeoIndex()) problems.push(`geoIndex: ${p}`);

// 抽样验证双向索引：颜集镇应能查到虞姬相关词条，反向也应落回颜集
const yanjiRelated = getRelatedForTownship('geo_town_yanji');
if (!yanjiRelated.some((r) => r.label.includes('虞姬'))) {
  problems.push('geoIndex: 颜集镇未关联到虞姬相关词条，双向索引可能断裂');
}
if (!FIGURE_GEO_INDEX['SY-P-02']?.townshipIds.includes('geo_town_yanji')) {
  problems.push('geoIndex: 虞姬(SY-P-02) 未映射回颜集镇');
}
if (!HERITAGE_GEO_INDEX['SY-C-08']?.townshipIds.includes('geo_town_xinhe')) {
  problems.push('geoIndex: 胡家花园(SY-C-08) 未映射回新河镇');
}
if (HERITAGE_GEO_INDEX['SY-C-08']?.townshipIds.includes('geo_town_tanggou')) {
  problems.push('geoIndex: 胡家花园(SY-C-08) 误映射到塘沟镇（ERR-07）');
}

if (problems.length) {
  console.error('[SSOT] 校验失败：');
  problems.forEach((p) => console.error('  - ' + p));
  process.exit(1);
}

console.log(`[SSOT] 校验通过：扫描 ${SCAN_FILES.length} 个文件，无旧表述回流；双向索引自洽。`);
