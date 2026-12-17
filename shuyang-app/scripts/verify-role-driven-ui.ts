/* 10 角色走查驱动界面优化断言：浮层互斥 / 抽屉与浮层二选一 / 关闭热区统一 / 课堂模式清除 / 术语统一 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) =>
  readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const insp = read('src/components/SiteInspector.tsx');
const player = read('src/components/NarrationPlayer.tsx');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 1. 卡片弹窗逻辑：一次只看一张 =====
has('统一清空 helper', map, 'const clearMapCards = useCallback(() => {');
has('helper 清驿道节点', map, 'setSelectedRouteWaypoint(null);\n    setSelectedCrossingId(null);');
has('helper 清河流源流', map, 'setSelectedRiverId(null);\n    setSelectedRiverAnchor(null);\n    setAnecdoteSiteId(null);');
has('源头点击走互斥', map, 'const willOpen = selectedRiverId !== riverId;\n      clearMapCards();');
has('交叉点击走互斥', map, 'const willOpen = selectedCrossingId !== mark.id;\n                clearMapCards();');
has('驿道点击走互斥', map, 'clearMapCards();\n                        setSelectedRouteWaypoint(nodeKey);');
has('空白点击走互斥', map, '// 点地图空白处关闭局部信息弹窗，避免卡片长期悬停遮挡沙盘\n    clearMapCards();');

// ===== 2. 抽屉与浮层二选一 =====
has('地图接收抽屉开合态', map, 'mobileSheetOpen?: boolean;');
has('地图接收浮层回调', map, 'onOpenMapCard?: () => void;');
has('抽屉打开收浮层', map, 'if (mobileSheetOpen) clearMapCards();');
has('浮层打开收抽屉', map, 'setSelectedRiverId(riverId);\n        onOpenMapCard?.();');
has('App 传抽屉态', app, 'mobileSheetOpen={mobileSheetOpen}');
has('App 传浮层回调', app, 'onOpenMapCard={() => setMobileSheetOpen(false)}');

// ===== 3. 关闭按钮热区统一 36px =====
const close36 = (map.match(/min-h-\[36px\] min-w-\[36px\] -mr-1 -mt-1/g) || []).length;
checks.push({ name: '五张浮层关闭热区统一为 36px', ok: close36 >= 5 });
no('无残留 28px 关闭热区', map, 'w-7 h-7 -mr-1 -mt-1');

// ===== 4. 课堂模式残留清除 =====
no('档案卡无课堂模式 state', insp, 'const [classroomMode');
no('档案卡无课堂模式按钮', insp, 'classroomMode');
no('档案卡无课堂模式文案', insp, '退出课堂');

// ===== 5. 播映术语统一 + 顶栏极简（右上角仅保留辅助菜单）=====
has('剧场 Dock 统一播放术语', app, "<span>{isAutoPlaying ? '暂停播映' : '播映全剧'}</span>");
has('档案卡统一播放', insp, "<span>{isAutoPlaying ? '暂停播映' : '启幕播映'}</span>");
no('顶栏已去掉全局播放大按钮', app, 'handleHeaderPrimaryAction');
no('顶栏无重复 PWA 安装', app, '<NarrationLauncher />\n          <NarrationFollowToggle />\n          <AccessibilityToggle />\n          <PWAInstallButton />');
no('无沿革漫游旧术语', app, '沿革漫游');
no('无自动漫游旧术语', insp, "'自动漫游'");

// 解说跟随与低频工具统一收纳进辅助菜单，顶栏只留单一辅助入口
const aux = read('src/components/AuxToolsMenu.tsx');
has('辅助菜单收纳解说跟随', aux, '<NarrationFollowToggle inMenu />');
no('顶栏不再常驻解说跟随', app, '<NarrationFollowToggle');
no('抽屉内解说跟随已移除', player, '<NarrationFollowToggle className="shrink-0" />');
has('低频工具合并为辅助菜单', app, '<AuxToolsMenu />');

const failed = checks.filter((c) => !c.ok);
console.log(`角色驱动界面优化断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
