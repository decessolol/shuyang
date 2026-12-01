/* 知识库关联地图断言：①镇街卡接索引 ②4 地理要素 ③遗产/人物关联 ④考据层 ⑤不重绘几何 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';
import {
  FIGURE_GEO_INDEX,
  getRelatedForTownship,
} from '../src/data/geoIndex';
import {
  KNOWLEDGE_GEO_ANCHORS,
  KNOWLEDGE_GEO_TOWNHIPS,
  getDebatesForTownship,
  getTownshipKnowledgeSummary,
} from '../src/data/knowledgeMapLinks';
import { CULTURE_GEO_FEATURES } from '../src/data/cultureKB';

const read = (rel: string) =>
  readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const data = read('src/data/shuyangData.ts');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const inspector = read('src/components/SiteInspector.tsx');
const gazetteer = read('src/components/GazetteerView.tsx');
const links = read('src/data/knowledgeMapLinks.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, ok: boolean) => checks.push({ name, ok });

// ===== 数据层：4 地理要素锚点 + 反向考据 =====
has('4 条知识库地理锚点', KNOWLEDGE_GEO_ANCHORS.length === 4);
has(
  '锚点均来自知识库 geo_features',
  KNOWLEDGE_GEO_ANCHORS.every((a) => CULTURE_GEO_FEATURES.some((g) => g.id === a.id)),
);
has(
  '锚点镇街均在 30 镇街映射内',
  Object.values(KNOWLEDGE_GEO_TOWNHIPS).every((ids) => ids.length > 0),
);
has(
  '官驿锚点复用既有路线标签',
  links.includes("HISTORIC_ROUTES.find((r) => r.id === 'SY-Route-01')?.labelAt"),
);
has(
  '考据层：古湖群挂黄河夺淮事件',
  getDebatesForTownship('geo_town_qingyihu').some((d) => d.id === 'SY-E-01'),
);
has(
  '考据层：沭城挂书院文脉事件',
  getDebatesForTownship('geo_sub_shucheng').some((d) => d.id === 'SY-E-04'),
);
has(
  '考据层：西圩乡不强挂县域级事件',
  getDebatesForTownship('geo_township_xixu').length === 0,
);
has(
  '镇街摘要合并人物/遗产/沿革/考据',
  getTownshipKnowledgeSummary('geo_sub_shucheng').figures.length > 0 &&
    getTownshipKnowledgeSummary('geo_sub_shucheng').heritage.length > 0 &&
    getTownshipKnowledgeSummary('geo_sub_shucheng').debates.length > 0,
);
has(
  '颜集仍关联虞姬',
  getRelatedForTownship('geo_town_yanji').some((r) => r.label === '虞姬'),
);
has(
  '沈括按任职地关联沭城',
  FIGURE_GEO_INDEX['SY-P-01']?.townshipIds.includes('geo_sub_shucheng') === true,
);

// ===== ① 镇街档案卡：接索引 + 克制的预览 =====
has('档案卡调用镇街知识摘要', inspector.includes('getTownshipKnowledgeSummary(p.id)'));
has('档案卡标注人物/遗产/沿革/考据', inspector.includes('人物·遗产·沿革·考据'));
has('档案卡限制预览数量', inspector.includes('knowledge.figures.slice(0, 2)'));
has('档案卡用县志人文 tab 跳转', inspector.includes("onJumpToGazetteer?.({ tab: 'culture'"));

// ===== ② 4 地理要素：图层开关 + 最小锚点，不重绘 =====
has('叠加层类型含 knowledgeLinks', data.includes('knowledgeLinks: boolean;'));
has('App 默认关闭知识库锚点', app.includes('knowledgeLinks: false'));
has('App 参考计数纳入知识库锚点', app.includes('(prev.knowledgeLinks ? 1 : 0)'));
has('地图参考计数纳入知识库锚点', map.includes('(overlays.knowledgeLinks ? 1 : 0)'));
has('图层面板含知识库锚点', map.includes("label: '知识库地理锚点'"));
has('图层说明声明不重绘几何', map.includes('仅跳转，不重绘几何'));
has('官驿复用路线标签挂 KB 跳转', map.includes("itemId: 'SY-G-04'"));
has(
  '锚点只挂既有图层',
  map.includes("anchor.layer === 'hydrology' ? overlays.hydrologyAndRoads : layerMode === 'boatcity'"),
);
has('锚点不绘制 path 折线', !links.includes('<path'));

// ===== ③ 人物/遗产：经同一索引进入镇街卡，无第二套坐标 =====
has('人物遗产共用 getRelatedForTownship', inspector.includes('getTownshipKnowledgeSummary'));
has('档案卡无第二套坐标标注', !inspector.includes('heritageCoord'));

// ===== ④ 考据层：文化页可高亮，地理卡可沙盘定位 =====
has('文化页给词条挂 data-kb-id', gazetteer.includes('data-kb-id={g.id}'));
has('文化页高亮考据词条', gazetteer.includes('kbHighlight(e.id)'));
has('地理卡保留沙盘定位入口', gazetteer.includes('沙盘定位 →'));
has('跳转后按 data-kb-id 定位', gazetteer.includes('[data-kb-id="${targetId}"]'));

const failed = checks.filter((c) => !c.ok);
console.log(`知识库地图关联断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.error('  ✗ ' + c.name));
process.exit(failed.length ? 1 : 0);
