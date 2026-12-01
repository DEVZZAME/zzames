'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Pause, Play, RotateCcw, X, HelpCircle, Compass, Fish, Candy, Check, Zap } from 'lucide-react';
import { GalleryContent } from './gallery-content';
import { exhibits, type AdventureState, type GalleryData, type Panel, type Section, type Target, type View, type World } from '@/lib/exhibition/types';
import { zones, type Zone } from '@/lib/exhibition/museum-layout';
import { catBreeds, defaultCat, resolveCatId, type CatId } from '@/lib/exhibition/cat-breeds';
import { finds } from '@/lib/exhibition/play-layout';
import { newRace, formatRaceTime } from '@/lib/exhibition/race';
import { raceCheckpoints } from '@/lib/exhibition/adventure-layout';
import { CatPicker, CatPortrait } from './cat-picker';
import { MuseumMiniMap } from './museum-minimap';
import './exhibition.css';

const shortTitles=[['Scraping','system'],['SMS','agent'],['Identity','verification'],['Contract','automation'],['Microservices'],['BCAVE','AX projects']];
function urlFor(view:View,index:number,info=false){return view==='works'?`/works?project=${index+1}${info?'&info=1':''}`:view==='about'?'/about':'/';}
export function Exhibition({initialView='explore',initialProject=0,initialInfo=false,...data}:GalleryData&{initialView?:View;initialProject?:number;initialInfo?:boolean}){
  const host=useRef<HTMLDivElement>(null),engine=useRef<World|null>(null),hologram=useRef<HTMLDivElement>(null),sheet=useRef<HTMLElement>(null);
  const [view,setView]=useState<View>(initialView),[selected,setSelected]=useState(initialProject),[panel,setPanel]=useState<Panel>(initialInfo?{section:'projects',mode:'page',projectIndex:initialProject}:null);
  const [ready,setReady]=useState(false),[error,setError]=useState(false),[paused,setPaused]=useState(false),[near,setNear]=useState<Target|null>(null),[aboutSection,setAboutSection]=useState<Section>('about');
  const [zone,setZone]=useState<Zone>('courtyard'),[mapOpen,setMapOpen]=useState(false),[helpOpen,setHelpOpen]=useState(false);
  const [catId,setCatId]=useState<CatId>(defaultCat),[catOpen,setCatOpen]=useState(false),[collected,setCollected]=useState<string[]>([]),[boosting,setBoosting]=useState(false),[toast,setToast]=useState<{message:string;id:number;collection?:boolean}|null>(null);
  const [adventure,setAdventure]=useState<AdventureState>({action:null,carrying:false,pose:'stand',race:newRace(),secretFound:false});
  const mapDot=useRef<SVGCircleElement>(null);
  const latest=useRef({view,selected,panel,paused,catOpen});
  const position=useRef({x:0,z:13});const swipe=useRef<{x:number;y:number}|null>(null);
  const navigate=useCallback((next:View)=>{setView(next);setPanel(null);setCatOpen(false);history.pushState(null,'',urlFor(next,selected));requestAnimationFrame(()=>host.current?.focus({preventScroll:true}));},[selected]);
  const select=useCallback((index:number)=>{const next=(index+data.projects.length)%data.projects.length;setSelected(next);setPanel(null);history.replaceState(null,'',urlFor('works',next));},[data.projects.length]);
  const showInfo=useCallback(()=>{setPanel({section:'projects',mode:'page',projectIndex:selected});history.pushState(null,'',urlFor('works',selected,true));},[selected]);
  const closeInfo=useCallback(()=>{setPanel(null);if(view==='works')history.replaceState(null,'',urlFor('works',selected));requestAnimationFrame(()=>host.current?.focus({preventScroll:true}));},[view,selected]);
  const openAt=useCallback((target:Target)=>{setPanel({section:target.section,mode:'hologram',projectIndex:target.projectIndex,x:position.current.x,z:position.current.z});},[]);
  const onCollect=useCallback((ids:string[],message:string|null)=>{setCollected(ids);if(message)setToast({message,id:Date.now(),collection:true});},[]);
  const onNotice=useCallback((message:string)=>setToast({message,id:Date.now()}),[]);
  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(null),2800);return()=>clearTimeout(timer);},[toast]);
  useEffect(()=>{
    let cancelled=false,world:World|null=null;
    import('@/lib/exhibition/world').then(({createWorld})=>{
      if(cancelled||!host.current)return;
      world=createWorld(host.current,{onAdventure:setAdventure,onNotice,onCollect,onBoost:setBoosting,onZone:setZone,onNear:setNear,onOpen:openAt,onPosition(x,z){position.current={x,z};if(mapDot.current){const center=z>150?200:z>50?100:0;mapDot.current.setAttribute('cx',String(60+x*2));mapDot.current.setAttribute('cy',String(14+(z-center+14)*2));}},onProject(x,y){if(!hologram.current)return;const w=hologram.current.offsetWidth,h=hologram.current.offsetHeight,compact=window.innerWidth<700,margin=compact?12:24,top=compact?130:102;hologram.current.style.left=`${Math.max(margin,Math.min(window.innerWidth-w-margin,x-w*.5))}px`;hologram.current.style.top=`${Math.max(top,Math.min(window.innerHeight-h-margin,y-h*.45))}px`;}});
      engine.current=world;world.setView(latest.current.view,latest.current.selected);world.setPanel(latest.current.panel);world.setPaused(latest.current.paused);world.setInputLocked(latest.current.catOpen);
      try{const saved=resolveCatId(localStorage.getItem('zzame-cat'));world.setCat(saved);setCatId(saved);}catch{}
      setReady(true);
    }).catch(e=>{console.error('Exhibition failed to load',e);setError(true);});
    return()=>{cancelled=true;world?.dispose();engine.current=null;};
  },[openAt,onCollect,onNotice]);
  useEffect(()=>{latest.current={view,selected,panel,paused,catOpen};engine.current?.setView(view,selected);engine.current?.setPanel(panel);engine.current?.setPaused(paused);engine.current?.setInputLocked(catOpen);},[view,selected,panel,paused,catOpen]);
  useEffect(()=>{if(panel){sheet.current?.focus({preventScroll:true});sheet.current?.querySelector('.info-body')?.scrollTo({top:0});}},[panel]);
  useEffect(()=>{
    const pop=()=>{
      const url=new URL(location.href);
      const detailIndex=data.projects.findIndex(project=>url.pathname===`/projects/${project.slug}`);
      const next=detailIndex>=0||url.pathname==='/works'?'works':url.pathname==='/about'?'about':'explore';
      const index=detailIndex>=0?detailIndex:Math.max(0,Math.min(data.projects.length-1,Math.trunc(Number(url.searchParams.get('project')||1)-1)||0));
      setView(next);setSelected(index);setPanel(next==='works'&&(detailIndex>=0||url.searchParams.get('info')==='1')?{section:'projects',mode:'page',projectIndex:index}:null);
    };
    window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop);
  },[data.projects]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.metaKey||e.ctrlKey||e.altKey||(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable="true"]')))return;
      if(catOpen)return;
      if(e.key==='Escape'){e.preventDefault();if(panel)closeInfo();else if(view!=='explore')navigate('explore');}
      if(view!=='works'||panel||e.repeat)return;
      if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(e.code)){e.preventDefault();select(selected+1);}
      if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code)){e.preventDefault();select(selected-1);}
      if(e.code==='KeyE'){e.preventDefault();showInfo();}
    };
    let lastWheel=0;const wheel=(e:WheelEvent)=>{if(view!=='works'||panel||Math.abs(e.deltaY)<18)return;e.preventDefault();if(performance.now()-lastWheel<650)return;lastWheel=performance.now();select(selected+(e.deltaY>0?1:-1));};
    window.addEventListener('keydown',key);window.addEventListener('wheel',wheel,{passive:false});return()=>{window.removeEventListener('keydown',key);window.removeEventListener('wheel',wheel);};
  },[view,panel,selected,closeInfo,navigate,select,showInfo,catOpen]);
  const directions=[{key:'ArrowUp',label:'앞으로 이동',Icon:ArrowUp},{key:'ArrowLeft',label:'왼쪽으로 이동',Icon:ArrowLeft},{key:'ArrowDown',label:'뒤로 이동',Icon:ArrowDown},{key:'ArrowRight',label:'오른쪽으로 이동',Icon:ArrowRight}];
  useEffect(()=>{document.title=view==='works'?`${data.projects[selected]?.title??'Works'} — ZZAME`:view==='about'?'About — ZZAME':'ZZAME — Fullstack Developer';},[view,selected,data.projects]);
  const current=data.projects[selected];
  const currentLocation=zones.find(item=>item.id===zone)!;
  const cat=catBreeds.find(item=>item.id===catId)!;
  const roomFinds=finds.filter(find=>find.zone===zone),roomCount=roomFinds.filter(find=>collected.includes(find.id)).length;
  const chooseCat=(id:CatId)=>{setCatId(id);engine.current?.setCat(id);try{localStorage.setItem('zzame-cat',id);}catch{}};
  const closeCats=()=>{setCatOpen(false);requestAnimationFrame(()=>host.current?.focus({preventScroll:true}));};
  const travel=(id:Zone)=>{engine.current?.travel(id);setMapOpen(false);host.current?.focus({preventScroll:true});};
  const guide=(kind:'box'|'secret'|'race'|'nap',button:HTMLButtonElement)=>{engine.current?.guideTo(kind);button.closest('details')?.removeAttribute('open');host.current?.focus({preventScroll:true});};
  const {race}=adventure;
  return <main className="portfolio-space" data-view={view} onPointerDown={e=>{if(view==='works'&&!panel&&!(e.target as HTMLElement).closest('button,a'))swipe.current={x:e.clientX,y:e.clientY};}} onPointerUp={e=>{if(swipe.current){const dx=e.clientX-swipe.current.x,dy=e.clientY-swipe.current.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))select(selected+(dx<0?1:-1));swipe.current=null;}}}>
    <div ref={host} className="space-canvas" tabIndex={0} inert={view!=='explore'||Boolean(panel)||catOpen} aria-label="3D 공간. 방향키 또는 WASD로 이동, 같은 방향 두 번 눌러 부스터, Space로 3단 점프, E 또는 작품 클릭으로 전시 열기"/>
    <div className={`space-shade ${view==='about'||panel?.mode==='page'?'is-dim':''}`} aria-hidden="true"/>
    <header className="space-header">
      <button className="space-brand" onClick={()=>navigate('explore')} aria-label="ZZAME 홈">zzame<span>®</span></button>
      <nav aria-label="메인 메뉴">{(['explore','works','about'] as View[]).map(item=><button key={item} aria-current={view===item?'page':undefined} onClick={()=>navigate(item)}>{item.toUpperCase()}</button>)}</nav>
      <a className="space-github" href="https://github.com/DEVZZAME" target="_blank" rel="noreferrer">GITHUB ↗</a>
    </header>
    <div className="space-identity"><p>HANSOL KANG</p><span>Fullstack developer</span></div>
    {view==='explore'&&!panel&&<>
      <h1 className="sr-only">강한솔 포트폴리오</h1>
      <div className="location-heading"><span>0{zones.findIndex(z=>z.id===zone)+1} / EXPLORE</span><h2>{currentLocation.name}</h2><p>{currentLocation.subtitle}</p>
        <details className="project-directory"><summary>Find a project <ArrowRight size={14}/></summary><div>{data.projects.map((project,index)=>({project,index})).sort((a,b)=>Number(Boolean(b.project.highlights))-Number(Boolean(a.project.highlights))).map(({project,index})=><button key={project.slug} onClick={e=>{engine.current?.walkToExhibit(index);e.currentTarget.closest('details')?.removeAttribute('open');host.current?.focus({preventScroll:true});}}><span>{project.highlights?'NEW':`0${index+1}`}</span>{exhibits[index]?.label}<ArrowRight size={13}/></button>)}</div></details>
        <details className="project-directory activity-directory"><summary>Things to do <ArrowRight size={14}/></summary><div><button onClick={e=>guide('box',e.currentTarget)}>Try a cardboard box <ArrowRight size={13}/></button><button onClick={e=>guide('secret',e.currentTarget)}>{adventure.secretFound?'Visit the sunroom':'Find the secret passage'} <ArrowRight size={13}/></button><button onClick={e=>guide('race',e.currentTarget)}>Rooftop run <ArrowRight size={13}/></button><button onClick={e=>guide('nap',e.currentTarget)}>Nap in the sun <ArrowRight size={13}/></button>{race.best!==null&&<p>Best rooftop run <b>{formatRaceTime(race.best)}</b></p>}</div></details>
      </div>
      <aside className="space-controls" aria-label="Movement controls"><div className="direction-pad">{directions.map(({key,label,Icon})=><button key={key} aria-label={label} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);engine.current?.setKey(key,true);}} onPointerUp={()=>engine.current?.setKey(key,false)} onLostPointerCapture={()=>engine.current?.setKey(key,false)} onPointerCancel={()=>engine.current?.setKey(key,false)} onKeyDown={e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopPropagation();engine.current?.setKey(key,true);}}} onKeyUp={()=>engine.current?.setKey(key,false)} onBlur={()=>engine.current?.setKey(key,false)}><Icon size={18}/></button>)}</div><button className="space-jump" aria-label="Jump" onPointerDown={e=>{e.preventDefault();engine.current?.setKey('Space',true);}} onKeyDown={e=>{if((e.key==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();e.stopPropagation();engine.current?.setKey('Space',true);}}}>JUMP<span>× 3 triple jump</span></button></aside>
      <div className="walk-hint"><span>Double-tap a direction to boost</span><i/>WASD / arrows<i/>Space × 3</div>
      <aside className="explorer-kit" aria-label="Cat and collection">
       <button className="cat-switch" aria-label={`고양이 선택, 현재: ${cat.name}`} aria-haspopup="dialog" onClick={()=>{setCatOpen(true);setHelpOpen(false);}} disabled={!ready}><CatPortrait cat={cat}/><span><strong>{cat.name}</strong></span><ArrowRight size={15}/></button>
       <div className="find-counter"><span>{roomCount===7?<Check size={14}/>:<Fish size={14}/>}<b>{roomCount} / 7</b> here</span><span>{collected.length} / {finds.length} total</span></div>
       <p>Find fish & treats. Chase the toy mice.</p>
      </aside>
      {boosting&&<div className="boost-status" role="status"><Zap size={15} fill="currentColor"/>BOOST</div>}
      {toast&&<div className={`find-toast ${race.status!=='idle'?'with-race':''}`} role="status" key={toast.id}><Check size={17}/>{toast.message}{toast.collection&&<span>{collected.length} / {finds.length}</span>}</div>}
      {adventure.carrying&&<button className="cat-action-status" onClick={()=>engine.current?.dropBox()}>In a box <kbd>X</kbd> Take it off</button>}
      {!adventure.carrying&&adventure.pose!=='stand'&&<div className="cat-action-status">{adventure.pose==='sleep'?'Napping · move to wake':adventure.pose==='groom'?'Grooming':'Stretching'}</div>}
      {race.status!=='idle'&&<aside className="rooftop-timer" aria-label="Rooftop run"><div><span>{race.status==='finished'?'FINISHED':'ROOFTOP RUN'}</span><strong aria-label="Elapsed time">{formatRaceTime(race.elapsed)}</strong></div><div><span>{race.status==='finished'?'All five rooftops':`Next: roof ${race.checkpoint+1} / ${raceCheckpoints.length}`}</span><small>{race.best!==null?`Best ${formatRaceTime(race.best)}`:'Land inside each ring in order'}</small></div><button aria-label={race.status==='finished'?'Run again':'Restart rooftop run'} onClick={e=>guide('race',e.currentTarget)}><RotateCcw size={15}/></button><button aria-label="Close rooftop run" onClick={()=>engine.current?.cancelRace()}><X size={16}/></button></aside>}
      <aside className={`museum-map ${mapOpen?'is-open':''}`} aria-label="Museum map"><button className="map-toggle" aria-expanded={mapOpen} onClick={()=>setMapOpen(!mapOpen)}><Compass size={16}/><span>Map & travel</span>{mapOpen?<X size={14}/>:<ArrowRight size={14}/>}</button>
        {mapOpen?<div className="map-destinations">{zones.map((item,i)=><button key={item.id} aria-current={zone===item.id?'location':undefined} onClick={()=>travel(item.id)}><span>0{i+1}</span><div>{item.name}<small>{item.subtitle}</small></div><ArrowRight size={16}/></button>)}<p>Walk through an archway, or choose a place above.</p></div>:<MuseumMiniMap zone={zone} dot={mapDot} collected={collected} raceCheckpoint={race.status==='running'?race.checkpoint:undefined}/>}
      </aside>
      {adventure.action||adventure.pose==='sleep'?<button className="space-near" onClick={()=>{engine.current?.interact();host.current?.focus({preventScroll:true});}}><kbd>E</kbd><span>{adventure.pose==='sleep'?'Wake up':adventure.action?.kind==='box'&&adventure.carrying?'Take off the box':adventure.action?.label}</span><ArrowRight size={17}/></button>:near&&<button className="space-near" onClick={()=>openAt(near)}><kbd>E</kbd><span>Open · {near.section==='projects'?data.projects[near.projectIndex??0]?.title:'강한솔 / ABOUT'}</span><ArrowRight size={17}/></button>}
    </>}
    {view==='works'&&!panel&&<section className="work-caption" key={selected}><span className="work-number">{String(selected+1).padStart(2,'0')} / {String(data.projects.length).padStart(2,'0')}</span><h1>{(shortTitles[selected]??[current.title]).map(line=><span key={line}>{line}</span>)}</h1>{current.highlights&&<p className="work-collection-summary">{current.highlights.length} projects / {new Set(current.highlights.map(project=>project.category)).size} areas</p>}<div><button onClick={showInfo}>{current.highlights?'View projects':'Read project'} <ArrowRight size={14}/></button><Link href={`/projects/${current.slug}`}>Direct link ↗</Link></div></section>}
    {view==='works'&&<div className="works-navigation"><div className="works-arrows"><button aria-label="이전 프로젝트" onClick={()=>select(selected-1)}><ArrowLeft size={17}/></button><button aria-label="다음 프로젝트" onClick={()=>select(selected+1)}><ArrowRight size={17}/></button><span>PREV / NEXT</span></div><div className="works-index" aria-label="프로젝트 선택">{data.projects.map((project,i)=><button key={project.slug} aria-label={`${i+1}. ${project.title}`} aria-current={selected===i?'true':undefined} onClick={()=>select(i)}><i/><span>{String(i+1).padStart(2,'0')} — {exhibits[i]?.label??project.title}</span></button>)}</div><span className="works-key-hint">← → / A D</span></div>}
    {view==='about'&&!panel&&<div className="about-page"><nav aria-label="소개 항목">{([{id:'about',label:'PROFILE'},{id:'career',label:'EXPERIENCE'},{id:'stack',label:'STACK'}] as {id:Section;label:string}[]).map(item=><button key={item.id} aria-current={aboutSection===item.id?'page':undefined} onClick={()=>setAboutSection(item.id)}>{item.label}</button>)}</nav><div className="about-body" key={aboutSection}><GalleryContent section={aboutSection} data={data}/></div></div>}
    {panel&&<div ref={panel.mode==='hologram'?hologram:undefined} className={`info-layer ${panel.mode==='hologram'?'is-hologram':'is-page'}`}><section ref={sheet} className="info-sheet" tabIndex={-1} role="dialog" aria-modal={panel.mode==='page'} aria-label={panel.mode==='hologram'?'현장 홀로그램':'프로젝트 상세'}><header><span>{panel.mode==='hologram'?'ON-SITE / PROJECT':'PROJECT INFO'}</span><button onClick={closeInfo} aria-label="상세 닫기">CLOSE <X size={17}/></button></header><div className="info-body"><GalleryContent key={`${panel.section}-${panel.projectIndex}`} section={panel.section} projectIndex={panel.projectIndex} data={data}/></div><footer><span>ESC</span><button onClick={closeInfo}>Close</button></footer></section></div>}
    <footer className="space-footer"><span>© ZZAME 2026</span><div><button aria-label="Controls and help" aria-expanded={helpOpen} onClick={()=>setHelpOpen(!helpOpen)}><HelpCircle size={17}/></button><button aria-label="시점 초기화" onClick={()=>engine.current?.resetView()}><RotateCcw size={14}/></button><button aria-label={paused?'애니메이션 재생':'애니메이션 일시정지'} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button></div></footer>
    {helpOpen&&<aside className="museum-help" role="dialog" aria-label="Controls"><header>Getting around<button aria-label="Close help" onClick={()=>setHelpOpen(false)}><X size={16}/></button></header><dl><div><dt>Click the ground</dt><dd>Walk to that spot</dd></div><div><dt>WASD / arrows</dt><dd>Double-tap & hold to boost</dd></div><div><dt>Drag / scroll</dt><dd>Look around / zoom</dd></div><div><dt>Space × 3</dt><dd>Triple jump · flip in the air</dd></div><div><dt>Click an artwork</dt><dd>Open immediately · E also works</dd></div><div><dt>Archways / map</dt><dd>Travel between spaces</dd></div><div><dt><Fish size={13}/> Fish & <Candy size={13}/> treats</dt><dd>Walk or jump into them to collect</dd></div><div><dt>Toy mice / yarn</dt><dd>Chase the mice · push the yarn</dd></div><div><dt>Boxes / sun spots</dt><dd>Click or press E · X to leave a box</dd></div><div><dt>Rooftop run</dt><dd>Land on five rings in order</dd></div><div><dt>Things to do</dt><dd>Walk to an activity automatically</dd></div></dl></aside>}
    {catOpen&&<CatPicker selected={catId} onSelect={chooseCat} onClose={closeCats}/>}
    {!ready&&!error&&<div className="space-loading" role="status"><span>LOADING</span><i/></div>}
    {error&&view==='explore'&&<div className="space-fallback"><p>3D 화면을 불러오지 못했습니다.</p><button onClick={()=>navigate('works')}>프로젝트 보기 ↗</button></div>}
  </main>;
}
