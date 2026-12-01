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
has('helper 清河流源流', map, 'setSelectedRiverId(null);\n    setAnecdoteSiteId(null);');
has('源头点击走互斥', map, 'const willOpen = selectedRiverId !== river.id;\n                      clearMapCards();');
has('交叉点击走互斥', map, 'const willOpen = selectedCrossingId !== mark.id;\n                clearMapCards();');
has('驿道点击走互斥', map, 'clearMapCards();\n                        setSelectedRouteWaypoint(nodeKey);');
has('空白点击走互斥', map, '// 点地图空白处关闭局部信息弹窗，避免卡片长期悬停遮挡沙盘\n    clearMapCards();');

// ===== 2. 抽屉与浮层二选一 =====
has('地图接收抽屉开合态', map, 'mobileSheetOpen?: boolean;');
has('地图接收浮层回调', map, 'onOpenMapCard?: () => void;');
has('抽屉打开收浮层', map, 'if (mobileSheetOpen) clearMapCards();');
has('浮层打开收抽屉', map, 'setSelectedRiverId(river.id);\n                        onOpenMapCard?.();');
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

// ===== 5. 播映术语统一 + 顶栏精简 =====
has('顶栏统一播放', app, '<span>播放</span>');
has('顶栏统一暂停', app, '<span>暂停播放</span>');
has('档案卡统一播放', insp, "<span>{isAutoPlaying ? '暂停播放' : '播放'}</span>");
no('顶栏无重复 PWA 安装', app, '<NarrationLauncher />\n          <NarrationFollowToggle />\n          <AccessibilityToggle />\n          <PWAInstallButton />');
no('无沿革漫游旧术语', app, '沿革漫游');
no('无自动漫游旧术语', insp, "'自动漫游'");

// 解说跟随只需顶栏两处；抽屉那份已收起，低频工具合并到辅助菜单
has('桌面顶栏解说跟随', app, '<NarrationFollowToggle />');
has('移动顶栏解说跟随', app, '<NarrationFollowToggle compact />');
no('抽屉内解说跟随已移除', player, '<NarrationFollowToggle className="shrink-0" />');
has('低频工具合并为辅助菜单', app, '<AuxToolsMenu />');

const failed = checks.filter((c) => !c.ok);
console.log(`角色驱动界面优化断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
