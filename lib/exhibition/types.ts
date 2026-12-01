import type { Zone } from './museum-layout';
import type { CatId } from './cat-breeds';
import type { ActivitySpot, CatPose } from './adventure-layout';
import type { RaceState } from './race';
export type AdventureState={action:ActivitySpot|null;carrying:boolean;pose:CatPose;race:RaceState;secretFound:boolean};
import type { AboutProfile, CareerBlock, EducationBlock, StackGroup, ProjectStory } from '@/lib/home-content';

export type Section = 'about' | 'projects' | 'career' | 'stack';
export type View = 'explore' | 'works' | 'about';
export type GalleryData = { projects: ProjectStory[]; about: AboutProfile; career: CareerBlock[]; stack: StackGroup[]; education: EducationBlock[]; extra: CareerBlock[] };
export type Target = { section: Section; projectIndex?: number; x: number; z: number };
export type Panel = { section: Section; mode: 'page' | 'hologram'; projectIndex?: number; x?:number; z?:number } | null;
export const exhibits = [
  { x:0, y:3.6, z:-10, angle:0, width:8, height:4.8, approach:{x:0,z:-4}, label:'SCRAPING', color:'#4f7c76' },
  { x:-16, y:3.1, z:-2, angle:.6, width:6, height:4.2, approach:{x:-12,z:2}, label:'SMS AGENT', color:'#ad7946' },
  { x:16, y:3.1, z:-2, angle:-.6, width:6, height:4.2, approach:{x:12,z:2}, label:'AUTH', color:'#a9674c' },
  { x:-19, y:3, z:13, angle:1.05, width:6, height:4.1, approach:{x:-14,z:15}, label:'CONTRACT', color:'#6c7e8f' },
  { x:19, y:3, z:13, angle:-1.05, width:6, height:4.1, approach:{x:14,z:15}, label:'MICROSERVICES', color:'#778455' },
  { x:8, y:3.3, z:-10, angle:-.15, width:6, height:4.2, approach:{x:8,z:-4}, label:'BCAVE / AX', color:'#a17a67' },
];
export const profileStation={x:-7,z:-7};
export type WorldCallbacks = {
  onAdventure:(state:AdventureState)=>void;
  onNotice:(message:string)=>void;
  onCollect:(ids:string[],message:string|null)=>void;
  onBoost:(active:boolean)=>void;
  onZone:(zone:Zone)=>void;
  onNear:(target:Target|null)=>void;
  onOpen:(target:Target)=>void;
  onPosition:(x:number,z:number)=>void;
  onProject:(x:number,y:number)=>void;
};
export type World = {
  interact:()=>void;
  dropBox:()=>void;
  cancelRace:()=>void;
  guideTo:(kind:'box'|'secret'|'race'|'nap')=>void;
  setCat:(id:CatId)=>void;
  setInputLocked:(locked:boolean)=>void;
  travel:(zone:Zone)=>void;
  walkToExhibit:(index:number)=>void;
  dispose:()=>void;
  setView:(view:View,projectIndex:number)=>void;
  setKey:(key:string,down:boolean)=>void;
  setPanel:(panel:Panel)=>void;
  setPaused:(paused:boolean)=>void;
  resetView:()=>void;
};
