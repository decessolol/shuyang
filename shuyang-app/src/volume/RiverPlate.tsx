import {useEffect, useState} from 'react';
import {ArrowRight,Map,Play,Box} from 'lucide-react';
import {LAKE_POLYGONS, MODERN_COUNTY_POLYGON,WATER_CROSSING_MARKS,type RiverFeature} from '../data/shuyangData';
import {countyPlan,osmCredit,riversAt,southAt,waterDownload} from '../data/hydrology';
import {SHUYANG_30_TOWNSHIP_SEEDS as towns} from '../data/shuyangTownshipsGeoJson';
import {waterReadings as periods} from '../data/waterReadings';
import {openExternalShipCity3D} from '../utils/shipCity3dBridge';
import {NarrationButton} from '../components/NarrationPlayer';
import {stopNarration} from '../utils/narrationPlayer';

type P=[number,number];
function point([x,y]:P):P{return [Math.round(480+(x-118.84)*1240),Math.round(440+(34.155-y)*1496)]}
function line(p:P[]){return 'M'+p.map(a=>point(a).join(' ')).join('L')}
const county=line(MODERN_COUNTY_POLYGON)+'Z';

function distance(r:RiverFeature,p:P){
  const [x,y]=point(p);
  return Math.min(...r.path.map((b,i)=>{
    const [u,v]=point(r.path[i-1]??b),[m,n]=point(b),dx=m-u,dy=n-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(x-u-t*dx,y-v-t*dy);
  }));
}
function caption(r:RiverFeature){
  return r.geometry==='line'?'公开河线':r.geometry==='area'?'地名线索':'示意走向';
}
export function RiverTeaser(){
  return <svg className="water-teaser" aria-hidden="true" viewBox="0 0 960 880">
    <path d={county} fill="#eee2bd" stroke="#886842" strokeWidth="6"/>
    {riversAt(1766).filter(r=>r.width>2).map(r=><path key={r.id} d={line(r.path)} fill="none" stroke="#24656b" strokeWidth={r.width*2.7}/>)}
    <circle cx="395" cy="472" r="21" fill="#9e4126" stroke="#fff5d9" strokeWidth="8"/>
  </svg>
}
function Sheet({year,selected,choose,focus}:{year:number;selected?:string;choose?:(r:RiverFeature)=>void;focus?:P}){
  const south=southAt(year);
  const rivers=riversAt(year).sort((a,b)=>Number(a.id===selected)-Number(b.id===selected));
  return <g data-year={year}>
    <rect x="-720" y="-500" width="2400" height="1900" fill="url(#water-paper)"/>
    <path d={county} stroke="#8c7e57" fill="url(#water-grain)" strokeWidth="2.7"/>
    {year<1950&&LAKE_POLYGONS.filter(l=>l.ancient).map(l=>{
      const [x,y]=point(l.labelAt);
      return <g key={l.id}><path d={line(l.polygon)+'Z'} fill="#619f9d" fillOpacity={year<1128?.36:.14} stroke="#659595" strokeDasharray="8 7" strokeWidth="2"/>
        <text x={Math.min(x,870)} y={y} className="water-type">{l.name.split('（')[0]}{year>=1128?'旧址':''}</text></g>
    })}
    {rivers.map(r=>{
      const hot=selected===r.id,d=line(r.path),w=hot?10:r.width*1.15,ink=hot?'#0d515a':r.epoch==='modern_1950'?'#387785':'#547a73';
      const [x,y]=point(r.labelAt);
      return <g key={r.id} data-river={r.id} onClick={choose?()=>choose(r):undefined} style={{cursor:choose?'pointer':'default'}}>
        <title>{r.name+' · '+caption(r)}</title>
        {r.geometry==='area'?<g><circle cx={x} cy={y} r="29" fill="#a6431d24" stroke="#9c4927" strokeDasharray="5 5" strokeWidth="3"/><circle cx={x} cy={y} r="9" fill="#a6431d"/></g>:<>
          <path d={d} fill="none" stroke={hot?'#fdf6dd':'#7eaa96'} strokeWidth={w+(r.width>=5?11:4)} opacity={hot?.9:.32}/>
          <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeDasharray={r.dashed?'14 8':undefined}/>
          {hot&&r.flowDirectional&&<path d={d} fill="none" stroke="#c4e8db" strokeWidth="3" className="water-current"/>}
          {choose&&<path d={d} stroke="transparent" fill="none" strokeWidth="24" pointerEvents="stroke"/>}
        </>}
      </g>
    })}
    {year>=1958&&WATER_CROSSING_MARKS.filter(m=>year>=2022||!m.id.endsWith('qiangwei')).map(m=>{
      const [x,y]=point(m.at);
      return <g key={m.id}><title>{m.label}</title><rect x={x-7} y={y-7} width="14" height="14" rx={m.kind==='confluence'?7:1} stroke="#7d4623" fill="#fff2ce" strokeWidth="3"/></g>
    })}
    {[
      ...(year>=1950?[
        ['新沂河',118.99,34.193,'river_xinyihe'],['沭新河',118.722,34.267,'river_shuxin'],
        ['淮沭河',118.75,33.965,'river_huaishu'],['北六塘河',119.028,33.962,'river_beiliutang'],
        ['柴米河',118.981,34.078,'river_chaimihe']
      ]:[
        ['总沭河',118.617,34.169,'river_shuhe'],['后沭河',118.883,34.204,'river_rear'],
        ['前沭河',118.73,34.093,'river_front'],['港河',118.956,33.985,'river_gang']
      ]),['沭城',118.78,34.133,'city'],
    ].map(([name,lon,lat,id])=>{
      if(selected===id || (id!=='city'&&!rivers.some(r=>r.id===id)))return null;
      const [x,y]=point([+lon,+lat]);
      if(focus&&Math.abs(focus[0]-x)<176&&Math.abs(focus[1]-36-y)<45)return null;
      return <g key={name} pointerEvents="none" transform={'translate('+x+' '+y+')'}>
        {id==='city'&&<circle fill="#9b3c21" r="7" stroke="#fff5d9" strokeWidth="3"/>}
        <text className="water-type ref" x={id==='city'?39:0} y={id==='city'?7:0}>{name}</text>
      </g>
    })}
    {(south||year===2026)&&towns.filter(t=>t.id==='geo_town_qianji'||(year===1922&&t.id==='geo_town_liuji')).map(t=>{
      const [x,y]=point(t.center);
      if(focus&&Math.abs(focus[0]-x)<70&&Math.abs(focus[1]-y)<80)return null;
      const east=t.id==='geo_town_qianji';
      return <g key={t.id} transform={'translate('+x+' '+y+')'} pointerEvents="none">
        <circle fill="#773623" r="6" stroke="#fff5d9" strokeWidth="3"/>
        <text className="water-type ref" x={east?-38:42} y="-9">{t.name.slice(0,-1)}</text>
      </g>
    })}
    {south&&<path d={line(south.path)} fill="none" stroke="#ab391f" strokeDasharray="15 9" strokeWidth="6" pointerEvents="none"/>}
  </g>
}
export function RiverPlate({initial,townId}:{initial:string;townId:string}){
  const fallback=initial==='1127'?1054:1766;
  const [year,setYear]=useState(periods.find(p=>p.year===Number(initial))?.year??fallback);
  const period=periods.find(p=>p.year===year)!;
  const [townIdNow,setTown]=useState(townId);
  const town=towns.find(t=>t.id===townIdNow);
  const [selected,select]=useState('');
  const [compare,toggle]=useState(false);
  const [split,slide]=useState(50);
  const [zoom,magnify]=useState(1);
  useEffect(()=>()=>{stopNarration()},[year]);
  const rivers=riversAt(year);
  if(town)rivers.sort((a,b)=>distance(a,town.center)-distance(b,town.center));
  const main=rivers.find(r=>r.id===(selected||(!town?'river_'+period.focus:'')))??rivers[0];
  const [x,y]=point(town?.center??main.labelAt);
  const regional=main.id==='river_yihe'&&!town;
  const factor=regional&&zoom===1?.64:zoom;
  const w=960/factor,h=880/factor;
  const left=regional?(zoom===1?-560:x-w/2):Math.max(0,Math.min(960-w,x-w/2));
  const top=regional&&zoom===1?-200:Math.max(0,Math.min(880-h,y-h/2));
  const sx=Math.min(left+w*.78,Math.max(left+w*.22,x)),sy=Math.min(top+h-25/zoom,Math.max(top+55/zoom,y-36/zoom));
  const south=southAt(year);
  const choose=(r:RiverFeature)=>{select(r.id);if(compare)toggle(false);if(town){setTown('');history.replaceState(history.state,'','#rivers/'+year)}};
  const change=(n:number,t:string)=>{
    setYear(n);setTown(t);select('');magnify(1);
    if(n===2026)toggle(false);
    history.replaceState(history.state,'','#rivers/'+n+(t?'/'+t:''));
  };
  const story=year<1128?'story_shenkuo':year>=1950?'story_daoshuzhengyi':'story_yuanmei';
  const near=towns.filter(t=>distance(main,t.center)<55).sort((a,b)=>distance(main,a.center)-distance(main,b.center)).slice(0,4);
  return <div className="vol-wrap vol-rivers">
    <div className="vol-heading"><h1>沿水读沭阳</h1><p>从城北分水处到钱集南弯，读一千年的河湖变迁。</p></div>
    <div className="vol-periods" aria-label="选择水系年代">{periods.map(p=><button key={p.year} aria-pressed={year===p.year}
      onClick={()=>change(p.year,townIdNow)}>{p.name}<small>{p.year}</small></button>)}</div>
    <div className="vol-river-body">
      <figure>
        <div className="water-tools"><strong>{period.name} · {year}</strong>
          <button aria-pressed={zoom>1} onClick={()=>magnify(zoom===1?2:1)}>{zoom===1?'放大局部':'看全县'}</button>
          <button aria-pressed={compare} onClick={()=>{if(year===2026)change(1766,townIdNow);toggle(!compare)}}>{compare?'退出对比':year===2026?'对比乾隆':'对比今天'}</button>
        </div>
        <svg className="water-sheet" viewBox={[left,top,w,h].join(' ')} role="img" aria-label={period.name+'水系图，'+main.name+(compare?'与今日对照':'')}>
          <defs>
            <linearGradient id="water-paper" x2=".3" y2="1"><stop stopColor="#faf1d9"/><stop offset="1" stopColor="#ebdaba"/></linearGradient>
            <pattern id="water-grain" patternUnits="userSpaceOnUse" width="15" height="15" patternTransform="rotate(32)"><rect width="15" height="15" fill="#eae5c8"/><path d="M0 4h15" stroke="#d6cda9" strokeWidth="1.7"/></pattern>
            <clipPath id="water-curtain"><rect x={left} y={top} width={w*split/100} height={h}/></clipPath>
          </defs>
          {compare&&<Sheet year={2026}/>}
          <g clipPath={compare?'url(#water-curtain)':undefined}>
            <Sheet year={year} selected={main.id} choose={choose} focus={[x,y]}/>
            <g pointerEvents="none" transform={'translate('+sx+' '+sy+') scale('+1/zoom+')'}><text className="water-type hot">{town?.name??main.name}</text></g>
          </g>
          {compare&&<path stroke="#a34723" strokeWidth={5/zoom} d={'M'+(left+w*split/100)+' '+top+'v'+h}/>}
          {town&&<circle cx={x} cy={y} r={10/zoom} fill="#9e4126" stroke="#fff6df" strokeWidth={4/zoom}/>}
          <g transform={'translate('+(left+w*.94)+' '+(top+h*.08)+') scale('+1/zoom+')'} fill="#635037"><text textAnchor="middle" fontSize="30">北</text><path d="M0 10l-12 39 12-9 12 9Z"/></g>
        </svg>
        {compare&&<label className="water-slide">{period.name}<input type="range" min="0" max="100" aria-label="左右滑动对比今日水系" value={split} onChange={e=>slide(+e.target.value)}/>今日</label>}
        <figcaption>细线为今县界　实线为公开河线　虚线为示意{south?'　朱线为旧界': ''}<br/>
          {year>=1958||compare?'方框为地涵，空心圆为汇入口。':year<1054?'浅青为古湖范围示意。':year<1950?'浅青为古湖范围示意，朱色虚圈标八庙。':'工程按今河线示意。'}{(compare||year>=1950)&&<a href={osmCredit} target="_blank" rel="noreferrer">© OpenStreetMap 贡献者</a>}
        </figcaption>
      </figure>
      <section>
        <div className="water-note"><NarrationButton id={'water_'+year} label="听本卷"/><p>{period.text}</p></div>
        <label className="water-locate">找家乡附近的水
          <select value={town?.id??''} onChange={e=>change(year,e.target.value)}><option value="">全县</option>
            {towns.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        {town&&<small>按图示河道与今日镇街驻地的距离排序，仅供查找。</small>}
        <div className="water-detail" aria-live="polite"><small>{caption(main)} · {main.sourceRef}{main.geometry==='line'&&year<2022?' · 以今线示意':''}</small>
          <h2>{main.name}</h2><p>{main.role}</p>
          <div className="river-flow">{main.flowDirectional ? <>{main.source.name} <ArrowRight size={16}/> {main.mouth.name}</> : main.flowNote}</div>
          {near.length>0&&<div className="water-near">附近地名 {near.map(t=><a key={t.id} href={'#town/'+t.id}>{t.name}</a>)}</div>}
        </div>
        <div className="vol-actions"><a href={'#read/water/'+year}><Map size={16}/>去地图细看</a>
          {year===1766&&<button onClick={()=>openExternalShipCity3D({presetId:'yingxun'})}><Box size={16}/>走进 3D 船城</button>}
          {(year===1054||year===1766||year>=1950)&&<a href={'#read/story/'+story+'/0/rivers'+year}><Play size={15}/>相关故事</a>}</div>
      </section>
    </div>
    <h2 className="water-index">选一条水道细看</h2>
    <div className="vol-river-list">{rivers.map(r=><button key={r.id} aria-pressed={main.id===r.id} onClick={()=>{choose(r);document.querySelector('.water-tools')?.scrollIntoView({block:'start'})}}>{r.name}</button>)}</div>
    <details className="water-sources"><summary>河湖、南界与资料出处</summary>
      <p>{south?.note??'康熙志以北六塘河记南界。民国刘集至钱集的曲界另列，可切换到相应年份查看。'}现代县界始终保留作参照。</p>
      <p>据 1997 版《沭阳县志》93、288–297 页。年份选取历史切面，河道出现与隐去表示可据资料范围。南关荡在城南，马厂荡在李恒以南、马厂以东。官田河通红淤湖的记载只作文字说明。湖荡岸线随年代变化，图示仅供辨认方位。</p>
      <p><a href={countyPlan} target="_blank" rel="noreferrer">《沭阳县“十四五”水利发展规划》图 1.1-2</a>　今河线经选段、拼接和坐标转换，历史图中的现代工程采用今线示意。宽度和动效仅区分层级与方向。</p>
      <p>© <a href={osmCredit}>OpenStreetMap 贡献者</a> · Geofabrik 江苏摘录 · ODbL 1.0　<a download="jiangsuWater.json" href={waterDownload()}>下载河线与来源编号</a></p>
    </details>
  </div>
}
