import type { Zone } from './museum-layout';
export type FindKind='fish'|'treat'|'mouse';
export type Find={id:string;kind:FindKind;zone:Zone;x:number;y:number;z:number};
export const finds:Find[]=[
 {id:'c-f1',kind:'fish',zone:'courtyard',x:0,y:1.2,z:8},
 {id:'c-f2',kind:'fish',zone:'courtyard',x:-4,y:1.2,z:0},
 {id:'c-f3',kind:'fish',zone:'courtyard',x:12,y:1.2,z:10},
 {id:'c-f4',kind:'fish',zone:'courtyard',x:0,y:1.2,z:22},
 {id:'c-t1',kind:'treat',zone:'courtyard',x:8,y:2,z:8},
 {id:'c-t2',kind:'treat',zone:'courtyard',x:-16,y:2,z:3},
 {id:'c-m1',kind:'mouse',zone:'courtyard',x:-7,y:.28,z:18},
 {id:'g-f1',kind:'fish',zone:'garden',x:-3,y:1.2,z:113},
 {id:'g-f2',kind:'fish',zone:'garden',x:3,y:1.2,z:108},
 {id:'g-f3',kind:'fish',zone:'garden',x:-7,y:1.2,z:94},
 {id:'g-f4',kind:'fish',zone:'garden',x:8,y:1.2,z:124},
 {id:'g-t1',kind:'treat',zone:'garden',x:-7,y:2,z:114},
 {id:'g-t2',kind:'treat',zone:'garden',x:-6,y:3.3,z:100},
 {id:'g-m1',kind:'mouse',zone:'garden',x:7,y:.28,z:108},
 {id:'h-f1',kind:'fish',zone:'observatory',x:0,y:1.2,z:210},
 {id:'h-f2',kind:'fish',zone:'observatory',x:-5,y:1.2,z:201},
 {id:'h-f3',kind:'fish',zone:'observatory',x:14,y:1.2,z:215},
 {id:'h-f4',kind:'fish',zone:'observatory',x:-12,y:1.2,z:226},
 {id:'h-t1',kind:'treat',zone:'observatory',x:5,y:4.2,z:192},
 {id:'h-t2',kind:'treat',zone:'observatory',x:-16,y:2,z:203},
 {id:'h-m1',kind:'mouse',zone:'observatory',x:-11,y:.28,z:204},
];
/** Shared by the visible stepping blocks and the collision/navigation system. */
export const playPlatforms=[
 {x:-6,z:106,width:2.5,depth:2.5,height:.55,zone:'garden'},
 {x:-8,z:103,width:2.5,depth:2.5,height:1.3,zone:'garden'},
 {x:-6,z:100,width:2.5,depth:2.5,height:2.1,zone:'garden'},
 {x:5,z:201,width:2.5,depth:2.5,height:.8,zone:'observatory'},
 {x:7,z:198,width:2.5,depth:2.5,height:1.5,zone:'observatory'},
 {x:6,z:195,width:2.5,depth:2.5,height:2.2,zone:'observatory'},
 {x:5,z:192,width:2.5,depth:2.5,height:3,zone:'observatory'},
] as const;
export function canCollect(find:{x:number;y:number;z:number;kind:FindKind},player:{x:number;y:number;z:number}){
 const distance=Math.hypot(find.x-player.x,find.z-player.z);
 return distance<(find.kind==='mouse'?1.35:1.55)&&Math.abs(find.y-(player.y+(find.kind==='mouse'?.35:1.2)))<1.05;
}
export function savedFinds(value:unknown):string[]{return Array.isArray(value)?[...new Set(value.filter((id):id is string=>typeof id==='string'&&finds.some(find=>find.id===id)))]:[];}
