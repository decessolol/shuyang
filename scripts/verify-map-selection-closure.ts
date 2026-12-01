/* 沙盘点选闭环断言：幕次/片区 App 闭环、驿道与水系注记文本卡（标注无配音） */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const insp = read('src/components/SiteInspector.tsx');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 核心闭环 1：剧场幕次移动端自动展开档案 =====
has('幕次处理函数', app, 'const handleSelectStoryAct = (idx: number, fromDock = false) => {');
has('幕次非 Dock 才展开档案', app, 'if (!fromDock) setMobileSheetOpen(true);');
has('幕次展开sheet', app, 'setMobileSheetOpen(true);\n    const act = activeStoryline.acts[idx]');

// ===== 核心闭环 2：商贸片区 App 选中态 =====
has('片区处理函数', app, 'const handleSelectCommercialZone = (zoneId: string) => {');
has('片区选中态', app, 'const [selectedCommercialZoneId, setSelectedCommercialZoneId] = useState<string | null>(null)');
has('片区传参给地图', app, 'onSelectCommercialZone={handleSelectCommercialZone}');
has('片区传参给档案', app, 'selectedCommercialZoneId={selectedCommercialZoneId}');
has('档案高亮选中片区', insp, 'zone.id === selectedCommercialZoneId');
has('片区档案置顶', insp, 'Number(b.id === selectedCommercialZoneId) - Number(a.id === selectedCommercialZoneId)');

// ===== 有文本元素：驿道途经点 + 水系交叉注记，明确标注无配音 =====
has('途经点无配音标注', map, '此节点仅有文本考据，暂无预生成解说配音');
has('交叉注记选中态', map, 'const [selectedCrossingId, setSelectedCrossingId] = useState<string | null>(null)');
has('交叉注记可点击', map, "style={{ pointerEvents: 'auto', cursor: 'pointer' }}");
has('交叉注记信息卡', map, '水系交叉注记信息卡');
has('交叉注记无配音标注', map, '此注记仅有文本考据，暂无预生成解说配音');
has('空白点击关闭交叉卡', map, 'setSelectedCrossingId(null);');

const failed = checks.filter((c) => !c.ok);
console.log(`沙盘点选闭环断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
