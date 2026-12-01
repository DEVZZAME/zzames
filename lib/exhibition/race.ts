import { raceCheckpoints } from './adventure-layout.ts';
export type RaceState={status:'idle'|'running'|'finished';elapsed:number;checkpoint:number;best:number|null};
export const validBest=(value:unknown):number|null=>typeof value==='number'&&Number.isFinite(value)&&value>0?value:null;
export const newRace=(best:number|null=null):RaceState=>({status:'idle',elapsed:0,checkpoint:0,best});
export const startRace=(state:RaceState):RaceState=>({...state,status:'running',elapsed:0,checkpoint:0});
/** Checkpoints require a landing, in order; flying over a roof never counts. */
export function advanceRace(state:RaceState,dt:number,position:{x:number;y:number;z:number},grounded:boolean,active:boolean):RaceState{
 if(state.status!=='running'||!active)return state;
 const next={...state,elapsed:state.elapsed+dt},gate=raceCheckpoints[state.checkpoint];
 if(grounded&&Math.hypot(position.x-gate.x,position.z-gate.z)<1.65&&Math.abs(position.y-gate.y)<.16){
  next.checkpoint++;if(next.checkpoint===raceCheckpoints.length){next.status='finished';next.best=Math.min(state.best??Infinity,next.elapsed);}
 }
 return next;
}
export function formatRaceTime(seconds:number){const ticks=Math.round(seconds*100);return `${Math.floor(ticks/6000).toString().padStart(2,'0')}:${((ticks%6000)/100).toFixed(2).padStart(5,'0')}`;}
