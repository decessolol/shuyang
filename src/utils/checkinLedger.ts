const STORAGE_KEY = 'shuyang_checkin_ledger_v1';
/** 到访打卡（GPS 现场定位）点亮集合：成就只认这一套 */
const VISITED_KEY = 'shuyang_checked_in_towns';
/** 浏览足迹（沙盘点选/定位）：与到访彻底分开，不计次数、不触成就 */
const EXPLORED_KEY = 'shuyang_explored_towns';
const CHANGE_EVENT = 'shuyang-checkin-change';

/** gps/amap 为到访来源；explore 仅表示远程浏览，不代表到过现场 */
export type CheckinSource = 'gps' | 'amap' | 'explore';

export interface CheckinEvent {
  townshipId: string;
  at: number;
  source: CheckinSource;
}

interface Ledger {
  version: 1;
  events: CheckinEvent[];
}

function isLedger(value: unknown): value is Ledger {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Ledger>;
  return candidate.version === 1 && Array.isArray(candidate.events);
}

function isSource(value: unknown): value is CheckinSource {
  return value === 'gps' || value === 'amap' || value === 'explore';
}

function notify(): void {
  try {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* SSR / 非浏览器环境忽略 */
  }
}

function readLedger(): Ledger {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, events: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!isLedger(parsed)) return { version: 1, events: [] };
    return {
      version: 1,
      events: parsed.events.filter(
        (event): event is CheckinEvent =>
          typeof event?.townshipId === 'string' &&
          typeof event?.at === 'number' &&
          Number.isFinite(event.at) &&
          isSource(event?.source),
      ),
    };
  } catch {
    return { version: 1, events: [] };
  }
}

function writeLedger(events: CheckinEvent[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, events }));
  } catch {
    /* 隐私模式下写入失败不影响打卡主流程 */
  }
}

function readSet(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeSet(key: string, ids: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* 隐私模式下写入失败不影响打卡主流程 */
  }
}

/** 同一镇街同一天只记一次，避免重复点击把次数刷高 */
export function recordCheckin(townshipId: string, source: CheckinSource = 'gps'): CheckinEvent[] {
  const ledger = readLedger();
  const today = new Date().toDateString();
  const alreadyToday = ledger.events.some(
    (event) => event.townshipId === townshipId && new Date(event.at).toDateString() === today,
  );
  if (!alreadyToday) {
    ledger.events.push({ townshipId, at: Date.now(), source });
    writeLedger(ledger.events);
    notify();
  }
  return ledger.events;
}

/** 本机到访点亮次数：浏览足迹（explore）不计入 */
export function getTownCheckinCount(townshipId: string): number {
  return readLedger().events.filter(
    (event) => event.townshipId === townshipId && event.source !== 'explore',
  ).length;
}

/** 到访点亮集合（GPS）：UI 已打卡填充与「沭阳通」成就的唯一依据 */
export function getVisitedIds(): string[] {
  return readSet(VISITED_KEY);
}

/** 浏览足迹集合（沙盘点选/定位）：与到访分开，不影响成就 */
export function getExploredIds(): string[] {
  return readSet(EXPLORED_KEY);
}

/** 到访打卡统一入口：写点亮集合 + 事件账本，供寻根名片页与地图共用 */
export function commitCheckin(townshipId: string): void {
  const visited = getVisitedIds();
  const isNew = !visited.includes(townshipId);
  if (isNew) writeSet(VISITED_KEY, [...visited, townshipId]);
  recordCheckin(townshipId, 'gps');
  if (isNew) notify();
}

/** 沙盘浏览足迹：只记 townshipId，不进账本、不计次数、不触成就 */
export function recordExploration(townshipId: string): void {
  const explored = getExploredIds();
  if (explored.includes(townshipId)) return;
  writeSet(EXPLORED_KEY, [...explored, townshipId]);
  notify();
}

/** 跨组件订阅打卡/足迹变更（storage 事件在同窗口不触发，故用自定义事件） */
export function subscribeCheckins(cb: () => void): () => void {
  try {
    window.addEventListener(CHANGE_EVENT, cb);
    return () => window.removeEventListener(CHANGE_EVENT, cb);
  } catch {
    return () => undefined;
  }
}
