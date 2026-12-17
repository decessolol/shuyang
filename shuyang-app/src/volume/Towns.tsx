import { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, MapPin, Search, X } from 'lucide-react';
import { BUILTIN_TOWNSHIPS_GEOJSON as county } from '../data/shuyangTownshipsGeoJson';
import { ABOLISHED_TOWNSHIPS_POST1949 as former, CANONICAL_TOWN_SLOGANS as slogans } from '../data/canonicalFacts';
import { SHUYANG_BAJING } from '../data/bajingData';
import { NarrationButton } from '../components/NarrationPlayer';
import { readings, sharedMatch, hasExactClue, matchKeyword } from '../data/hometownReading';
import { stopNarration } from '../utils/narrationPlayer';
import { getLocal, setLocal } from './navigation';

const towns=county.features.map(f=>f.properties);
const labels={street:'街道',town:'镇',township:'乡'};
const find=(id:string)=>towns.find(t=>t.id===id);
const paths=county.features.map(f=>{
  const {geometry:g}=f;
  const rings=g.type==='Polygon'?g.coordinates:g.coordinates.flat();
  const d=rings.map(r=>'M'+r.map(([x,y])=>((x-118)*830).toFixed(1)+' '+((35-y)*1000).toFixed(1)).join('L')+'Z').join(' ');
  return {id:f.properties.id,d};
});
const points = county.features.flatMap(({geometry:g})=>g.type==='Polygon'?g.coordinates.flat():g.coordinates.flat(2));
const xs=points.map(([x])=>(x-118)*830),ys=points.map(([,y])=>(35-y)*1000);
const box=(v:number[])=>[Math.min(...v)-10,Math.max(...v)-Math.min(...v)+20];
const [x,w]=box(xs),[y,h]=box(ys);

function Place({town}:{town:typeof towns[number]}) {
  const [saved,setSaved]=useState(()=>getLocal('town')===town.id);
  const reading=readings[town.id];
  const changes=former.filter(f=>f.successors.includes(town.id));
  const scenes=SHUYANG_BAJING.filter(s=>s.townshipId===town.id);
  useEffect(()=>{
    setLocal('last','town/'+town.id);
    return ()=>{stopNarration()};
  },[town.id]);
  return <div className="vol-wrap vol-place">
    <section className="vol-place-lead">
      <div><p className="vol-mark">家乡 · {labels[town.kind]}</p>
        <h1>{town.name}</h1>
        <p>{slogans[town.id] || town.modernFeature}</p>
        <div className="vol-actions"><a className="vol-primary" href={'#read/roots/'+town.id}>制作家乡名片 <ArrowRight size={17}/></a>
          <a href={'#rivers/2026/'+town.id}>看附近河道</a>
          <NarrationButton id={'township_'+town.id} label="听家乡" />
          <button aria-pressed={saved} onClick={()=>{
            setLocal('town',saved?'':town.id);
            setSaved(getLocal('town')===town.id);
            window.dispatchEvent(new Event('sy-town'));
          }}>{saved?'取消设为家乡':'设为我的家乡'}</button></div>
      </div>
      <a className="vol-locator" href={'#read/location/'+town.id}>
        <svg aria-label={town.name+'在沭阳的位置'} viewBox={[x,y,w,h].join(' ')} role="img">
          {paths.map(p=><path key={p.id} d={p.d} fill={p.id===town.id?'#a4391d':'#cfd4bd'} fillRule="evenodd" stroke="#fff9e9" strokeWidth="1.7"/>)}
          <circle cx={(town.center[0]-118)*830} cy={(35-town.center[1])*1000} r="6.5" fill="#8a2714" stroke="white" strokeWidth="2"/>
        </svg>
        <span><MapPin size={16}/>在地图上查看{town.name}<ChevronRight size={16}/></span>
      </a>
    </section>
    {reading && <article className="vol-anecdote" aria-labelledby="hometown-title">
      <div>
        <p className="vol-mark">家乡小记</p>
        <h2 id="hometown-title">{reading.title}</h2>
        <p>{reading.passage}</p>
        <details>
          <summary>查阅资料<span aria-hidden> · {reading.sources.length}</span></summary>
          {reading.sources.map(([label,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </details>
      </div>
      <aside>
        <p className="vol-mark">问问家里人</p>
        <p>{reading.question}</p>
      </aside>
    </article>}
    <div className="vol-place-notes">
      <div><h2>乡土风物</h2><p>{town.modernFeature}</p></div>
      <div><h2>古地沿革</h2><p>{town.ancientLineage}</p></div>
      <div><h2>地方记忆</h2><p>{town.gazetteerNote}</p></div>
    </div>
    {changes.length>0 && <section><h2>旧地名线索</h2>{changes.map(c=><p key={c.name}>{c.name} · {c.year} 年　{c.note}</p>)}</section>}
    {scenes.length>0 && <section className="vol-actions"><h2>相关八景</h2>
      {scenes.map(s=><a key={s.id} href={'#read/scenes/'+s.id+'/'+town.id}>{s.name}<ArrowRight size={16}/></a>)}</section>}
  </div>
}
export default function Towns({id}:{id:string}){
  const [q,setWord]=useState<string>(()=>history.state?.townWord || '');
  function query(value:string) {
    setWord(value);
    history.replaceState({...history.state,townWord:value},'');
  }
  const [oldList,toggle]=useState(false);
  const town=find(id), saved=find(getLocal('town'));
  if(town)return <Place key={town.id} town={town}/>;
  const word=q.trim();
  const hints=sharedMatch(word);
  const matches=hasExactClue(word,hints) ? [] : towns.filter(t=>!hints.some(h=>h.places.includes(t.id)) &&
    (t.name.includes(word) || matchKeyword(t.id,word)));
  const previous=former.filter(t=>t.name.includes(word) && !hints.some(h=>h.name===word && t.name===word+'乡'));
  return <div className="vol-wrap vol-towns">
    <div className="vol-heading"><h1>你家在哪儿？</h1><p>从老地名、村庄和一口家乡味，找回记忆中的地方。</p></div>
    <div className="vol-finder"><Search size={20}/>
      <input aria-label="搜索镇街、村名、旧地名或风物" placeholder="搜镇街、村名、旧地名或风物" maxLength={48} value={q} onChange={e=>query(e.target.value)}/>
      {q && <button aria-label="清空镇街搜索" onClick={()=>query('')}><X size={18}/></button>}</div>
    {!word && <div className="vol-examples" aria-label="试试这些地名与风物">
      <span>试试搜</span>{['汉坊','朝牌','南关乡','厚邱村','周圈村'].map(v=><button key={v} onClick={()=>query(v)}>{v}</button>)}
    </div>}
    {hints.map(h=><section key={h.name} className="vol-name-note">
      <h2>{h.name} <small>地名线索</small></h2>
      <p>{h.note}</p>
      <div className="vol-actions">{h.places.map(place=>
        <a key={place} href={'#town/'+place}>{find(place)?.name}<ChevronRight size={15}/></a>)}</div>
      {(h.extra ? [h.ref,h.extra] : [h.ref]).map(([label,href])=>
        <a key={href} target={href.startsWith('#') ? undefined : '_blank'} rel="noopener noreferrer" href={href}>{label} {href.startsWith('#') ? '→' : '↗'}</a>)}
    </section>)}
    {!word && saved && <a className="vol-saved" href={'#town/'+saved.id}>我的家乡 · {saved.name} <ArrowRight size={16}/></a>}
    {Object.entries(labels).map(([kind,label])=>{
      const found=matches.filter(t=>t.kind===kind);
      return found.length>0 && <section key={kind}><h2>{label} <small>{found.length}</small></h2>
        <div className="vol-town-grid">{found.map(t=><a key={t.id} href={'#town/'+t.id}>{t.name}
            <small>{word && !t.name.includes(word) ? matchKeyword(t.id,word) : readings[t.id]?.keywords[0]}</small>
          </a>)}</div></section>
    })}
    {!matches.length&&!previous.length&&!hints.length && <p role="status">暂未收录这个词，可试试去掉“镇”“乡”或“街道”。</p>}
    {previous.length>0 && <section className="vol-former">
      <button onClick={()=>{if(word)query('');toggle(!word && !oldList)}} aria-expanded={!!word||oldList}>
        {word?'查看全部镇街':(oldList?'收起':'展开')+'撤并旧乡 · '+former.length}
      </button>
      {(word||oldList) && previous.map(p=><div key={p.name}><h3>{p.name} · {p.year} 年</h3>
        <p>{p.note}</p>{p.successors.length>1 && <small>涉及多个今地，请按原来所在的位置选择。</small>}
        <div className="vol-actions"><a href={'#read/roots/'+p.successors[0]+'/old-'+encodeURIComponent(p.name)}>用旧名制作名片</a>{p.successors.map(id=>find(id) && <a key={id} href={'#town/'+id}>{find(id)?.name}<ChevronRight size={15}/></a>)}</div></div>)}
    </section>}
  </div>
}
