import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';

export function PictureViewer({src,preview,title,close}:{src:string;preview?:string;title:string;close:()=>void}) {
  const [fullReady,setFullReady]=useState(false);
  useEffect(()=>{
    if(!preview) return;
    const image = new Image();
    image.onload=()=>setFullReady(true);
    image.src=src;
    return ()=>{ image.onload=null; };
  },[src,preview]);
  const modal=useRef<HTMLDialogElement>(null);
  const viewport=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;y:number}|null>(null);
  const [ratio,setRatio]=useState(2);
  const [bounds,setBounds]=useState([0,0]);
  const [zoom,setZoom]=useState(1);
  useEffect(()=>{
    const dialog=modal.current!;
    const overflow=document.body.style.overflow;
    dialog.showModal();
    const element=viewport.current!;
    const measure=()=>setBounds([element.clientWidth,element.clientHeight]);
    const observer=new ResizeObserver(measure);
    observer.observe(element);
    measure();
    document.body.style.overflow='hidden';
    return ()=>{observer.disconnect();dialog.close();document.body.style.overflow=overflow};
  },[]);
  function resize(next:number){
    const el=viewport.current!;
    const x=(el.scrollLeft+el.clientWidth/2)/el.scrollWidth;
    const y=(el.scrollTop+el.clientHeight/2)/el.scrollHeight;
    setZoom(next);
    requestAnimationFrame(()=>{
      el.scrollTo(el.scrollWidth*x-el.clientWidth/2,el.scrollHeight*y-el.clientHeight/2);
    });
  }
  return <dialog ref={modal} className="vol-viewer" aria-label={title} onCancel={close}>
    <header><span>{title}</span><button aria-label="关闭大图" onClick={close}><X/></button></header>
    <div className="vol-canvas" ref={viewport} tabIndex={0}
      onPointerDown={e=>{
        if(e.pointerType!=='mouse'||zoom===1) return;
        drag.current={x:e.clientX+e.currentTarget.scrollLeft,y:e.clientY+e.currentTarget.scrollTop};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{if(drag.current)e.currentTarget.scrollTo(drag.current.x-e.clientX,drag.current.y-e.clientY)}}
      onPointerUp={()=>drag.current=null} onLostPointerCapture={()=>drag.current=null}
      onDoubleClick={()=>resize(zoom===1?2:1)}>
      <div style={{width:Math.min(bounds[0],bounds[1]*ratio)*zoom,height:Math.min(bounds[1],bounds[0]/ratio)*zoom}}><img src={preview && !fullReady ? preview : src} alt={title} onLoad={e=>setRatio(e.currentTarget.naturalWidth/e.currentTarget.naturalHeight)} draggable={false}/></div>
    </div>
    <footer><button aria-label="缩小" disabled={zoom===1} onClick={()=>resize(zoom-.5)}><Minus/></button>
      <button onClick={()=>resize(1)} title="还原大小">{zoom*100}%</button>
      <button aria-label="放大" disabled={zoom===4} onClick={()=>resize(zoom+.5)}><Plus/></button>
    </footer>
  </dialog>;
}
