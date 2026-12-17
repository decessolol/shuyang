import { ABOLISHED_TOWNSHIPS_POST1949 as former, type AbolishedTownship } from '../data/canonicalFacts';
import { SHUYANG_30_TOWNSHIP_SEEDS as towns } from '../data/shuyangTownshipsGeoJson';
import { haversineKm, formatKm, type CityCoord } from '../data/cityCoords';
export { towns, former };
export const templates = ['故乡长卷', '山河籍贯', '岁月乡愁'] as const;
export type Style = (typeof templates)[number];
export type Town = (typeof towns)[number];
export type Local = { town: Town; old?: AbolishedTownship; village?: string };
export type Home = Local | { old: AbolishedTownship; town?: undefined; village?: undefined } | CityCoord;
export type Here = Town | CityCoord | null;
export const byId = (id?: string | null) => towns.find((t) => t.id === id);
export function townPosterName(full: string): string {
  return full.replace(/(街道|镇|乡|农场)$/, '');
}
export type PosterMode = 'local' | 'homecomer' | 'visitor';

export const POSTER_COPY = {
  local: {
    eyebrow: '乡土名片',
    subtitle: '一纸收尽沭阳沿革',
    stamp: '沭阳之印',
    signLabel: '我是',
    file: '足迹名片',
    alt: '寻根',
    modeLabel: '足迹 · 本地',
  },
  homecomer: {
    eyebrow: '乡土名片',
    subtitle: '隔山隔水，乡音未改',
    stamp: '沭水归心',
    signLabel: '我是',
    file: '游子名片',
    alt: '游子',
    modeLabel: '游子 · 归心',
  },
  visitor: {
    eyebrow: '风物探索名片',
    subtitle: '循着水脉与古道，读懂一座城',
    stamp: '问俗沭阳',
    signLabel: '我是',
    file: '访客名片',
    alt: '访客',
    modeLabel: '访客 · 探索',
  },
} as const;
export function isMobileDevice(nav: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'>) {
  return (
    /Android|iPhone|iPad|iPod|HarmonyOS|Windows Phone/i.test(nav.userAgent) ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)
  );
}
export const short = townPosterName;
const inCounty = (s: string) => (s.startsWith('沭阳') || s === '沭城' ? s : '沭阳' + s);
export function localName(h: Exclude<Home, CityCoord>) {
  return (
    h.village ||
    (h.old ? (h.old.kind === 'split' ? '老' + h.old.name : short(h.old.name)) : short(h.town!.name))
  );
}
export function derive(home: Home, here: Here, hideHere = false, hideDistance = false) {
  const outside = 'lng' in home;
  if (outside && (!here || 'lng' in here))
    return {
      blocked: true as const,
      reason: here
        ? '家乡和所在地都在沭阳之外。请核对两处地点，至少一处在沭阳才能制作名片。'
        : '来自外地？请先在「我在」中选择你所在的沭阳镇街。',
    };
  const current = here && 'center' in here ? here : undefined;
  const away = here && 'lng' in here ? here : undefined;
  const town = outside ? (hideHere ? undefined : current) : home.town;
  const old = outside ? undefined : home.old;
  const mode: PosterMode = outside ? 'visitor' : away ? 'homecomer' : 'local';
  const name = outside ? (hideHere ? '沭阳' : short(current!.name)) : localName(home);
  const origin = outside ? home.name : name;
  const remote = outside ? home : away;
  const localHere = current ? short(current.name) : '';
  const line = outside
    ? hideHere
      ? '我来自' + origin + '，在沭阳作客'
      : '我在' + inCounty(localHere) + '，来自' + origin
    : !here || hideHere
      ? '我的家乡，' + inCounty(name)
      : away
        ? '我在' + away.name + '，来自' + inCounty(name)
        : !old && !home.village && current?.id === town?.id
          ? '我在' + localHere + '，我回家了'
          : '我在' + localHere + '，来自' + name;
  const signature = origin + (outside ? '客' : away ? '游子' : '人');
  const from = hideHere ? undefined : remote;
  const km =
    from &&
    town &&
    !from.approx &&
    !hideDistance &&
    (from.province || from.id.includes('_') || from.region === '中国港澳台地区')
      ? haversineKm([from.lng, from.lat], town.center)
      : null;
  const relation = old
    ? town
      ? (old.kind === 'split' ? '所选今地 · ' : old.name === '环城乡' ? '今址参考 · ' : '今属沭阳县') +
        town.name
      : '原名保留 · 今属多个街道'
    : !outside && home.village
      ? '今地参考 · ' + town?.name
      : '';
  return {
    blocked: false as const,
    town,
    mode,
    old,
    name,
    origin,
    line,
    signature,
    from,
    relation,
    km,
    distance: km === null ? '' : '直线' + formatKm(km),
    localHere: hideHere || !current || town?.id === current.id || !town ? undefined : current,
  };
}
// 交接链接只用白名单内的公开镇街和模板，不带个人资料、参数或定位。
export function transferUrl(base: string, id: string | undefined, style: Style) {
  const url = new URL(base);
  url.search = '';
  url.username = '';
  url.password = '';
  url.hash =
    'read/roots/' +
    (byId(id)?.id ?? '') +
    '/' +
    (style === '山河籍贯' ? 'map' : style === '岁月乡愁' ? 'photo' : 'art');
  return url.href;
}
export type Card = Extract<ReturnType<typeof derive>, { blocked: false }>;
