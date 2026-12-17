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
has('非 Dock 切幕在桌面端展开档案', app, "if (!fromDock && typeof window !== 'undefined' && window.innerWidth >= 1024) {\n      setMobileSheetOpen(true);");
has('Dock 上一幕传沙盘来源', app, 'handleSelectStoryAct(Math.max(0, storyActIndex - 1), true)');
has('Dock 下一幕传沙盘来源', app, 'storyActIndex + 1),\n                              true,');
has('上一幕 title 说明', app, 'title="切换上一幕（保持沙盘视野）"');
has('下一幕 title 说明', app, 'title="切换下一幕（保持沙盘视野）"');

// ===== 2. 剧场播映就近收敛到剧场控制条，不再在顶栏或 Dock 堆叠冗余状态 =====
no('顶栏不再有右上角全局播放主按钮', app, 'handleHeaderPrimaryAction');
no('Dock 不再有不可点静态状态胶囊', app, '{guideState.label}');
no('Dock 不再有重复跟随开关', app, '<NarrationFollowToggle className="shrink-0 !min-h-[34px] !px-2" />');
no('误导文案已清除', app, '解说跟随：点沙盘上的幕次坐标即播报本幕，播完自动进入下一幕');
has('剧场 Dock 就近提供播映开关', app, "aria-label={isAutoPlaying ? '暂停播放剧场' : '播放剧场'}");

// ===== 3. 解说跟随：统一收纳进「辅助」菜单 =====
const aux = read('src/components/AuxToolsMenu.tsx');
has('解说跟随收纳进辅助菜单', aux, '<NarrationFollowToggle inMenu />');
no('顶栏不再单独常驻解说跟随按钮', app, '<NarrationFollowToggle');
no('抽屉内不再重复跟随开关', player, '<NarrationFollowToggle className="shrink-0" />');
has('抽屉引导指向辅助菜单', player, '解说跟随开关已收纳至右上角「辅助」菜单');
const mapFollow = countOf(map, 'NarrationFollowToggle');
checks.push({ name: '地图组件内无解说跟随开关', ok: mapFollow === 0 });
has('抽屉说明补充播放条件', player, '剧场按解说推进幕次');

// ===== 4. 播映控制：仅留剧场控制条与剧场档案卡两处就近入口，术语统一 =====
no('地图工具抽屉无播映按钮', map, 'onClick={onToggleAutoPlay}');
no('地图无 onToggleAutoPlay prop 定义', map, 'onToggleAutoPlay: () => void;');
no('地图无旧「自动漫游」术语', map, "'自动漫游'");
no('地图无旧「播映剧场」术语', map, "'播映剧场'");
has('档案卡播映就近入口', insp, 'onClick={onToggleAutoPlay}');
has('档案卡播映 title 说明同步', insp, '与剧场控制条同步的播映开关');
no('档案卡无旧「自动漫游」术语', insp, "'自动漫游'");

// ===== 5. 保留此前闭环不被回归破坏 =====
has('剧场 Dock 播放文案', app, "<span>{isAutoPlaying ? '暂停播映' : '播映全剧'}</span>");
has('档案卡播映文案', insp, "<span>{isAutoPlaying ? '暂停播映' : '启幕播映'}</span>");
has('低频工具收进辅助菜单', app, '<AuxToolsMenu />');
has('低频工具移动也收进辅助菜单', app, '<AuxToolsMenu compact />');
has('辅助工具组件已引入', app, "import { AuxToolsMenu } from './components/AuxToolsMenu';");

// ===== 6. 按钮精简：入口去重 + 收纳折叠 =====
has('辅助菜单组件存在', aux, 'export const AuxToolsMenu');
has('辅助菜单含语音导览', aux, '<NarrationLauncher inMenu />');
has('辅助菜单含长辈模式', aux, '<AccessibilityToggle inMenu />');
has('辅助菜单含安装应用', aux, '<PWAInstallButton inMenu />');
has('辅助菜单点外部关闭', aux, '!rootRef.current.contains(event.target as Node)');
no('地图内无船城切片重复开关', map, '明清船城矢量切片');
no('档案栏无上下幕重复箭头', insp, '<span>上一幕</span>');
no('档案栏无退出卷帘按钮', insp, "'退出卷帘'");
no('Dock 无恢复古今卷帘', app, '恢复古今卷帘');
no('Dock 无回朝代轴重复入口', app, '回朝代轴');
no('Dock 无商贸时期重复切换', app, 'aria-label="商贸繁华历史时期"');
no('右栏不再使用回舆图/展开面板双状态', app, 'panelCollapsed');
has('右栏保留简洁关闭按钮', app, 'aria-label="关闭右侧面板，回到舆图"');
no('地图右下角已移除旋转校准调试按钮', map, '开启旋转与城门校准模式');
has('地图右下角保留一步直达复位视角', map, 'aria-label="复位视角"');
has('镇街索引默认收起', insp, '镇街索引 · 全县');
has('图层抽屉精简行政边界', map, '2. 行政边界');
has('说明长句转 title', app, 'title="左右滑动切换朝代，滑到两端可加速翻页"');

const failed = checks.filter((c) => !c.ok);
console.log(`控制入口收敛断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
