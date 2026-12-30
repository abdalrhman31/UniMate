import React, { useEffect, useRef, useState } from 'react';
import './CampusMap3D.css';
import { campusRoutePlaces } from './campusNavigation.js';

// Schematic layout based on the published GJU entry map, page 2 (2021).
// Coordinates are local drawing units, not surveyed GPS positions or dimensions.
const sites = [
  ['SPORTS', 'Sport Hall', 15, 20, 17, 12, 7],
  ['E', 'Building E', 21, 37, 10, 9, 7],
  ['D', 'Building D', 35, 37, 11, 9, 8],
  ['G', 'Building G', 21, 52, 12, 9, 8],
  ['F', 'Building F', 36, 52, 11, 9, 8],
  ['S', 'Building S', 13, 79, 13, 11, 7],
  ['WATER', 'Water Tank', 50, 19, 7, 7, 12],
  ['A', 'Building A', 62, 34, 11, 10, 8],
  ['L', 'Building L', 79, 34, 15, 12, 10],
  ['M', 'Building M', 49, 66, 17, 14, 12],
  ['C', 'Building C', 72, 62, 19, 15, 14],
  ['B', 'Building B', 83, 80, 15, 11, 11],
  ['H', 'Building H', 94, 94, 12, 10, 10],
  ['CAB', 'Bank', 74, 94, 9, 7, 5],
];
const parks = [[38,18,19,9,'Parking D'],[76,17,20,9,'Parking A'],[49,91,27,9,'Parking C']];
const keyFor = value => String(value || '').trim().toUpperCase();
const source = 'https://www.gju.edu.jo/sites/default/files/news/ljrt_lwqyy_fy_mrhl_ntzm_ldwm_1.pdf#page=2';
const palette = { roof:'#f3e6c9', side:'#c4aa81', side2:'#e1caa1', window:'#3e7181', line:'#a98e65' };
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function contains(poly, x, y) {
  let inside = false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const a=poly[i],b=poly[j];
    if((a.y>y)!==(b.y>y) && x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) inside=!inside;
  }
  return inside;
}

export default function CampusMap3D({ buildings = [], onSelect, navigationRequest }) {
  const sectionRef = useRef(null);
  const [destination, setDestination] = useState('');
  const [room, setRoom] = useState('');
  useEffect(() => { if(navigationRequest?.code){setDestination(navigationRequest.code); setRoom(navigationRequest.room || ''); requestAnimationFrame(() => sectionRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));} }, [navigationRequest]);
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const hitRef = useRef([]);
  const dragRef = useRef(null);
  const [size, setSize] = useState({width:900,height:500});
  const [camera, setCamera] = useState({angle:-0.32,tilt:0.70,zoom:1});
  const [hover, setHover] = useState('');
  const [labels, setLabels] = useState([]);
  const byCode = new Map(buildings.map(b=>[keyFor(b.code),b]));
  const active = byCode.get(hover);
  const mapped = new Set(sites.map(s=>s[0]));
  const unplaced = buildings.filter(b=>!mapped.has(keyFor(b.code)) && keyFor(b.code)!=='PARKING');
  const canSelect = code=>byCode.has(code);
  const select = code=>{ const b=byCode.get(code); if (b) {setHover('');onSelect?.(b);} };

  useEffect(()=>{
    const el=frameRef.current;
    if(!el)return;
    const measure=()=>setSize({width:el.clientWidth,height:el.clientHeight});
    measure();
    const observer=new ResizeObserver(measure);observer.observe(el);
    return ()=>observer.disconnect();
  },[]);

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas||!size.width||!size.height)return;
    const ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(size.width*ratio);canvas.height=Math.round(size.height*ratio);
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.scale(ratio,ratio);ctx.clearRect(0,0,size.width,size.height);
    const W=size.width,H=size.height;
    const ca=Math.cos(camera.angle),sa=Math.sin(camera.angle);
    const zoom=Math.min(W/151,H/112)*camera.zoom;
    const project=(x,z,y=0)=>{
      const dx=x-54,dz=z-53;
      return {x:W*0.5+(dx*ca-dz*sa)*zoom,y:H*0.52+((dx*sa+dz*ca)*camera.tilt-y*Math.sqrt(1-camera.tilt*camera.tilt))*zoom};
    };
    const groundDepth=(x,z)=>(x-54)*sa+(z-53)*ca;
    const polygon=(points,fill,stroke,lineWidth=.65)=>{
      ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
      if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
    };
    const rect=(x,z,w,d,y=0)=>[project(x-w/2,z-d/2,y),project(x+w/2,z-d/2,y),project(x+w/2,z+d/2,y),project(x-w/2,z+d/2,y)];
    const route=(points,width,color)=>{ctx.beginPath();points.forEach(([x,z],i)=>{const p=project(x,z,.13);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});ctx.lineWidth=width*zoom;ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
    const text=(value,p,fontSize,color,weight=600)=>{ctx.font=`${weight} ${fontSize}px system-ui, sans-serif`;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,p.x,p.y);};
    // Ground slab, low relief greens, and neutral internal paths.
    polygon(rect(54,54,110,106,-3),'#b1c8b5');
    polygon(rect(54,54,110,106),'#edf1e4','#c5d3bd',1.5);
    [[17,29,24,18],[45,31,19,16],[60,48,27,12],[24,70,21,13],[91,48,18,16],[44,81,21,10]].forEach(q=>polygon(rect(...q),'#dce8ce'));
    route([[0,5],[108,5]],5,'#d6dcd8');route([[106,5],[106,106]],5,'#d6dcd8');
    route([[5,13],[5,92],[19,102],[102,102]],4,'#d6dcd8');
    route([[6,58],[31,59],[52,53],[75,49],[96,53],[106,60]],5.2,'#cbd4d0');
    route([[45,7],[45,45],[45,54],[31,75],[31,98]],3,'#d3dcd5');
    route([[58,16],[58,44],[68,49],[68,86],[91,92]],2.3,'#fffdf3');
    route([[10,29],[41,29],[55,24],[91,25]],2,'#fffdf3');
    route([[21,60],[21,80],[36,80],[53,80],[63,76]],2,'#fffdf3');
    const hits=[], nextLabels=[];
    for(const [x,z,w,d,name] of parks){
      const p=rect(x,z,w,d,.1);polygon(p,hover==='PARKING'?'#cde3f1':'#d9e0e1','#b3c1c2');
      for(let i=-w/2+2;i<w/2-1;i+=3){route([[x+i,z-d/2+.65],[x+i,z-1]],.16,'#f9fbfa');route([[x+i,z+1],[x+i,z+d/2-.65]],.16,'#f9fbfa');}
      const center=project(x,z,.2);text(name,center,clamp(zoom*1.5,8,12),'#576c73');
      hits.push({code:'PARKING',poly:p});
    }
    const trees=[];
    for(let i=0;i<16;i++){trees.push([8+i*5.6,8],[9+i*5.6,99]);}
    for(let i=0;i<9;i++){trees.push([3,14+i*9],[101,14+i*8]);}
    trees.push([26,27],[39,25],[34,68],[57,43],[59,77],[96,40],[97,65],[43,77],[17,65],[28,66],[82,45],[69,43]);
    const tree=(x,z)=>{const base=project(x,z),top=project(x,z,3.5);ctx.strokeStyle='#9a8761';ctx.lineWidth=Math.max(1,zoom*.35);ctx.beginPath();ctx.moveTo(base.x,base.y);ctx.lineTo(top.x,top.y);ctx.stroke();ctx.beginPath();ctx.ellipse(top.x,top.y,zoom*1.6,zoom*1.45,0,0,Math.PI*2);ctx.fillStyle='#83a47d';ctx.fill();ctx.beginPath();ctx.ellipse(top.x-zoom*.4,top.y-zoom*.45,zoom*1.05,zoom*.85,0,0,Math.PI*2);ctx.fillStyle='#a8c397';ctx.fill();};
    // Depth-sort trees and building geometry so front faces occlude distant sites.
    const objects=[...sites.map(site=>({kind:'building',site,depth:groundDepth(site[2],site[3])})),...trees.map(([x,z])=>({kind:'tree',x,z,depth:groundDepth(x,z)}))].sort((a,b)=>a.depth-b.depth);
    for(const object of objects){
      if(object.kind==='tree'){tree(object.x,object.z);continue;}
      const [code,name,x,z,w,d,h]=object.site;
      const selected=hover===code||destination===code;
      const colors=selected?{roof:'#70b7df',side:'#226f9f',side2:'#4298c5',window:'#e0f5ff',line:'#145b86'}:palette;
      polygon(rect(x+1.8,z+2.1,w+1,d+1,.04),'#a2b1a6');
      const base=rect(x,z,w,d),roof=rect(x,z,w,d,h);
      const corners=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
      const faces=[];
      for(let i=0;i<4;i++){
        const j=(i+1)%4,a=corners[i],b=corners[j];
        const depth=(groundDepth(...a)+groundDepth(...b))/2;
        if(depth<=groundDepth(x,z))continue;
        faces.push({i,j,a,b,depth});
      }
      faces.sort((a,b)=>a.depth-b.depth);
      for(const f of faces){
        const {i,j,a,b}=f;const shape=[base[i],base[j],roof[j],roof[i]];
        polygon(shape,i%2?colors.side:colors.side2,colors.line,.8);hits.push({code,poly:shape});
        // Window bands on visible facades (stylised architectural model).
        const columns=Math.max(2,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/2.8));
        const floors=code==='C'?5:Math.max(2,Math.round(h/3));
        const facePoint=(t,y)=>project(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,y);
        for(let r=0;r<floors;r++)for(let c=0;c<columns;c++){
          const t0=(c+.24)/columns,t1=(c+.76)/columns,y0=(r+.37)*h/floors,y1=(r+.75)*h/floors;
          polygon([facePoint(t0,y0),facePoint(t1,y0),facePoint(t1,y1),facePoint(t0,y1)],colors.window);
        }
      }
      polygon(roof,colors.roof,colors.line,selected?1.6:.8);hits.push({code,poly:roof});
      if(!['WATER','CAB'].includes(code)){
        polygon(rect(x,z,w*.81,d*.79,h+.08),selected?'#9cd2ef':'#fbf1d9',colors.line,.4);
        polygon(rect(x+w*.21,z-d*.19,w*.19,d*.18,h+.85),selected?'#4d94c1':'#c9b38d');
      }
      const p=project(x,z,h+.3);
      nextLabels.push({code,name,x:p.x,y:p.y});
    }
    hitRef.current=hits;setLabels(nextLabels);
  },[size,camera,hover,destination]);

  const hit=(event)=>{const box=canvasRef.current.getBoundingClientRect();const x=event.clientX-box.left,y=event.clientY-box.top;return [...hitRef.current].reverse().find(p=>contains(p.poly,x,y))?.code||'';};
  const pointerDown=e=>{if(e.button!==0)return;dragRef.current={x:e.clientX,y:e.clientY,angle:camera.angle,tilt:camera.tilt,moved:false};e.currentTarget.setPointerCapture(e.pointerId);};
  const pointerMove=e=>{const d=dragRef.current;if(d){const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(dx,dy)>5)d.moved=true;if(d.moved){setHover('');setCamera(c=>({...c,angle:d.angle+dx*.007,tilt:clamp(d.tilt+dy*.003,.36,.91)}));return;}}if(e.pointerType==='mouse')setHover(hit(e));};
  const pointerUp=e=>{const d=dragRef.current;dragRef.current=null;if(!d?.moved){select(hit(e));}if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);};
  const adjust=(key,delta)=>setCamera(c=>({...c,[key]:key==='zoom'?clamp(c.zoom+delta,.72,1.75):c[key]+delta}));

  return <section ref={sectionRef} className="campus3d" aria-label="Interactive 3D campus map">
    <div className="campus3d-header"><div><h2>Explore GJU in 3D</h2><p>Drag to rotate · select a building to explore its facilities and faculty.</p></div><span className="campus3d-status"><i/> Main campus</span></div>
    {destination && <div className="campus-nav-panel campus-location-only">
      <div className="campus-nav-heading"><div><h3>{room ? 'Classroom '+room : 'Selected building'}</h3><p>Highlighted on the campus map: {campusRoutePlaces.find(p=>p.code===destination)?.name || destination}</p></div><button type="button" className="campus-nav-reset" onClick={()=>{setDestination('');setRoom('');}}>Clear selection</button></div>
      <p className="campus-location-hint">Click the highlighted building to view its facilities and faculty.</p>
    </div>}
    <div className="campus3d-frame" ref={frameRef}>
      <canvas ref={canvasRef} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{dragRef.current=null;}} onPointerLeave={()=>{if(!dragRef.current)setHover('');}} aria-label="Campus model. Building labels are keyboard accessible."/>
      <div className="campus3d-compass" title="North"><span>N</span><span style={{transform:`rotate(${camera.angle*180/Math.PI}deg)`}}>↑</span></div>
      {labels.map(l=><button key={l.code} type="button" className={`campus3d-marker${hover===l.code?' active':''}${destination===l.code?' destination':''}`} style={{left:l.x,top:l.y}} disabled={!canSelect(l.code)} aria-label={byCode.get(l.code)?.name||l.name} title={byCode.get(l.code)?.name||l.name} onPointerEnter={()=>setHover(l.code)} onPointerLeave={()=>setHover('')} onFocus={()=>setHover(l.code)} onBlur={()=>setHover('')} onClick={()=>select(l.code)}>{l.code==='SPORTS'?'Sports':l.code==='WATER'?'Water':l.code==='CAB'?'Bank':l.code}</button>)}
      <div className="campus3d-controls" aria-label="Map controls">
        <button type="button" onClick={()=>adjust('zoom',.14)} aria-label="Zoom in">+</button><button type="button" onClick={()=>adjust('zoom',-.14)} aria-label="Zoom out">−</button><button type="button" onClick={()=>adjust('angle',-.25)} aria-label="Rotate left">↶</button><button type="button" onClick={()=>adjust('angle',.25)} aria-label="Rotate right">↷</button><button type="button" onClick={()=>setCamera({angle:-.32,tilt:.70,zoom:1})} aria-label="Reset map view">⌂</button>
      </div>
      {active && <div className="campus3d-preview" role="status">{active.image_url && <img key={active.image_url} src={active.image_url} alt="" onError={e=>e.currentTarget.style.display='none'}/>}<div><span>{active.category||'Campus building'}</span><strong>{active.name}</strong><small>Click to see facilities &amp; faculty</small></div></div>}
      <div className="campus3d-map-note">Schematic · not to scale</div>
    </div>
    <div className="campus3d-footer"><span><i/> Select a highlighted building</span><a href={source} target="_blank" rel="noreferrer">Campus layout source ↗</a></div>
    {unplaced.length>0 && <div className="campus3d-other"><h3>Other campus facilities</h3><p>Exact map locations not yet confirmed.</p><div>{unplaced.map(b=><button key={b.id||b.code} type="button" onClick={()=>onSelect?.(b)}>{b.name}<span>›</span></button>)}</div></div>}
  </section>;
}
