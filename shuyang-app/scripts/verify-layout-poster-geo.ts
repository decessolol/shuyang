/* 本轮断言：桌面档案栏左侧可收起 / 移动端双按钮与署名 / 海报去图鉴与 ● / 桑墟湖与淮沭新河地理修正 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const app = read('src/App.tsx');
const insp = read('src/components/SiteInspector.tsx');
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');
const map = read('src/components/CartographicMap.tsx');
const css = read('src/index.css');
const data = read('src/data/shuyangData.ts');
import {SHUYANG_RIVERS,LAKE_POLYGONS} from '../src/data/shuyangData';
import {pointInPolygon} from '../src/utils/coordTransform';

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// 1. 桌面档案栏移到左侧并可收起
has('档案栏 order-first 居左', insp, 'lg:order-first flex-col w-[390px]');
has('档案栏右边框（贴沙盘）', insp, 'border-r border-[#dfd7c8] overflow-hidden');
has('档案栏收起态窄条', insp, 'w-11 shrink-0 h-full bg-[#fcfaf6] border-r');
has('档案栏收起按钮', insp, '收起坐标史料档案面板');
has('档案栏展开按钮', insp, '展开坐标史料档案面板');
has('App 折叠 state', app, 'inspectorCollapsed');
has('App 传折叠 props', app, "desktopCollapsed={activeTab !== 'map' ? true : inspectorCollapsed}");
has('App 传折叠回调', app, 'onToggleDesktopCollapsed={() => {');
no('档案栏不再停靠右侧', insp, 'Docked Right Archival Inspector');

// 移动端和桌面共用预览。身份与署名内容另做穷举测试。
has('统一标题',roots,'家乡名片')
has('署名随机',roots,'随机署名')
has('清除署名',roots,'清空署名')
has('自动署名',roots,'恢复自动')
has('海报署名',roots,'s.signature')
has('到访成就',roots,'沭阳通')
has('画幅比例',roots,'aspect-ratio: 3/4')
has('足迹独立',roots,'CheckInMapSvg')
has('下载前可返回',roots,'返回修改')
has('高分辨率导出',roots,'1440 × 1920')
has('异地飞线',roots,'drawRemoteScale3dMap')
no('不公开定位坐标',roots,'formatAncientCoordLabel')

// 9. 地理修正：桑墟湖位置（西抵茆圩、东接青伊湖）、淮沭新河接湖
has('桑墟湖中心在茆圩—青伊湖之间', data, '[118.693, 34.297]');
has('桑墟湖东缘接青伊湖西缘', data, '[118.878, 34.352]');
no('桑墟湖旧偏北位置', map, 'project([118.818, 34.352])');
no('桑墟湖旧错误位置', map, 'project([118.858, 34.288])');
has('桑墟湖考据注释含茆圩', map, '西连茆圩');
has('桑墟湖按实测坐标定位注释', data, '横亘茆圩—桑墟—青伊湖之间');
has('洪泽湖东岸延至二河闸', data, '[118.88480, 33.34100]');
has('二河闸接湖注释', data, '使淮沭新河起点与湖面相接');
const channel=SHUYANG_RIVERS.find(r=>r.id==='river_qingyi_link')!;
const inside=(id:string,p:[number,number])=>pointInPolygon(p,LAKE_POLYGONS.find(l=>l.id===id)!.polygon);
checks.push({name:'两湖间通道首尾实落两湖示意范围',ok:inside('lake_sangxu',channel.source.coord)&&inside('lake_qingyi',channel.mouth.coord)});
checks.push({name:'湖间浸灌不标固定流向',ok:!channel.flowDirectional&&channel.dashed===true});
checks.push({name:'淮沭河由淮阴北上',ok:SHUYANG_RIVERS.some(r=>r.id==='river_huaishu'&&r.source.coord[1]<33.8&&r.mouth.coord[1]>34.13)});

// 11. 沙盘镇街默认描边移除（填色已区分，仅选中/悬停描边）
has('镇街默认无描边（含双轨足迹态）', map, "isHovered\n                              ? '#3e614e'\n                              : 'none'");
has('镇街描边宽度含选中/足迹/悬停', map, 'strokeWidth={isSelected ? 1.45 : isVisited || isExplored ? 1.1 : isHovered ? 1.1 : 0}');
no('镇街默认虚线描边已移除', map, "strokeDasharray={isSelected ? undefined : '2.5 2.5'}");

// 12. 商贸热力虚线移除 + 剧场虚箭头动画转场
no('商贸热力虚线描边移除', map, "strokeDasharray={isSelectedZone ? '7 4' : '5 5'}");
no('商贸热力边缘渐变定义移除', map, 'heatEdgePeak');
has('剧场虚线转场', map, 'className="story-transition-flow"');
has('剧场箭头 marker', map, 'markerMid="url(#storyArrow)"');
has('剧场箭头终点', map, 'markerEnd="url(#storyArrow)"');
no('剧场旧实线流光移除', map, 'className="route-flow-fast"');
has('剧场流光动画', css, '.story-transition-flow {');
has('剧场流光 dasharray', css, 'stroke-dasharray: 14 106;');

const failed = checks.filter((c) => !c.ok);
console.log(`布局/海报/地理断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.log('  ✗ ' + c.name));
process.exit(failed.length ? 1 : 0);
