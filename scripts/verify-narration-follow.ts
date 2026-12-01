/* 解说跟随断言：全局开关 / 按 id 播放 / 沙盘自动播报 / 剧场音频驱动切幕 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const player = read('src/components/NarrationPlayer.tsx');
const core = read('src/utils/narrationPlayer.ts');
const insp = read('src/components/SiteInspector.tsx');
const manifest = read('src/data/narrationManifest.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 内核：全局开关与按 id 播放 =====
has('状态含 autoFollow', core, 'autoFollow: boolean;');
has('初始关闭', core, '{ playing: false, currentId: null, autoFollow: false }');
has('开关 setter', core, 'export function setAutoFollow(on: boolean): void {');
has('按 id 播放', core, 'export function playNarrationById(id: string): boolean {');
has('找不到条目返回 false', core, 'if (!item) return false;');
has('播完订阅', core, 'export function subscribeNarrationEnded(');
has('播完带 finishedId', core, 'endedListeners.forEach((listener) => listener(finishedId));');
has('跟随重播从头开始', core, 'element.currentTime = 0;');
has('emit 保留开关字段', core, 'emit({ ...state, autoFollow: on });');

// ===== 入口：顶栏 / 剧场 Dock / 导览抽屉 =====
has('开关组件', player, 'export const NarrationFollowToggle');
has('桌面顶栏入口', app, '<NarrationFollowToggle />');
has('移动顶栏入口', app, '<NarrationFollowToggle compact />');
has('剧场 Dock 只读状态', app, '{guideState.label}');
no('抽屉内不再重复开关', player, '<NarrationFollowToggle className="shrink-0" />');
has('抽屉说明指向顶栏', player, '解说跟随开关统一放在页面顶部');
has('开关 aria', player, "aria-label={state.autoFollow ? '关闭解说跟随' : '开启解说跟随'}");

// ===== 沙盘点击自动播报 =====
has('自动播报入口', app, 'const autoSpeak = useCallback((id: string, force = false) => {');
has('跟随才播报（乡镇可强制）', app, 'if (!force && !getNarrationState().autoFollow) return;');
has('遗址 marker', app, 'autoSpeak(`site_${site.id}`);');
has('按 id 选遗址', app, 'autoSpeak(`site_${site.id}`);');
has('镇街面域点选即播', app, 'autoSpeak(`township_${feature.properties.id}`, true);');
has('乡镇播报绕过跟随开关', app, 'if (!force && !getNarrationState().autoFollow) return;');
has('乡镇强制播报形参', app, 'const autoSpeak = useCallback((id: string, force = false) => {');
has('剧场幕次 pin', app, 'autoSpeak(`story_${activeStoryline.id}_${act.id}`);');
has('商贸片区 pin', app, 'autoSpeak(`zone_${zoneId}_${prosperityEraId}`)');
has('地图回传 zone id', map, 'onSelectCommercialZone?.(zone.id);');
has('App 接收 zone id', app, 'onSelectCommercialZone={handleSelectCommercialZone}');
has('取消选中不播报', map, 'if (selecting) onSelectCommercialZone?.(zone.id);');

// ===== 剧场：音频驱动切幕，不再硬切 =====
has('定时器让位解说', app, '// 解说跟随时由音频播完事件推进；定时器硬切会把解说拦腰截断');
has('跟随禁用定时器', app, 'if (autoFollow) return;');
has('订阅播完事件', app, 'subscribeNarrationEnded((finishedId) => {');
has('剧场幕校验', app, 'startsWith(`story_${storylineId}_`)');
has('剧场切下一幕', app, 'setStoryActIndex((prev) => (prev + 1) % activeStoryline.acts.length);');
has('沿革切下朝代', app, "startsWith('era_')");
has('切后播报当前条', app, 'playNarrationById(key);');
has('同条不重播', app, 'if (current.playing && current.currentId === key) return;');
has('跟随播报不暂停播映', app, 'const isFollowNarration =');
has('跟随判定剧场', app, "currentId?.startsWith(`story_${storylineId}_`)");
has('跟随判定沿革', app, "currentId?.startsWith('era_')");

// ===== 朗读同步上移到 App =====
has('App 层同步', app, 'const narrationActiveRef = useRef(false);');
has('跟随态来自全局 store', app, 'const { autoFollow, playing: narrationPlaying } = useNarrationState();');
no('档案面板不再持有同步', insp, 'onSpeechStart?.()');
no('档案面板无旧 props', insp, 'onSpeechStart?: () => void;');
no('App 不再传旧 props', app, 'onSpeechStart={handleSpeechStart}');

// ===== 音频清单确实覆盖各类图标 =====
const count = (prefix: string) =>
  (manifest.match(new RegExp(`"id": "${prefix}[^"]*"`, 'g')) || []).length;
checks.push({ name: '遗址解说条目 ≥ 40', ok: count('site_') >= 40 });
checks.push({ name: '镇街解说条目 = 30', ok: count('township_') === 30 });
checks.push({ name: '剧场幕解说条目 = 16', ok: count('story_story_') === 16 });
checks.push({ name: '商贸片区解说条目 = 24', ok: count('zone_') === 24 });
checks.push({ name: '朝代解说条目 ≥ 17', ok: count('era_') >= 17 });

const failed = checks.filter((c) => !c.ok);
console.log(`解说跟随断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
