/* 双轨足迹断言：到访(GPS)与考据(沙盘浏览)隔离 / 三态配色 / 订阅联动 / 成就只认到访 */
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8').replace(/\r\n/g, '\n');
const ledger = read('src/utils/checkinLedger.ts');
const app = read('src/App.tsx');
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');
const map = read('src/components/CartographicMap.tsx');

const checks: { name: string; ok: boolean }[] = [];
const has = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: text.includes(needle) });
const no = (name: string, text: string, needle: string) =>
  checks.push({ name, ok: !text.includes(needle) });

// ===== 1. 数据层：两套存储 + explore 来源 + 类型守卫 =====
has('到访点亮集合独立', ledger, "const VISITED_KEY = 'shuyang_checked_in_towns';");
has('考据集合独立', ledger, "const EXPLORED_KEY = 'shuyang_explored_towns';");
has('explore 来源声明', ledger, "'gps' | 'amap' | 'explore'");
has('类型守卫放行 explore', ledger, "value === 'gps' || value === 'amap' || value === 'explore'");
has('到访计数排除 explore', ledger, "event.source !== 'explore'");
has('到访统一入口写到访集合', ledger, 'writeSet(VISITED_KEY, [...visited, townshipId])');
has('到访统一入口记账本', ledger, "recordCheckin(townshipId, 'gps')");
has('考据只写集合不记账本', ledger, 'writeSet(EXPLORED_KEY, [...explored, townshipId])');
no('考据入口不写账本', ledger, "recordCheckin(townshipId, 'explore')");
has('考据入口去重', ledger, 'if (explored.includes(townshipId)) return;');
has('自定义事件订阅', ledger, "window.addEventListener(CHANGE_EVENT, cb)");

// ===== 2. 触发层：App 点选/定位记考据，遗址不记 =====
has('点镇街记考据', app, 'recordExploration(feature.properties.id);');
has('定位跳镇街记考据', app, 'recordExploration(matched.properties.id);');
has('App 订阅足迹变更', app, 'subscribeCheckins(');
has('App 持有到访集合', app, 'const [visitedIds, setVisitedIds] = useState<string[]>(() => getVisitedIds());');
has('App 持有考据集合', app, 'const [exploredIds, setExploredIds] = useState<string[]>(() => getExploredIds());');
has('地图接收双轨集合', app, 'visitedIds={visitedIds}');
has('地图接收考据集合', app, 'exploredIds={exploredIds}');

// ===== 3. 沙盘联动填色：到访实心绿 / 考据浅绿 / 选中朱砂优先 =====
has('沙盘声明双轨 props', map, 'exploredIds: string[];');
has('沙盘到访集合 memo', map, 'const visitedSet = useMemo(() => new Set(visitedIds)');
has('沙盘考据集合排除到访', map, 'new Set(exploredIds.filter((id) => !visitedIds.includes(id)))');
has('沙盘到访填实心绿', map, "isVisited ? '#256644'");
has('沙盘考据填浅绿', map, "isExplored ? '#7fae8c'");
has('沙盘选中朱砂描边优先', map, "isSelected\n                        ? '#8c2d19'");

// ===== 4. 名片打卡图已移除「已考据」内容，保留打卡与足迹 =====
has('名片订阅足迹变更', roots, 'subscribeCheckins(');
has('名片到访 state 走统一读取', roots, 'useState<string[]>(() => getVisitedIds())');
no('名片不再读取考据状态', roots, 'getExploredIds');
no('名片打卡图不再接收考据集合', roots, 'exploredIds');
has('已打卡填深绿常量', roots, "const CHECKED_FILL = '#256644';");
has('未点亮常量', roots, "const UNCHECKED_FILL = '#e8e2d6';");
has('打卡图双态着色', roots, 'checked ? CHECKED_FILL : UNCHECKED_FILL');
no('名片图例不含已考据', roots, '已考据');
has('足迹行只保留到访数', roots, '足迹 {visited.length}/{towns.length}');
has('GPS 打卡走统一入口', roots, 'commitCheckin(target.townshipId);');

// ===== 5. 成就口径：满 30 仍只认到访 =====
has('成就只认到访集合', roots, 'visited.length >= towns.length');
no('成就不混入考据数', roots, 'allCheckedIn = exploredIds');
has('满 30 文案仍是到访口径', roots, "沭阳通 · 足迹三十镇街");

const failed = checks.filter((c) => !c.ok);
console.log(`双轨足迹断言 ${checks.length - failed.length}/${checks.length} 通过`);
failed.forEach((c) => console.error('  ✗ ' + c.name));
process.exit(failed.length ? 1 : 0);
