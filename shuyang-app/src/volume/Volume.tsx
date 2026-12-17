import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { ArrowLeft, ArrowRight, Box, Search, X, ChevronRight, Expand, Play, MoveRight, MapPin, ZoomIn, BookOpen, Compass } from 'lucide-react';
import { artWidth, artHeight, wallOnArt, wallPath } from './shipPlate';
import { HISTORICAL_SITES } from '../data/shuyangData';
import { HISTORICAL_STORYLINES as stories } from '../data/storyTheaterData';
import { SHUYANG_BAJING as scenes } from '../data/bajingData';
import { openExternalShipCity3D } from '../utils/shipCity3dBridge';
import { cityReturn } from '../utils/cityReturn';
import { Navigation, useVolumePath, directions, gateOf, gateIds, isGate, setLocal, getLocal, type Page } from './navigation';
import { RiverPlate, RiverTeaser } from './RiverPlate';
import { PictureViewer } from './PictureViewer';
import './volume.css';

const Reader = lazy(()=>import('../App'));
const Towns = lazy(()=>import('./Towns'));
const opening = '/assets/ship-city-scroll.webp';
const oldMap = '/kb-media/media/迎薰门/历史资料/D03_清嘉庆十六年沭阳古城图_640x496.jpg';
const present = '/kb-media/media/迎薰门/正面实景/A08_正面雾景_1000x750.jpg';
const scrollLabel = '沭阳船城全图 · 乾隆年间艺术复原';
const fullPainting = '/art/ship-city-scroll-original.png';

const shelves = [
  ['古今名贤','人物生平与地方掌故','gazetteer/figures'],
  ['古建遗迹','城垣、寺庙与旧址','gazetteer/monuments'],
  ['建制沿革','县名、隶属与区划','gazetteer/admin'],
  ['县志资料','从志书条目读沭阳','gazetteer/data'],
  ['文化风俗','读地方文化与风物','gazetteer/culture'],
  ['古沭八景','题咏、画意与今址','gazetteer/bajing'],
];
const topics = [['船城六百年','boatcity'],['城墙校勘','wallcompare'],['鲁国中城之谜','zhongcheng'],['宋江兵败沭阳','songjiang']];

function Mark({children}:{children:string}) {
  return <p className="vol-mark">{children}</p>;
}
function Heading({title, lead}:{title:string;lead:string}) {
  return <div className="vol-heading"><h1>{title}</h1><p>{lead}</p></div>;
}
function LastPage(){
  const [entry,setEntry]=useState(()=>getLocal('last'));
  const [kind,id,act]=entry.split('/');
  const story=stories.find(s=>s.id===id);
  let label='',href='';
  if(kind==='story' && story && story.acts[Number(act)]) {
    label=story.shortTitle+' · 第'+(Number(act)+1)+'幕'; href='#read/story/'+id+'/'+act;
  }
  if(kind==='wall' && isGate(id)){
    label=directions[id].name+' · 船城四门';href='#wall/'+id;
  }
  if(kind==='town' && /^geo_[a-z_]+$/.test(id)){label='家乡风物';href='#town/'+id;}
  if(!href) return null;
  return <div className="vol-last"><a href={href}>接着看　{label}<ChevronRight size={15}/></a>
    <button aria-label="移除继续阅读记录" onClick={()=>{setLocal('last','');setEntry('')}}><X size={15}/></button></div>
}
// Native image lazy loading may still download the entire collection on a fast
// connection. Keep dimensions reserved and fetch each illustration near the fold.
function NearbyImage({src,...props}:ImgHTMLAttributes<HTMLImageElement>){
  const node=useRef<HTMLImageElement>(null);
  const [near,setNear]=useState(false);
  useEffect(()=>{
    if(!window.IntersectionObserver){setNear(true);return;}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){setNear(true);observer.disconnect();}
    },{rootMargin:'60px 0px'});
    observer.observe(node.current!);
    return ()=>observer.disconnect();
  },[]);
  return <img {...props} ref={node} src={near?src:undefined} decoding="async"/>;
}
function Scenes({origin='library'}:{origin?:'home'|'library'}){
  return <section className="vol-scenes">
    <div className="vol-row"><h2>古沭八景</h2><a href="#read/gazetteer/bajing">查阅题咏 <ArrowRight size={16}/></a></div>
    <div className="vol-scene-grid">{scenes.map(scene=><a key={scene.id} href={'#read/scenes/'+scene.id+'/'+origin}>
      <NearbyImage src={scene.imageUrl} alt="" width={640} height={360} loading="lazy"/>
      <span>{scene.name}</span><small>{scene.townshipName}</small>
    </a>)}</div></section>;
}
function Home({show}:{show:()=>void}){
  const shortcuts=[
    ['找家乡','查镇街与旧地名','#towns','/assets/bajing/bajing_chentun.jpg'],
    ['听故事','沈括、袁枚与沭阳','#stories','/theater-art/shenkuo.jpg'],
    ['看今昔','古城图与今日城门','#then',oldMap],
  ];
  return <>
    <div className="vol-first">
      <section className="vol-hero">
        <div className="vol-painting">
          <button onClick={show} aria-label="放大欣赏船城长卷">
            <img src={opening} alt="船形城墙中的十字街和街市，南侧河面帆船往来" width={artWidth} height={artHeight} fetchPriority="high"/>
            <svg viewBox="0 0 1600 800" aria-hidden="true" className="vol-water">
              <path d="M261 690q36 3 70 0m-51 10q16 1 31 0M504 677q44 4 97 0m-70 9q16 2 33 0M1119 622l40 -4M1332 561l52 -4" fill="none" stroke="#fff8dc" strokeWidth="2.1" strokeLinecap="round"/>
            </svg>
            <span className="vol-caption"><Expand size={14}/> 1766 · 船城艺术复原</span>
          </button>
        </div>
        <div className="vol-lead">
          <Mark>开卷 · 船城之谜</Mark>
          <h1>沭阳古城，<br/>为何没有<b>北门</b>？</h1>
          <p>四座城门，东、西各一，两座朝南。</p>
          <a className="vol-primary" href="#wall/gate_yingxun">展开船城图<MoveRight size={22}/></a>
        </div>
      </section>
      <div className="vol-paths">{shortcuts.map(([title,brief,to,pic])=>
        <a href={to} key={title}><img src={pic} width={92} height={92} alt=""/><div><h2>{title}</h2><p>{brief}</p></div><ArrowRight size={20}/></a>
      )}</div>
    </div>
    <div className="vol-wrap vol-below">
      <LastPage/>
      <div className="vol-row"><h2>翻开一段往事</h2><a href="#stories">全部故事 <ArrowRight size={16}/></a></div>
      <div className="vol-highlights">{stories.slice(0,2).map(s=>
        <a href={'#read/story/'+s.id+'/0'} key={s.id}>
          <NearbyImage loading="lazy" src={s.stageBg} alt="" width={460} height={232}/>
          <div><small>{s.eraTag}</small><h3>{s.shortTitle}</h3><p>{s.acts[0].title}</p></div><Play size={23}/>
        </a>
      )}</div>
      <RiverLink/>
      <Scenes origin="home"/>
    </div>
  </>;
}
function Wall({id,show}:{id:string;show:()=>void}){
  const [gate,setGate]=useState(gateOf(id));
  const [tracing,setTracing]=useState(true);
  const g=directions[gate];
  useEffect(()=>setLocal('last','wall/'+gate),[gate]);
  return <div className="vol-wrap vol-wall">
    <div className="vol-answer"><Mark>船城 · 四门</Mark><h1>“以如船形，故無北門。”</h1>
      <p>书中说，沭阳城形似船，因此不设北门。</p>
      <small>《古今图书集成》职方典卷七四三 · 沭阳县城池</small></div>
    <div className="vol-wall-body">
      <div className="vol-plate">
        <div className={'vol-outline'+(tracing?' is-tracing':'')}>
          <img src={opening} alt={scrollLabel} width={artWidth} height={artHeight}/>
          <svg viewBox="0 0 2880 1440" aria-hidden="true">
            {tracing && <><path d={wallPath} fill="#c6ccb1" fillOpacity=".22" stroke="#fffbeb" strokeWidth="22" strokeLinejoin="round"/>
              <path d={wallPath} pathLength="1" className="vol-stroke" fill="none" stroke="#8a2d19" strokeWidth="11" strokeLinejoin="round"/></>}
            <g transform="translate(2691 212) scale(1.8) rotate(-37)"><path d="M0 -44L18 30 0 16 -18 30Z" fill="#343c31" stroke="#fff9de" strokeWidth="3"/></g>
            <text x="2502" y="137" fontSize="94" stroke="#fff6df" strokeWidth="16" paintOrder="stroke" fill="#26382f">北</text>
          </svg>
          {gateIds.map(key=>{
            const [x,y]=wallOnArt[directions[key].index];
            return <button className="vol-pin" aria-pressed={gate===key} key={key} style={{left:x*100/artWidth+'%',top:y*100/artHeight+'%'}}
              onClick={()=>{setGate(key);history.replaceState(history.state,'','#wall/'+key)}}>
              <span>{directions[key].name}</span></button>
          })}
        </div>
        <div className="vol-plate-tools"><button aria-pressed={tracing} onClick={()=>setTracing(!tracing)}><Compass size={16}/>{tracing?'收起城廓线':'显示城廓线'}</button>
          <button onClick={show}><ZoomIn size={16}/>看大图</button></div>
        <p>城廓线沿画中城墙标示。点选城门，可在地图上查看今址。</p>
      </div>
      <section className="vol-gate" aria-live="polite"><h2>{g.name}<small>{g.bearing}</small></h2><p>{g.note}</p>
        <div className="vol-now"><MapPin size={17}/><p>{HISTORICAL_SITES[gate].precision==='approximate'?'推定范围 · ':''}{HISTORICAL_SITES[gate].modernRef?.split(/[（(]/)[0]}</p></div>
        <a className="vol-primary" href={'#read/city/'+gate}>在地图上看这座门 <ArrowRight size={18}/></a>
        <div className="vol-actions"><button onClick={()=>openExternalShipCity3D({presetId:g.preset})}><Box size={15}/>走进 3D</button>
          <a href={'#read/debate/'+gate}><BookOpen size={15}/>查船城史料</a></div>
      </section>
    </div>
  </div>
}

function RiverLink(){
  return <a href="#rivers" className="vol-river-link">
    <NearbyImage src="/assets/bajing/bajing_shushui.jpg" alt=""/>
    <RiverTeaser/><div><h2>一城因水而生</h2><p>沿水读沭阳，滑动对照古今河道</p></div>
    <ArrowRight size={22}/>
  </a>
}
function Stories(){
  return <div className="vol-wrap">
    <Heading title="听沭阳的故事" lead="选一段往事，跟着人物走进当年的街巷与河道。"/>
    <div className="vol-story-list">{stories.map(s=>
      <section key={s.id}>
        <a className="vol-story-art" href={'#read/story/'+s.id+'/0'}>
          <img src={s.stageBg} alt=""/>
          <div><small>{s.eraTag}</small><h2>{s.shortTitle}</h2></div>
        </a>
        <div>{s.acts.map((act,i)=><a key={act.id} href={'#read/story/'+s.id+'/'+i}>
          <span>{i+1}</span>{act.title}<ChevronRight size={16}/>
        </a>)}</div>
      </section>
    )}</div>
  </div>
}
function Library(){
  return <div className="vol-wrap">
    <Heading title="沭阳文库" lead="读一部地方志，查一个人、一处旧址或一段公案。"/>
    <section className="vol-shelves">{shelves.map(([title,note,path],i)=>
      <a key={path} href={'#read/'+path}><small>{['人','迹','域','志','俗','景'][i]}</small>
        <div><h2>{title}</h2><p>{note}</p></div><ChevronRight size={18}/></a>)}</section>
    <div className="vol-row"><h2>考据专题</h2><a href="#stories">听故事 <ArrowRight size={16}/></a></div>
    <div className="vol-topics">{topics.map(([name,id])=><a href={'#read/debate/'+id} key={id}>{name}<ArrowRight size={17}/></a>)}</div>
    <RiverLink/>
    <Scenes/>
  </div>
}
function Then({show}:{show:(pic:string,title:string)=>void}){
  return <div className="vol-wrap vol-then">
    <Heading title="从古城图到迎薰门" lead="先在旧图中找南边的两座城门，再看今天的正南门。"/>
    <div>{[[oldMap,'清代 · 沭阳县图','图中两处朝南的开口，分别对应迎薰门、聚奎门。','项目图档 D03 · 据图录标注为嘉庆十六年'],
       [present,'今天 · 迎薰门','如今见到的是复建的城门。抬头看，门额写着“迎薰门”。','项目图档 A08 · 图中署名“沭阳发布”']].map(([pic,name,note,source])=>
      <figure key={name}><button onClick={()=>show(pic,name)}><img src={pic} alt={name}/><Expand size={18}/></button>
        <figcaption><h2>{name}</h2><p>{note}</p><small>{source}</small></figcaption></figure>)}
    </div>
    <p>方志图与现状照片的视角和比例不同。要比较街道位置，可打开古今地图，拖动分界线查看。</p>
    <div className="vol-actions"><a className="vol-primary" href="#read/compare/gate_yingxun/then">古今地图对照 <ArrowRight size={17}/></a><a href="#wall/gate_yingxun">看四门位置</a><a href="#read/city/gate_yingxun/then">读城门档案</a></div>
  </div>
}

const titles: Record<string, string> = {
  rivers:'沿水读沭阳',water:'水系地图',home:'开卷', wall:'船城四门', stories:'听故事', library:'文库', then:'看今昔', towns:'找家乡', town:'家乡风物',
  story:'时空剧场', roots:'家乡名片', search:'搜索', scenes:'古沭八景', debate:'考据专题', gazetteer:'县志人文',
  city:'船城地图', compare:'古今对照', map:'时空舆图', location:'家乡地图',
};
const loading = <div className="vol-loading" role="status">正在展卷…</div>;

export default function Volume() {
  const hash = useVolumePath();
  const [first] = useState(()=>location.hash);
  const [page='',part='',item='',extra='',source='']=hash.split('/');
  const [picture,setPicture] = useState<[string,string] | null>(null);
  const direct = first===location.hash && (cityReturn.panel || new URLSearchParams(location.search).has('focusSite'));
  const reading=page==='read' || direct;
  const front = ['wall','stories','towns','town','then','library','rivers'].includes(page) ? page : 'home';
  const active: Page = ['towns','town'].includes(front) ? 'towns' : ['library','stories','rivers'].includes(front) ? 'library' : 'home';
  const show=()=>setPicture([fullPainting,scrollLabel]);
  const mode = page==='read' ? part : 'map';
  useLayoutEffect(()=>{
    document.title=(titles[reading?mode:front] || '时空舆图')+' · 沭阳风物长卷';
    setPicture(null);
    const previous=history.state?.volumeY;
    window.scrollTo(0,0);
    const next=requestAnimationFrame(()=>{if(!reading && Number.isFinite(previous)) window.scrollTo(0,previous)});
    const savePosition=()=>{
      if(!reading && location.hash.slice(1)===hash)
        history.replaceState({...history.state,volumeY:window.scrollY},'');
    };
    document.addEventListener('click',savePosition,true);
    return ()=>{ cancelAnimationFrame(next);document.removeEventListener('click',savePosition,true) };
  },[hash,front,reading,mode]);
  useEffect(()=>{
    if(reading) return;
    const open=(ev:KeyboardEvent)=>{
      if ((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'&&!picture) {
        ev.preventDefault();location.hash='read/search';
      }
    };
    window.addEventListener('keydown',open);
    return ()=>window.removeEventListener('keydown',open);
  },[reading,picture]);
  if(reading) return <Suspense fallback={loading}><Reader key={hash} entry={{mode,id:item,act:Number(extra)||0,origin:source||extra}}/></Suspense>;
  return <div className="volume">
    <header className="vol-top">
      <a className="vol-brand" href="#home"><span>沭</span>沭阳风物长卷</a>
      <Navigation current={active}/>
      <div className="vol-tools"><a href="#read/search" aria-label="搜索地名、人物与景点"><Search size={19}/><span>搜索</span></a>
        <button onClick={()=>openExternalShipCity3D({presetId:'overview'})}><Box size={17}/>3D 船城</button></div>
    </header>
    <main key={front+'/'+part}>
      {front!=='home' && <div className="vol-back"><a href={front==='town'?'#towns':'#home'}><ArrowLeft size={16}/>{front==='town'?'选其他镇街':'回到首页'}</a></div>}
      {front==='home' && <Home show={show}/>}
      {front==='wall' && <Wall id={part} show={show}/>}
      {front==='stories' && <Stories/>}
      {front==='library' && <Library/>}
      {front==='rivers' && <RiverPlate initial={part} townId={item}/>}
      {front==='then' && <Then show={(url,title)=>setPicture([url,title])}/>}
      {(front==='towns'||front==='town') && <Suspense fallback={loading}><Towns id={front==='town'?part:''}/></Suspense>}
    </main>
    <Navigation current={active} mobile/>
    {picture && <PictureViewer src={picture[0]} preview={picture[0]===fullPainting ? opening : undefined} title={picture[1]} close={()=>setPicture(null)}/>}
  </div>;
}
