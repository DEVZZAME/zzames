import type { RefObject } from 'react';
import { zones, type Zone } from '@/lib/exhibition/museum-layout';
import { finds } from '@/lib/exhibition/play-layout';
import { raceCheckpoints, rooftopPlatforms } from '@/lib/exhibition/adventure-layout';

export function MuseumMiniMap({zone,dot,collected,raceCheckpoint}:{zone:Zone;dot:RefObject<SVGCircleElement|null>;collected:string[];raceCheckpoint?:number}){
 const location=zones.find(item=>item.id===zone)!;
 return <svg viewBox="0 0 120 120" aria-label={`Current location: ${location.name}`}>
  <rect x="10" y="8" width="100" height="104" rx="3" fill={zone==='garden'?'#cfddbd':zone==='observatory'?'#c4e0e7':'#e8e4d6'}/>
  {zone==='courtyard'?<><path d="M15 20H105M15 20V64M105 20V64" stroke="#bfb8a4" strokeWidth="5" fill="none"/><rect x="50" y="18" width="20" height="5" fill="#728b7a"/><path d="M26 39L34 45M86 45L94 39M18 68L28 72M92 72L102 68" stroke="#728b7a" strokeWidth="4"/><circle cx="42" cy="52" r="7" fill="#a7b497"/><circle cx="78" cy="52" r="7" fill="#a7b497"/></>:zone==='garden'?<><rect x="19" y="16" width="82" height="35" fill="none" stroke="#709783" strokeWidth="2"/><path d="M60 18V108M15 65H105M15 90H105" stroke="#faf5df" strokeWidth="7"/><circle cx="60" cy="38" r="6" fill="#92b8ac"/>{[28,92].flatMap(x=>[28,48,72].map(y=><circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#8fa878"/>))}</>:<><rect x="15" y="25" width="90" height="83" fill="#caba96"/><path d="M24 25V108M40 25V108M56 25V108M72 25V108M88 25V108" stroke="#b5a381" strokeWidth=".7"/><circle cx="92" cy="19" r="6" fill="#faf3df" stroke="#6996b0" strokeWidth="2"/><path d="M28 27H40M28 34H40" stroke="#7091a4" strokeWidth="5"/><path d="M73 38L68 45L74 52L70 58" stroke="#ac895a" strokeWidth="5"/></>}
  <rect x="17" y="85" width="10" height="5" fill="#b88767"/><rect x="93" y="85" width="10" height="5" fill="#b88767"/>
  {zone==='courtyard'&&<path d="M70 22H82" stroke="#a17a67" strokeWidth="4"><title>BCAVE / AX</title></path>}
  {rooftopPlatforms.filter(p=>p.zone===zone).map((p,i)=><rect key={i} x={60+(p.x-p.width/2)*2} y={14+(p.z-location.z+14-p.depth/2)*2} width={p.width*2} height={p.depth*2} fill={zone==='observatory'?'#789aa5':'#d5c9aa'} stroke="#faf4df" strokeWidth=".7"/>)}
  {zone==='observatory'&&raceCheckpoint!==undefined&&<><polyline points={raceCheckpoints.map(p=>`${60+p.x*2},${14+(p.z-location.z+14)*2}`).join(' ')} fill="none" stroke="#fff5d7" strokeWidth="1.5" strokeDasharray="2 2"/>{raceCheckpoints.map((p,i)=><circle key={i} cx={60+p.x*2} cy={14+(p.z-location.z+14)*2} r={i===raceCheckpoint?3:2} fill={i===raceCheckpoint?'#c88c29':i<raceCheckpoint?'#537653':'#fff5d7'}><title>{`Roof ${i+1}${i===raceCheckpoint?' — next':''}`}</title></circle>)}</>}
  {finds.filter(find=>find.zone===zone&&!collected.includes(find.id)).map(find=><circle key={find.id} cx={60+find.x*2} cy={14+(find.z-location.z+14)*2} r={find.kind==='treat'?2.5:1.8} fill={find.kind==='fish'?'#d2a74c':find.kind==='treat'?'#bf7d7c':'#8b8178'}/>)}
  <circle ref={dot} cx="60" cy="68" r="4" fill="#345d49" stroke="#fff9ed" strokeWidth="2"/>
 </svg>;
}
