import { useEffect, useSyncExternalStore } from 'react';
import { House, Map as MapIcon, BookOpen, MapPin } from 'lucide-react';

export const links = [
  ['home', '首页', House], ['read/map', '地图', MapIcon], ['library', '文库', BookOpen], ['towns', '家乡', MapPin],
] as const;
export type Page = typeof links[number][0];
export interface ReaderRequest { mode: string; id: string; act: number; origin: string }
export const directions = {
  gate_xuanyi: { name:'宣义门', index:1, bearing:'正西门', note:'从城西的宣义门入城，沿东西大街走，另一头是承晖门。', preset:'xuanyi' },
  gate_yingxun: { name:'迎薰门', index:17, bearing:'正南门', note:'从迎薰门向北走，南街通往十字街。沿城墙往东，还有一座小南门。', preset:'yingxun' },
  gate_jukui: { name:'聚奎门', index:15, bearing:'小南门', note:'聚奎门在迎薰门以东。东西各有一门，余下的两座都在南面。', preset:'jukui' },
  gate_chenghui: { name:'承晖门', index:12, bearing:'正东门', note:'承晖门在东西大街东端。沿街向西，可以经过十字街走到宣义门。', preset:'chenghui' },
} as const;
export type GateId = keyof typeof directions;
export const gateIds = Object.keys(directions) as GateId[];
export const isGate = (id: string): id is GateId => gateIds.includes(id as GateId);
export const gateOf = (id: string) => isGate(id) ? id : 'gate_yingxun';

export function getLocal(key: string) {
  try { return localStorage.getItem('sy.volume.' + key) || ''; } catch { return ''; }
}
export function setLocal(key: string, value: string) {
  try {
    if (value) localStorage.setItem('sy.volume.' + key, value);
    else localStorage.removeItem('sy.volume.' + key);
  } catch { /* The reader also works without persistent storage. */ }
}
export function sectionLink(section: Page) {
  const town = getLocal('town');
  return section === 'towns' && /^geo_[a-z_]+$/.test(town) ? '#town/' + town : '#' + section;
}
function watchHomeTown(fn:()=>void) {
  window.addEventListener('sy-town',fn);
  window.addEventListener('storage',fn);
  return ()=>{window.removeEventListener('sy-town',fn);window.removeEventListener('storage',fn)};
}
export function Navigation({ current, mobile=false }: {current:Page; mobile?:boolean}) {
  useSyncExternalStore(watchHomeTown,()=>getLocal('town'));
  return <nav className={mobile ? 'volume-nav volume-mobile' : 'volume-nav volume-desktop'} aria-label={mobile ? '移动端底部导航' : '主导航'}>
    {links.map(([page,label,Icon])=><a key={page} href={sectionLink(page)} aria-current={current===page?'page':undefined}>
      {mobile && <Icon aria-hidden size={20} strokeWidth={1.7}/>}<span>{label}</span>
    </a>)}
  </nav>;
}

function listen(fn:()=>void) {
  window.addEventListener('hashchange',fn);
  return ()=>window.removeEventListener('hashchange',fn);
}
export function useVolumePath() {
  const path = useSyncExternalStore(listen,()=>location.hash.slice(1));
  useEffect(()=>{
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  },[]);
  return path;
}
export function readerBack({ mode, id, origin }: ReaderRequest): [string,string] {
  if (mode==='water' && /^\d{4}$/.test(id)) return ['#rivers/'+id,'水系'];
  if (/^rivers\d{4}$/.test(origin)) return ['#rivers/'+origin.slice(6),'水系'];
  if (/^geo_[a-z_]+$/.test(origin)) return ['#town/'+origin,'家乡'];
  if (origin==='then') return ['#then','今昔'];
  if (origin==='home') return ['#home','首页'];
  if (origin==='stories' || mode==='story') return ['#stories','故事'];
  if (origin==='library') return ['#library','文库'];
  if (isGate(id)) return ['#wall/'+id,'四门'];
  if (mode==='roots' || mode==='location') return [/^geo_[a-z_]+$/.test(id) ? '#town/'+id : '#towns','家乡'];
  if (mode==='gazetteer' || mode==='debate' || mode==='scenes') return ['#library','文库'];
  return ['#home','首页'];
}
