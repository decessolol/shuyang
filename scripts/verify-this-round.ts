/* 本轮改动断言：图层默认 / 水向动画 / 剧场弹窗 / 时间点转场 / 海报优化 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const app = read('src/App.tsx');
const map = read('src/components/CartographicMap.tsx');
const insp = read('src/components/SiteInspector.tsx');
const css = read('src/index.css');
const story = read('src/data/storyTheaterData.ts');
const roots = read('src/components/RootsCardView.tsx');
const narr = JSON.parse(read('scripts/narration-items.json'));
const runtimeNarration = read('src/data/narrationManifest.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// 1. 今沭城街道默认不显示
has('默认关闭 modernOverlayCompare', app, 'modernOverlayCompare: false');
no('默认不再 true', app.slice(app.indexOf('boatCityToggles'), app.indexOf('boatCityToggles') + 320), 'modernOverlayCompare: true');

// 2. 水系流向动画
has('水向 CSS keyframes', css, '@keyframes water-flow-dash');
has('水向 class', css, '.water-flow {');
has('reduced-motion 降级', css, '@media (prefers-reduced-motion: reduce)');
has('水向开关 state', map, 'useState(true)' /* loose; refined below */);
has('水向开关文案', map, '水向呈现');
has('河道光带 class', map, 'className={`water-flow ${');
has('水向配色表', map, 'WATER_FLOW_COLORS');

// 3. 移动端剧场弹窗
// 剧场高度已升级为 peek/half/full 三档吸附，由 verify-mobile-immersion.ts 完整覆盖
has('剧场弹窗确定高度', insp, "sheetSnap === 'peek' ? 'h-[30dvh]'");
has('剧场弹窗 58dvh', insp, 'h-[58dvh]');
has('剧场弹窗 86dvh', insp, 'h-[86dvh]');
has('内容 flex min-h-0', insp, 'flex-1 min-h-0 overflow-hidden flex flex-col');
has('剧场正文 min-h-0', insp, 'flex-1 min-h-0 overflow-y-auto p-5 space-y-4');
no('不再仅 max-h 46dvh', insp, 'max-h-[46dvh]');

// 4. 时间点逻辑与转场
no('移除静态连线 progressCoords', map, 'activeStoryProgressCoords');
no('移除静态 dashed route polyline', map, 'strokeDasharray="6 6"');
has('仅播映时动画转场', map, 'isAutoPlaying && (\n              <g style={{ pointerEvents: \'none\' }}>');
has('幕次坐标转场', map, 'activeStoryline.acts.map((a) => getEffectiveActCoord(a))');
// daoshuzhengyi 年份顺序：1953 竣工(act3) 在 1958 配套(act4) 之前
const dash = story.slice(story.indexOf("id: 'story_daoshuzhengyi'"));
const i1953 = dash.indexOf("1953年全线竣工");
const i1958 = dash.indexOf('1958—1960年代配套');
checks.push({ name: '导沭整沂幕次年份递增', ok: i1953 > -1 && i1958 > -1 && i1953 < i1958 });
const a3 = narr.find((x: any) => x.id === 'story_story_daoshuzhengyi_ds_act_3');
const a4 = narr.find((x: any) => x.id === 'story_story_daoshuzhengyi_ds_act_4');
checks.push({ name: '旁白 ds_act_3 = 第三幕 1953', ok: a3 && a3.title.includes('第三幕') && a3.text.includes('1953') });
checks.push({ name: '旁白 ds_act_4 = 第四幕 1958', ok: a4 && a4.title.includes('第四幕') && a4.text.includes('1958') });
checks.push({
  name: '运行时旁白清单含导沭整沂四幕',
  ok: ['1', '2', '3', '4'].every((n) => runtimeNarration.includes(`story_story_daoshuzhengyi_ds_act_${n}`)),
});

// 5. 海报优化
// 本轮：桌面常驻预览移除，生成后统一走预览弹窗；县域图只在导出 Canvas 渲染
no('桌面常驻预览移除', roots, '县域全域高亮：等比例放大铺底');
no('桌面 CountyHighlightSvg 使用移除', roots, '<CountyHighlightSvg');
has('导出 Canvas 县域高亮', roots, 'drawCountyHighlight(ctx, town.townshipId');
// 本轮调整：海报不再展示 0/30 图鉴进度条与「尚未打卡镇街」，满 30 才显示达成文案
no('海报无图鉴进度条', roots, '30 格图鉴进度');
no('导出海报无进度条', roots, 'const cellW = (w - 128 - gap * (allProfiles.length - 1))');
has('满 30 达成文案（Canvas）', roots, "ctx.fillText('已打卡沭阳县辖 30/30 镇街'");
has('满 30 达成文案（DOM）', roots, '已打卡沭阳县辖 30/30 镇街');

const failed = checks.filter((c) => !c.ok);
console.log(`本轮断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
