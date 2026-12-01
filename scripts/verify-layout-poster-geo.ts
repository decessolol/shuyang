/* 本轮断言：桌面档案栏左侧可收起 / 移动端双按钮与署名 / 海报去图鉴与 ● / 桑墟湖与淮沭新河地理修正 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const app = read('src/App.tsx');
const insp = read('src/components/SiteInspector.tsx');
const roots = read('src/components/RootsCardView.tsx');
const map = read('src/components/CartographicMap.tsx');
const css = read('src/index.css');
const data = read('src/data/shuyangData.ts');
// 古水脉单独成块核验：旧坐标在青伊湖 polygon / 其他河道中本就合法，不能全文归零
const riverLinkBlock = data.slice(
  data.indexOf("id: 'river_qingyi_link'"),
  data.indexOf("id: 'river_chaimihe'"),
);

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
has('App 传折叠 props', app, 'desktopCollapsed={inspectorCollapsed}');
has('App 传折叠回调', app, 'onToggleDesktopCollapsed={() => setInspectorCollapsed((v) => !v)}');
no('档案栏不再停靠右侧', insp, 'Docked Right Archival Inspector');

// 2. header 文案精简
no('去掉两步引导文案', roots, '只需两步：定位记下');
has('保留逐镇定制文案', roots, '全县 30 个镇街 · 逐镇定制');
has('精简后说明', roots, '循历代建置，考一乡之源流。</p>');

// 3. 移动端三按钮紧凑布局（本轮压缩到一屏）
has('打卡图置顶固定区块', roots, '县域打卡图：置顶常驻');
has('打卡图标题标明真实界线口径', roots, '镇街边界依据 2021 年区划调整后的公开行政界线绘制，仅供游览参考');
has('定位按钮并入图例行', roots, 'aria-label="定位打卡"');
has('足迹独立按钮', roots, '足迹 {checkedInIds.length}/{allProfiles.length}');
no('足迹不再内嵌定位按钮', roots, 'role="link"\n                  tabIndex={0}');
has('足迹进度同行', roots, '足迹 {checkedInIds.length}/{allProfiles.length}');
has('更多区打卡图 ref', roots, 'ref={checkinMapRef}');
has('我的家乡展开按钮', roots, "onClick={() => setPickerOpen((v) => !v)}");
has('家乡按钮靠右缩小', roots, 'aria-label="展开家乡选择"');
has('家乡弹窗挂按钮下方', roots, 'absolute right-0 top-[calc(100%+6px)] z-50');
has('一键切到定位地', roots, '一键切到定位地');
has('家乡弹窗单一入口', roots, 'aria-label="展开家乡选择"');
// 本轮：移动端不渲染页面海报预览，仅桌面常驻
no('桌面常驻海报预览移除', roots, 'hidden lg:block lg:col-span-7');
no('移动端精简预览卡移除', roots, '移动端一屏：直接渲染精简名片卡');
no('点看完整海报大图移除', roots, '点看完整海报大图');
no('isMobile 状态移除', roots, 'const [isMobile');
// 本轮：家乡选择分层（常用置顶 + 3 列大字号）、生成即预览
has('家乡常用置顶', roots, 'const commonProfiles = useMemo(() => {');
has('常用镇街默认核心', roots, 'DEFAULT_COMMON_TOWN_IDS');
has('常用/其余分层标签', roots, '其余镇街</p>');
has('弹窗5列小按钮', roots, 'min-h-[30px] px-0.5 rounded border text-[10px]');
no('旧 5 列网格移除', roots, 'grid grid-cols-5 gap-1.5');
has('弹窗内一键切定位', roots, '一键切到定位地 · {allProfiles.find');
has('生成即预览', roots, '    handleOpenPreview();\n  };');
has('确认才下载', roots, 'const handleConfirmDownload = () => {');
no('桌面第一步卡移除', roots, '第一步 · 选家乡');
no('桌面打卡卡移除', roots, '第二步：打卡细条');

// 4. 署名自动生成 / 随机 / 清空 / 一行
has('署名三态 state', roots, 'const [signature, setSignature] = useState<string | null>(null)');
has('署名自动派生', roots, 'const effectiveSignature = signature === null ? autoSignature : signature');
has('本地署名规则', roots, '`${signBase(legacyActive && legacyName ? legacyName : town.name)}人`');
has('游子署名规则', roots, '`${signBase(hereLabel)}游子`');
has('访客署名规则', roots, '`${signBase(fromCityLabel)}客`');
has('署名随机按钮', roots, 'aria-label="随机署名"');
has('署名清空按钮', roots, 'aria-label="清空署名"');
has('署名浮动行输入', roots, 'relative min-w-0 flex-1');
has('清空压缩为内联图标', roots, 'absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6');
has('底行锁定浮动', roots, 'fixed inset-x-0 bottom-0 z-40 border-t border-[#dfd7c8]');
has('Canvas 用有效署名', roots, 'const hasSignature = Boolean(effectiveSignature.trim())');
no('桌面预览署名重复渲染已移除', roots, '{signLabel}：{effectiveSignature.trim()}');

// 5. 生成名片按钮文案
has('生成按钮精简放右侧', roots, '>\n            生成\n');
no('去掉生成并保存名片', roots, '生成并保存名片');

// 6. 海报去除图鉴与 ●
no('Canvas 无 ● 字符', roots, 'ctx.fillText(`● ${town.name}');
no('DOM 无 ● 字符', roots, '● {town.name}');
no('Canvas 无图鉴条', roots, 'const cellW = (w - 128');
no('无已集齐 X/30', roots, '已集齐 ${checkedInIds.length}');
no('无尚未打卡镇街', roots, '尚未打卡镇街');
has('Canvas 满 30 文案', roots, "ctx.fillText('已打卡沭阳县辖 30/30 镇街'");
has('DOM 满 30 文案', roots, '已打卡沭阳县辖 30/30 镇街');
has('满 30 条件判断', roots, "posterMode === 'local' && allCheckedIn");

// 7. 沙盘高亮按钮位置与文案
no('打卡图回沙盘按钮移除', roots, 'title={`在沙盘高亮 ${town.name}`}');
no('看沙盘浮动按钮移除', roots, '{mapTouched && (');
no('看沙盘右下角图标移除', roots, 'absolute right-1 bottom-1 w-7 h-7');
has('已打卡绿方块无框', roots, 'w-2.5 h-2.5 bg-[#256644]');
has('未打卡方块与地图同源', roots, 'bg-[#e8e2d6]');
has('已打卡方块与地图同源', roots, 'bg-[#256644]');
has('镇街介绍展示全历史', roots, "['春秋战国', town.chunqiu]");
has('回沙盘按钮替全屏', roots, 'aria-label="回沙盘"');
no('移除底部 sticky 条', roots, 'sticky bottom-0 z-20');

// 8. 打卡图对比加强
has('色板常量同源', roots, 'const CHECKED_FILL = ');
has('已打卡深色描边加粗', roots, 'strokeWidth={active ? 2.2 : checked ? 1.6');

// 9. 地理修正：桑墟湖位置（西抵茆圩、东接青伊湖）、淮沭新河接湖
has('桑墟湖中心在茆圩—青伊湖之间', data, '[118.693, 34.297]');
has('桑墟湖东缘接青伊湖西缘', data, '[118.878, 34.352]');
no('桑墟湖旧偏北位置', map, 'project([118.818, 34.352])');
no('桑墟湖旧错误位置', map, 'project([118.858, 34.288])');
has('桑墟湖考据注释含茆圩', map, '西连茆圩');
has('桑墟湖按实测坐标定位注释', data, '横亘茆圩—桑墟—青伊湖之间');
has('洪泽湖东岸延至二河闸', data, '[118.88480, 33.34100]');
has('二河闸接湖注释', data, '使淮沭新河起点与湖面相接');
has('淮沭新河源头考据更新', data, '湖面东岸已延至闸口');

// 10. 桑墟—青伊湖古水脉校正：从硕项湖一带移回桑墟湖—青伊湖之间
has('古水脉源头改为桑墟湖东缘', data, "name: '桑墟湖故址东缘'");
has('古水脉源头坐标接桑墟湖', data, 'coord: [118.880, 34.312]');
has('古水脉末端口改为青伊湖西缘', data, "name: '青伊湖古湖西缘'");
has('古水脉末端口坐标接青伊湖', data, 'coord: [118.925, 34.310]');
has('古水脉标注移到两湖之间', data, 'labelAt: [118.903, 34.311]');
has('古水脉考据含三镇实测', data, '118.822,34.310');
no('古水脉旧错误源头坐标', riverLinkBlock, '[119.03908, 34.18951]');
no('古水脉旧错误末端口坐标', riverLinkBlock, '[119.022, 34.242]');
no('古水脉旧错误标注坐标', riverLinkBlock, '[119.032, 34.222]');
has('交叉注记移到古水脉中点', data, 'at: [118.903, 34.311]');
no('交叉注记旧新沂河交点', data, '[119.03595, 34.20120]');
no('失效的跨代叠压旧文案', data, '桑墟—青伊湖古水脉 × 新沂河');
has('交叉注记改为古水道位置说明', data, '二者非同一水道、并不相交');

// 11. 沙盘镇街默认描边移除（填色已区分，仅选中/悬停描边）
has('镇街默认无描边（含双轨足迹态）', map, "isHovered\n                              ? '#3e614e'\n                              : 'none'");
has('镇街描边宽度含选中/足迹/悬停', map, 'strokeWidth={isSelected ? 1.45 : isVisited || isExplored ? 1.1 : isHovered ? 1.1 : 0}');
no('镇街默认虚线描边已移除', map, "strokeDasharray={isSelected ? undefined : '2.5 2.5'}");

// 12. 商贸热力虚线移除 + 剧场虚箭头动画转场
no('商贸热力虚线描边移除', map, "strokeDasharray={isSelectedZone ? '7 4' : '5 5'}");
no('商贸热力边缘渐变定义移除', map, 'heatEdgePeak');
has('剧场虚线转场', map, 'strokeDasharray="3 7"');
has('剧场箭头 marker', map, 'markerMid="url(#storyArrow)"');
has('剧场箭头终点', map, 'markerEnd="url(#storyArrow)"');
no('剧场旧实线流光移除', map, 'className="route-flow-fast"');
has('剧场流光动画', css, '.story-transition-flow {');
has('剧场流光 dasharray', css, 'stroke-dasharray: 14 106;');

const failed = checks.filter((c) => !c.ok);
console.log(`布局/海报/地理断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.log('  ✗ ' + c.name));
process.exit(failed.length ? 1 : 0);
