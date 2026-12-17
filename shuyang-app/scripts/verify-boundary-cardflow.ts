/* 本轮断言：古今四至短虚线示意 / 名片足迹独立+异乡距离 / 家乡分层 / 生成即预览 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) =>
  readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const map = read('src/components/CartographicMap.tsx');
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');
const data = read('src/data/shuyangData.ts');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 1. 四界：短虚线示意，无闭合轮廓 =====
has('四至短虚线常量表', map, 'const TERRITORY_BOUNDARY_TICKS:');
has('四至西界建陵山', map, "siteId: 'lm_jianlingshan', dir: '西界'");
has('四至北界安峰山', map, "siteId: 'lm_anfengshan', dir: '北界'");
has('四至东界高沟', map, "siteId: 'lm_gaogou', dir: '东界'");
has('分期南界按年代取线',map,'southAt(showTerritoryBounds?boundaryYear:effectiveYearLimit)');
has('南界按同一投影绘制开放线段',map,"south.path.map(p=>project(p).join(' '))");
no('清除旧南界假锚点',map,'from: [118.70, 33.96]');
has('四至线段投影 useMemo', map, 'territoryTickPaths = useMemo');
has('四至短虚线描边', map, 'strokeDasharray="4 4"');
no('历史闭合轮廓路径变量移除', map, 'historicalTerritoryPath');
no('地图不再导入历史闭合多边形', map, 'HISTORICAL_TERRITORY_POLYGON');
has('图例说明非闭合边界', map, '非闭合边界');
no('图例旧点虚线文案移除', map, '浅褐点虚线：康熙/民国历史四至');
// 界标点仍强制显示，并入治所沿革「古今四至」边界切换
has('界标强制显示保留', map, 'showTerritoryBounds && TERRITORY_SITE_IDS.includes(siteId)');
has('四至并入治所沿革', map, "layerMode === 'evolution' && adminAreaMode === 'boundaries'");
has('界标点位数据仍在', data, "lm_jianlingshan: {");
has('南界数据仍在', data, "lm_qianji_liuji: {");

has('定位入口',roots,'navigator.geolocation.getCurrentPosition')
has('定位精度限制',roots,'accuracy > 100')
has('边界容差',roots,'distance <= 100')
has('手动选择',roots,'我在其他地方')
has('足迹独立',roots,'我的足迹')
has('常用镇街',roots,'常用镇街')
has('地名搜索',roots,'搜索家乡')
has('旧地名提示',roots,'sharedMatch(word)')
has('详情阅读',roots,'reading.passage')
has('直线距离',roots,'formatKm(km)')
has('同源预览',roots,'render(preview.current, sheet)')
has('高清绘图',roots,'render(canvas, sheet, true)')
has('确认再下载',roots,'saveFile(exported.file)')
no('无跳过定位后生成',roots,'pendingPreview')

// ===== 5. 桑墟湖多边形化（与青伊湖同款边界）=====
has('桑墟湖加入湖泊多边形表', data, "id: 'lake_sangxu'");
has('桑墟湖 ancient_pair 同青伊湖', data, "name: '桑墟湖（古 · 青伊湖之源）'");
has('桑墟湖多边形西缘茆圩', data, '[118.693, 34.297]');
has('桑墟湖多边形东缘接青伊湖', data, '[118.878, 34.352]');
has('桑墟湖多边形点数与青伊湖同量级', data, "lakeEvolution: 'ancient_pair'");
has('地图不再画桑墟湖椭圆', map, '桑墟湖故址已并入 LAKE_POLYGONS');
no('椭圆绘制移除', map, '<ellipse');
has('桑墟湖年代副标注', map, 'lake.id === \'lake_sangxu\'');

// ===== 6. 南界资料分期 =====
has('民国曲界',data,'民国南界 · 刘集至钱集');
has('康熙志河界',data,'康熙志南界 · 北六塘河');
no('清除错误境内统计',data,'沭阳境内约 39 公里');

has('手机保存',roots,'保存到手机')
has('桌面二维码',roots,'扫码到手机制作')
has('移动端按钮隔离',roots,'mobile && exported')
has('保存函数独立校验',read('src/utils/posterShare.ts'),'!isMobileDevice(navigator)')

const failed = checks.filter((c) => !c.ok);
console.log(`四界与名片流程断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.error('  ✗ ' + c.name));
process.exit(failed.length ? 1 : 0);
