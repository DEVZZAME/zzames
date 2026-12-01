import type { Zone } from './museum-layout';
export type Activity='box'|'secret'|'return'|'nap'|'race';
export type ActivitySpot={id:string;kind:Activity;zone:Zone;x:number;y:number;z:number;label:string};
export const activitySpots:ActivitySpot[]=[
 {id:'box-c',kind:'box',zone:'courtyard',x:4,y:0,z:19,label:'Wear the box'},
 {id:'box-g',kind:'box',zone:'garden',x:5,y:0,z:124,label:'Wear the box'},
 {id:'box-h',kind:'box',zone:'observatory',x:-6,y:0,z:221,label:'Wear the box'},
 {id:'secret',kind:'secret',zone:'courtyard',x:-11,y:0,z:23,label:'Peek inside'},
 {id:'return',kind:'return',zone:'courtyard',x:-16,y:5.6,z:-9,label:'Return to the courtyard'},
 {id:'nap-c',kind:'nap',zone:'courtyard',x:7,y:0,z:24,label:'Nap in the sun'},
 {id:'nap-g',kind:'nap',zone:'garden',x:3.5,y:0,z:117.2,label:'Nap in the sun'},
 {id:'nap-h',kind:'nap',zone:'observatory',x:-4,y:0,z:227,label:'Nap in the sun'},
 {id:'race',kind:'race',zone:'observatory',x:5,y:0,z:205,label:'Start the rooftop run'},
];
export const rooftopPlatforms=[
 {x:-14,z:-8,width:9,depth:8,height:5.6,zone:'courtyard',style:'hideout'},
 {x:7,z:188.7,width:6,depth:5.4,height:4.4,zone:'observatory',style:'roof'},
 {x:13,z:190,width:5,depth:5,height:5.25,zone:'observatory',style:'roof'},
 {x:14,z:194.6,width:3,depth:3.4,height:4.7,zone:'observatory',style:'bridge'},
 {x:17,z:198,width:5,depth:4.5,height:5.1,zone:'observatory',style:'awning'},
] as const;
export const raceCheckpoints=[
 {x:5,y:.8,z:201}, {x:6,y:2.2,z:195}, {x:7,y:4.4,z:188.7}, {x:13,y:5.25,z:190}, {x:17,y:5.1,z:198},
];
export const secretArrival={x:-13,y:5.6,z:-6},secretExit={x:-8,y:0,z:23};
export function nearbyActivity(position:{x:number;y:number;z:number},zone:Zone){
 return activitySpots.filter(spot=>spot.zone===zone&&Math.abs(position.y-spot.y)<.65&&Math.hypot(position.x-spot.x,position.z-spot.z)<3)
  .sort((a,b)=>Math.hypot(position.x-a.x,position.z-a.z)-Math.hypot(position.x-b.x,position.z-b.z))[0]??null;
}
export type CatPose='stand'|'groom'|'stretch'|'sleep';
export function idlePose(seconds:number,resting:boolean,reduced:boolean):CatPose{
 if(resting)return 'sleep';if(reduced)return 'stand';
 const phase=seconds%24;return phase>=5&&phase<10?'groom':phase>=13&&phase<16?'stretch':'stand';
}
