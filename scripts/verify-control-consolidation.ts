/* 控制入口收敛断言：切幕不弹抽屉 / 手动切幕停播映 / 导览四态 / 播映开关去重 */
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
const countOf = (text: string, needle: string) =>
  text.split(needle).length - 1;

// ===== 1. 切幕逻辑：Dock 保持沙盘视野，档案卡/pin 仍展开 =====
has('切幕入口带来源参数', app, 'const handleSelectStoryAct = (idx: number, fromDock = false)');
has('手动切幕停播映', app, 'if (isAutoPlaying) setIsAutoPlaying(false);');
has('非 Dock 切幕才展开档案', app, 'if (!fromDock) setMobileSheetOpen(true);');
has('Dock 上一幕传沙盘来源', app, 'handleSelectStoryAct(Math.max(0, storyActIndex - 1), true)');
has('Dock 下一幕传沙盘来源', app, 'storyActIndex + 1),\n                              true,');
has('上一幕 title 说明', app, 'title="切换上一幕（保持沙盘视野）"');
has('下一幕 title 说明', app, 'title="切换下一幕（保持沙盘视野）"');

// ===== 2. 导览状态四态：跟随与播映是两件事 =====
has('四态状态机', app, 'const guideState = autoFollow');
has('态一 自动导览', app, "label: '自动导览中'");
has('态二 跟随开启', app, "label: '跟随开启'");
has('态三 正在播放', app, "label: '正在播放'");
has('态四 手动浏览', app, "label: '手动浏览'");
has('Dock 只读状态徽标', app, '{guideState.label}');
has('Dock 说明 readOnly', app, 'title={guideState.hint}');
no('Dock 不再有重复跟随开关', app, '<NarrationFollowToggle className="shrink-0 !min-h-[34px] !px-2" />');
no('误导文案已清除', app, '解说跟随：点沙盘上的幕次坐标即播报本幕，播完自动进入下一幕');

// ===== 3. 解说跟随：只留顶栏 + 抽屉两处 =====
const topbarFollow = countOf(app, '<NarrationFollowToggle />') + countOf(app, '<NarrationFollowToggle compact />');
checks.push({ name: '顶栏响应式唯一权威开关（桌面+移动各一）', ok: topbarFollow === 2 });
no('抽屉内不再重复跟随开关', player, '<NarrationFollowToggle className="shrink-0" />');
has('抽屉改为静态引导文案', player, '解说跟随开关统一放在页面顶部（耳机图标）');
const mapFollow = countOf(map, 'NarrationFollowToggle');
checks.push({ name: '地图组件内无解说跟随开关', ok: mapFollow === 0 });
has('抽屉说明补充播放条件', player, '剧场按解说推进幕次');

// ===== 4. 播映控制：删除地图工具抽屉的第三处，术语统一 =====
no('地图工具抽屉无播映按钮', map, 'onClick={onToggleAutoPlay}');
no('地图无 onToggleAutoPlay prop 定义', map, 'onToggleAutoPlay: () => void;');
no('地图无旧「自动漫游」术语', map, "'自动漫游'");
no('地图无旧「播映剧场」术语', map, "'播映剧场'");
has('顶栏播映权威仍在', app, 'onClick={handleHeaderPrimaryAction}');
has('顶栏播映 title 说明同步', app, '全局播映开关：与剧场档案卡内的播放按钮同步');
has('档案卡播映就近入口', insp, 'onClick={onToggleAutoPlay}');
has('档案卡播映 title 说明同步', insp, '与顶部主按钮同步的播映开关');
no('档案卡无旧「自动漫游」术语', insp, "'自动漫游'");

// ===== 5. 保留此前闭环不被回归破坏 =====
has('顶栏主按钮播放文案', app, '<span>播放</span>');
has('顶栏主按钮暂停文案', app, '<span>暂停播放</span>');
has('档案卡播映文案', insp, "<span>{isAutoPlaying ? '暂停播放' : '播放'}</span>");
has('低频工具收进辅助菜单', app, '<AuxToolsMenu />');
has('低频工具移动也收进辅助菜单', app, '<AuxToolsMenu compact />');
has('PWA 不再散落顶栏与 Dock', app, 'PWA 安装 / 语音导览 / 长辈模式已收进「辅助」菜单');

// ===== 6. 按钮精简：入口去重 + 收纳折叠 =====
const aux = read('src/components/AuxToolsMenu.tsx');
has('辅助菜单组件存在', aux, 'export const AuxToolsMenu');
has('辅助菜单含语音导览', aux, '<NarrationLauncher inMenu />');
has('辅助菜单含长辈模式', aux, '<AccessibilityToggle inMenu />');
has('辅助菜单含安装应用', aux, '<PWAInstallButton inMenu />');
has('辅助菜单点外部关闭', aux, '!rootRef.current.contains(event.target as Node)');
no('地图内无船城切片重复开关', map, '明清船城矢量切片');
no('档案栏无上下幕重复箭头', insp, '<span>上一幕</span>');
no('档案栏无退出卷帘按钮', insp, "'退出卷帘'");
no('Dock 无恢复古今卷帘', app, '恢复古今卷帘');
no('Dock 无商贸时期重复切换', app, 'aria-label="商贸繁华历史时期"');
no('右栏两个返回按钮已合并', app, '聚焦舆图 ⤢');
has('右栏保留单一回舆图', app, '回舆图 ⤢');
has('镇街索引默认收起', insp, '镇街索引 · 全县');
has('图层抽屉分区收起', map, '2. 行政区划与三层色系 ▾');
has('说明长句转 title', app, 'title="左右滑动切换朝代，滑到两端可加速翻页"');

const failed = checks.filter((c) => !c.ok);
console.log(`控制入口收敛断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
