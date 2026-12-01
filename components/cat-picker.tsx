'use client';
import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { catBreeds, type CatBreed, type CatId } from '@/lib/exhibition/cat-breeds';

export function CatPortrait({cat}:{cat:CatBreed}){
 return <svg viewBox="0 0 112 100" aria-hidden="true">
  <ellipse cx="56" cy="91" rx="31" ry="4" fill="#38483a" opacity=".07"/>
  <ellipse cx="56" cy="75" rx="27" ry="18" fill={cat.fur}/>
  <ellipse cx="40" cy="88" rx="11" ry="7" fill={cat.paws}/><ellipse cx="72" cy="88" rx="11" ry="7" fill={cat.paws}/>
  <path d="M23 39L24 18Q25 11 42 30M70 30Q87 11 88 18L89 39" fill={cat.pattern==='point'?cat.point:cat.fur}/>
  <path d="M28 31L28 22Q29 19 37 31M75 31Q83 19 84 22L84 31" fill="#d6aba1"/>
  <path d="M17 49Q18 28 56 28Q94 28 95 49Q96 79 56 80Q16 79 17 49" fill={cat.fur}/>
  {cat.pattern==='point'&&<path d="M23 44Q32 31 56 35Q80 31 89 44Q96 73 56 78Q16 73 23 44" fill={cat.point}/>}
  {cat.pattern==='tabby'&&<g fill="none" stroke={cat.point} strokeWidth="3" strokeLinecap="round" opacity=".7"><path d="M45 31L48 40M56 30V38M67 31L64 40M22 57L29 59M21 64L28 65M90 57L83 59M91 64L84 65"/></g>}
  {cat.id==='gray'&&<path d="M33 66Q56 59 79 66Q76 79 56 79Q36 79 33 66" fill={cat.muzzle}/>}
  {[38,74].map(x=><g key={x}><ellipse cx={x} cy="54" rx="10" ry="12" fill={cat.eyes}/><ellipse cx={x} cy="53" rx="7.8" ry="10.2" fill="#28302e"/><ellipse cx={x-3} cy="49" rx="2.5" ry="3" fill="#fffaf1"/><circle cx={x+3} cy="58" r="1" fill="#fffaf1"/></g>)}
  <ellipse cx="50" cy="68" rx="7" ry="5" fill={cat.muzzle}/><ellipse cx="62" cy="68" rx="7" ry="5" fill={cat.id==='tuxedo'?cat.fur:cat.muzzle}/>
  <path d="M53 64Q56 62 59 64L56 67Z" fill={cat.nose}/><path d="M56 67V70M51 70Q53 74 56 70Q59 74 61 70" stroke="#3e3833" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
  <path d="M31 66L18 64M31 70L17 72M81 66L94 64M81 70L95 72" stroke="#ded6c6" strokeWidth="1" strokeLinecap="round"/>
 </svg>;
}

export function CatPicker({selected,onSelect,onClose}:{selected:CatId;onSelect:(id:CatId)=>void;onClose:()=>void}){
 const dialog=useRef<HTMLElement>(null);
 useEffect(()=>{dialog.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();},[]);
 return <div className="cat-picker-scrim" onPointerDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <section ref={dialog} className="cat-picker cat-picker--names" role="dialog" aria-modal="true" aria-labelledby="cat-picker-title" onKeyDown={e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose();}
   if(e.key==='Tab'){const buttons=Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button')??[]),first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
  }}>
   <header><h2 id="cat-picker-title" className="sr-only">고양이 선택</h2><button onClick={onClose} aria-label="고양이 선택 닫기"><X size={20}/></button></header>
   <div className="cat-options">{catBreeds.map(cat=><button key={cat.id} aria-label={cat.name} aria-pressed={selected===cat.id} onClick={()=>onSelect(cat.id)}><CatPortrait cat={cat}/><span><strong>{cat.name}</strong></span><i>{selected===cat.id?<Check size={17}/>:null}</i></button>)}</div>
  </section>
 </div>;
}
