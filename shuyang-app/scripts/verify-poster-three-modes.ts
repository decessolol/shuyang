// 原来的源码快照固定了跨镇错配和跳过定位入口。用真实的身份推导、匹配和渲染输入验证。
import assert from 'node:assert/strict';
import {
  derive,
  towns,
  short,
  former,
  byId,
  POSTER_COPY,
  isMobileDevice,
  transferUrl,
  templates,
} from '../src/roots/identity';
import { CITY_COORDS, OVERSEAS_MAJOR_CITIES, resolveOfflinePlace } from '../src/data/cityCoords';
import { motifs } from '../src/roots/art';
import { readings } from '../src/data/hometownReading';
import { CANONICAL_SEAL_TRADITIONAL, CANONICAL_HISTORY_LINES } from '../src/data/canonicalFacts';
import { readFileSync } from 'node:fs';
const mainland = (name: string) => CITY_COORDS.find((x) => x.name === name)!;
const sh = mainland('上海'),
  su = mainland('苏州');
const seoul = OVERSEAS_MAJOR_CITIES.find((c) => c.name.includes('首尔'))!;
const ok = (...args: Parameters<typeof derive>) => {
  const c = derive(...args);
  if (c.blocked) throw Error(c.reason);
  return c;
};
let count = 0;
for (const town of towns) {
  const name = short(town.name);
  const home = { town };
  const intro = ok(home, null);
  assert(!intro.line.includes('我在'));
  assert.equal(intro.signature, name + '人');
  assert.equal(intro.mode, 'local');
  assert(motifs[readings[town.id].townCode]?.every(Boolean));
  const trip = ok(home, sh);
  assert.equal(trip.mode, 'homecomer');
  assert.equal(trip.signature, name + '游子');
  assert.equal(trip.from, sh);
  assert(trip.line.startsWith('我在上海，来自') && trip.line.endsWith(name));
  assert.equal(ok(home, sh, true).from, undefined);
  assert.equal(ok(home, sh, false, true).km, null);
  const guest = ok(su, town);
  assert.equal(guest.mode, 'visitor');
  assert.equal(guest.signature, '苏州客');
  assert.equal(guest.town, town);
  assert(guest.line.endsWith('来自苏州'));
  assert.equal(ok(su, town, true).town, undefined);
  for (const here of towns) {
    const card = ok(home, here);
    if (here.id === town.id) {
      assert.equal(card.line, '我在' + name + '，我回家了');
      continue;
    }
    assert.equal(card.line, '我在' + short(here.name) + '，来自' + name);
    assert.equal(card.localHere, here);
    assert.equal(card.town, town);
    count++;
  }
}
assert.equal(count, 870);
for (const foreign of [su, sh, seoul]) {
  for (const destination of [su, sh, seoul, null]) {
    assert(derive(foreign, destination).blocked);
    assert(derive(foreign, destination, true).blocked);
  }
}
assert.equal(resolveOfflinePlace([126.98, 37.57]).label, '韩国首尔');
assert.equal(resolveOfflinePlace([139.69, 35.68]).label, '日本东京');
assert.equal(ok({ town: byId('geo_town_qianji')! }, sh).line, '我在上海，来自沭阳钱集');
assert.equal(Object.keys(motifs).length, 30);
assert.equal(new Set(Object.values(motifs).map((x) => x[2])).size, 30);
assert.equal(new Set(Object.values(POSTER_COPY).map((x) => CANONICAL_SEAL_TRADITIONAL[x.stamp])).size, 3);
assert.equal(CANONICAL_HISTORY_LINES.mingqing, '明代属淮安府，清雍正后属海州');
const nav = (userAgent: string, platform = 'Win32', maxTouchPoints = 0) =>
  isMobileDevice({ userAgent, platform, maxTouchPoints });
assert(!nav('Chrome', 'Win32', 10));
assert(!nav('Chrome', 'MacIntel'));
assert(nav('Android'));
assert(nav('iPhone'));
assert(nav('Safari', 'MacIntel', 5));
for (const style of templates) {
  const url = transferUrl('https://site.example/?gps=private#secret', towns[0].id, style);
  assert(!url.includes('private') && !url.includes('secret'));
  assert.equal(new URL(url).hash.split('/')[2], towns[0].id);
}
const src = (p: string) => readFileSync('src/' + p, 'utf8');
assert(!src('components/RootsCardView.tsx').includes('跳过定位'));
assert(!src('roots/print.ts').includes('locCoord'));
assert(!src('roots/Picker.tsx').includes('commitCheckin('));
assert(!src('roots/Footprint.tsx').includes('setHome('));
assert(!src('roots/identity.ts').includes('320500'));
assert.equal(former.length, 12);
console.log('30 镇街，870 个县内跨镇组合，游子、访客、拦截、隐私与移动端判断通过');
