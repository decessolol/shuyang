/* 本轮断言：古今四至短虚线示意 / 名片足迹独立+异乡距离 / 家乡分层 / 生成即预览 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) =>
  readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const map = read('src/components/CartographicMap.tsx');
const roots = read('src/components/RootsCardView.tsx');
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
has('四至南界六塘河', map, "siteId: 'lm_qianji_liuji', dir: '南界'");
has('南界虚线起点对齐河线', map, "from: [118.70, 33.96], to: [118.70, 33.88]");
has('南界界标坐标对齐河线', data, 'coord: [118.70, 33.96]');
has('四至线段投影 useMemo', map, 'territoryTickPaths = useMemo');
has('四至短虚线描边', map, 'strokeDasharray="4 4"');
no('历史闭合轮廓路径变量移除', map, 'historicalTerritoryPath');
no('地图不再导入历史闭合多边形', map, 'HISTORICAL_TERRITORY_POLYGON');
has('图例说明非闭合边界', map, '非闭合边界');
no('图例旧点虚线文案移除', map, '浅褐点虚线：康熙/民国历史四至');
// 界标点仍强制显示，可点选考据
has('界标强制显示保留', map, 'layerMode === \'territory\' && TERRITORY_SITE_IDS.includes(siteId)');
has('界标点位数据仍在', data, "lm_jianlingshan: {");
has('南界数据仍在', data, "lm_qianji_liuji: {");

// ===== 2. 打卡：定位只读 GPS，不给手选；足迹独立；异乡显示距离 =====
has('定位仅 GPS', roots, 'navigator.geolocation.getCurrentPosition');
no('无手选定位入口', roots, '手选定位');
no('无手填地标输入', roots, 'placeholder="手选');
has('足迹与图例同行', roots, '足迹 {checkedInIds.length}/{allProfiles.length} · 考据 {exploredIds.length}/{allProfiles.length}');
has('足迹计数', roots, '足迹 {checkedInIds.length}/{allProfiles.length} · 考据 {exploredIds.length}/{allProfiles.length}');
has('游子显示距离（DOM）', roots, 'distanceKm !== null ? formatKm(distanceKm) : \'距离待补\'');
has('异乡地图距离标签随题跋带下移', roots, 'ctx.fillText(distanceText, dtx, distanceY)');
has('Canvas 异乡距离', roots, "const distanceText = distanceKm !== null ? formatKm(distanceKm) : '距离待补'");
// 本轮：海报起讫/距离说明文字行移除
no('Canvas 无起讫说明行', roots, 'ctx.fillText(`${fromCityLabel} → 江苏省沭阳县${town.name} · 直线估算`');
no('DOM 无起讫说明行', roots, '{fromCityLabel} → 江苏省沭阳县{town.name}');
no('DOM 无城市中心距离说明', roots, '· 城市中心 → 镇街 · 直线估算');

// ===== 3. 家乡选择分层：常用置顶 + 搜索 + 3 列大字号 + 一键切定位提首行 =====
has('默认常用镇街', roots, 'const DEFAULT_COMMON_TOWN_IDS = [');
has('常用派生排序', roots, 'const commonProfiles = useMemo');
has('定位/打卡/当前选择优先', roots, 'locTownId,\n      ...checkedInIds,\n      selectedId,');
has('常用最多 6 个', roots, '.slice(0, 6)');
has('其余镇街过滤', roots, 'const remainingProfiles = filteredProfiles.filter');
has('筛选态切换', roots, 'const hasTownFilter =');
has('弹窗5列网格', roots, 'grid grid-cols-5 gap-1');
has('缩小热区', roots, 'min-h-[30px] px-0.5 rounded border text-[10px]');
has('搜索框保留', roots, 'aria-label="搜索家乡"');
has('一键切定位在弹窗内', roots, '一键切到定位地 · {allProfiles.find');

// ===== 4. 生成时预览：不直接落盘，确认才下载 =====
has('生成按钮精简文案', roots, '>\n            生成\n');
has('生成调用预览', roots, '    handleOpenPreview();\n  };');
no('生成不再直接下载', roots, "setToast('名片已保存，可到下载目录查看')");
has('预览弹窗', roots, 'aria-label="名片海报预览"');
has('返回修改按钮', roots, '返回修改');
has('下载按钮精简', roots, "downloaded ? '已下载' : '下载'");

// ===== 5. 桑墟湖多边形化（与青伊湖同款边界）=====
has('桑墟湖加入湖泊多边形表', data, "id: 'lake_sangxu'");
has('桑墟湖 ancient_pair 同青伊湖', data, "name: '桑墟湖（古 · 青伊湖之源）'");
has('桑墟湖多边形西缘茆圩', data, '[118.693, 34.297]');
has('桑墟湖多边形东缘接青伊湖', data, '[118.878, 34.352]');
has('桑墟湖多边形点数与青伊湖同量级', data, "lakeEvolution: 'ancient_pair'");
has('地图不再画桑墟湖椭圆', map, '桑墟湖故址已并入 LAKE_POLYGONS');
no('椭圆绘制移除', map, '<ellipse');
has('桑墟湖年代副标注', map, 'lake.id === \'lake_sangxu\'');

// ===== 6. 北六塘河：只画境内段约39km =====
has('河名标注境内段', data, "name: '北六塘河（县境内段 · 古南界水标）'");
has('境内段约39km 考据', data, '沭阳境内约 39 公里');
has('干流58.8km 考据', data, '干流全长 58.8 公里');
has('源头钱集入境', data, "name: '县西南钱集一带（淮沭边境入境）'");
has('尾闾沂涛新沟', data, "name: '县东南沂涛新沟（入灌南方向）'");
no('旧59km贴界注释移除', data, '河线全程贴合高德县界南缘');

// ===== 7. 寻根板块移动端压缩：页面预览仅桌面 =====
no('桌面常驻预览移除', roots, '{/* 桌面端常驻海报预览');
no('移动端预览卡移除', roots, '{isMobile ? (');
no('isMobile 状态移除', roots, 'const [isMobile');
has('县域打卡图置顶常驻', roots, '县域打卡图：置顶常驻');
has('定位与图例同行', roots, 'narration-inline-btn w-6 h-6 shrink-0 rounded border border-[#b5935b]');
no('打卡图看沙盘按钮移除', roots, '看沙盘');

const failed = checks.filter((c) => !c.ok);
console.log(`四界与名片流程断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.error('  ✗ ' + c.name));
process.exit(failed.length ? 1 : 0);
