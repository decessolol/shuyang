/* 移动端沉浸断言：三档专注度 / Dock 折叠 / 抽屉吸附与手势 / 弹窗控件适配 / 氛围层 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const insp = read('src/components/SiteInspector.tsx');
const narr = read('src/components/NarrationPlayer.tsx');
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');
const css = read('src/index.css');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 精简双档密度（常规 full + 移动端全屏沉浸 immersive，移除易误触的 focus 档）=====
has('双档类型', app, "type ViewDensity = 'full' | 'immersive';");
has('密度状态', app, "useState<ViewDensity>('full')");
has('root data-density', app, 'data-density={viewDensity}');
has('immersive 隐 Dock', app, '{!isImmersive && (\n              <div className="shrink-0');
has('immersive 隐抽屉', app, '{!isImmersive && (\n            <SiteInspector');
no('已移除易误触的专注沙盘按钮', app, '专注沙盘 ⤢');

// ===== P0：Dock 折叠 + 抽屉吸附 + 手势 =====
has('Dock 折叠状态', app, 'const [dockCollapsed, setDockCollapsed]');
has('Dock 折叠把手', app, 'aria-expanded={!dockCollapsed}');
has('Dock 摘要', app, '`朝代：${currentEra.name}`');
has('低频工具收进辅助菜单', app, '<AuxToolsMenu compact />');
has('抽屉三档类型', insp, "type SheetSnap = 'peek' | 'half' | 'full';");
has('抽屉默认 peek', insp, "useState<SheetSnap>('peek')");
has('剧场默认 half', insp, "setSheetSnap(layerMode === 'theater' ? 'half' : 'peek')");
has('peek 高度', insp, "sheetSnap === 'peek' ? 'h-[30dvh]'");
has('half 高度', insp, "sheetSnap === 'half' ? 'h-[58dvh]'");
has('full 高度', insp, ": 'h-[86dvh]'");
has('下滑关闭手势', insp, 'if (delta > 60) {\n      onCloseMobile();');
has('上滑升档手势', insp, 'if (delta < -50)');
has('把手触控捕获', insp, 'e.currentTarget.setPointerCapture(e.pointerId)');
no('抽屉不再只有 max-h', insp, "'max-h-[86dvh]'");

// ===== P1：弹窗与控件适配 =====
has('语音导览底部抽屉', narr, 'h-[70dvh] lg:h-full');
has('语音抽屉圆角', narr, 'rounded-t-2xl lg:rounded-none');
has('比例尺手机隐藏', map, 'pointer-events-none hidden sm:inline-flex');
has('比例尺收进图层面板', map, '比例尺 · {scaleBar.label}');
has('点空白关驿道弹窗', map, 'setSelectedRouteWaypoint(null);');
has('点空白关业态弹窗', map, 'setSelectedCommercialZoneId(null);');
has('海报预览回沙盘', roots, '回沙盘');
has('回沙盘定位意图', roots, "layer: 'evolution',");

// ===== P2：氛围层 =====
has('地图暗角', map, 'inset 0 0 120px rgba(31,27,22,0.26)');
has('暗角仅沉浸档', map, '{(isFocus || isImmersive) && (');
has('reduced-motion 保留', css, '@media (prefers-reduced-motion: reduce)');

// ===== UX-01：八景下沉、长卷滑动切换、2D→3D 地标直达与返回键保护 =====
const gaz = read('src/components/GazetteerView.tsx');
const bajing = read('src/components/BajingScrollModal.tsx');
no('桌面与移动顶栏已移除八景快捷按钮', app, 'setBajingInitialId(null);\n              setBajingModalOpen(true);\n            }}\n            className="min-h-[36px]');
has('八景下沉归入县志人文次级标签', gaz, "{ id: 'bajing', label: '古沭八景' }");
no('八景折子已清理3D打卡误导文案', bajing, '请前往 3D 实景版');
has('沿革长卷绑定原生滑动切朝', app, 'onScroll={handleEraScroll}');
has('沿革长卷内嵌30镇街与古今四至切换', app, 'aria-label="沿革空间参照切换"');
has('档案栏支持2D地标直飞3D船城', insp, 'SITE_ID_TO_3D_LANDMARK[site.id]');
has('移动端返回键分层回退保护', app, 'window.addEventListener(\'popstate\', onPopState)');

const failed = checks.filter((c) => !c.ok);
console.log(`移动端沉浸断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
