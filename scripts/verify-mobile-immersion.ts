/* 移动端沉浸断言：三档专注度 / Dock 折叠 / 抽屉吸附与手势 / 弹窗控件适配 / 氛围层 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const insp = read('src/components/SiteInspector.tsx');
const narr = read('src/components/NarrationPlayer.tsx');
const roots = read('src/components/RootsCardView.tsx');
const css = read('src/index.css');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 三档专注度 =====
has('三档类型', app, "type ViewDensity = 'full' | 'focus' | 'immersive';");
has('专注度状态', app, "useState<ViewDensity>('full')");
has('focus 派生', app, "const isFocus = viewDensity === 'focus';");
has('root data-density', app, 'data-density={viewDensity}');
has('切换 focus', app, 'const handleToggleFocus = useCallback');
has('focus 隐 Dock', app, '{!isImmersive && !isFocus && (');
has('focus 隐抽屉', app, '{!isImmersive && !isFocus && (\n            <SiteInspector');
has('顶栏 focus 毛玻璃', app, "isFocus ? 'bg-[#fcfaf6]/80 backdrop-blur-sm' : 'bg-[#fcfaf6]'");
has('底栏 idle 淡出', app, "${chromeIdle ? 'opacity-0 pointer-events-none' : 'opacity-100'}");
has('idle 唤醒监听', app, "window.addEventListener('pointerdown', wake)");
has('退出专注入口', app, '退出专注');
has('地图 isFocus prop', map, 'isFocus = false,');
has('地图接收 isFocus', app, 'isFocus={isFocus}');

// ===== P0：Dock 折叠 + 抽屉吸附 + 手势 =====
has('Dock 折叠状态', app, 'const [dockCollapsed, setDockCollapsed]');
has('Dock 折叠把手', app, 'aria-expanded={!dockCollapsed}');
has('Dock 摘要', app, '`朝代：${currentEra.name}`');
has('专注入口在 Dock', app, '专注沙盘 ⤢');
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
has('海报预览回沙盘', roots, '                回沙盘');
has('回沙盘定位意图', roots, "layer: 'territory',");

// ===== P2：氛围层 =====
has('剧场播映自动 focus', app, 'densityBeforeAutoPlayRef.current = viewDensity');
has('播映前档位记忆', app, 'const densityBeforeAutoPlayRef');
has('地图暗角', map, 'inset 0 0 120px rgba(31,27,22,0.26)');
has('暗角仅专注档', map, '{(isFocus || isImmersive) && (');
has('适老专注档不放大', css, "html.a11y-large .app-shell[data-density='focus']");
has('reduced-motion 保留', css, '@media (prefers-reduced-motion: reduce)');

const failed = checks.filter((c) => !c.ok);
console.log(`移动端沉浸断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
