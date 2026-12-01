export type Zone = 'courtyard' | 'garden' | 'observatory';
export const zones: {id:Zone; name:string; subtitle:string; z:number; spawn:{x:number;z:number}}[] = [
  {id:'courtyard',name:'The Courtyard',subtitle:'Selected work & recent AX projects',z:0,spawn:{x:0,z:13}},
  {id:'garden',name:'The Glasshouse',subtitle:'A botanical hideaway',z:100,spawn:{x:0,z:114}},
  {id:'observatory',name:'The Harbor',subtitle:'Sea air & a little climbing',z:200,spawn:{x:0,z:214}},
];
export const portals: {x:number;z:number;to:Zone;label:string}[] = [
  {x:-19,z:23,to:'garden',label:'THE GLASSHOUSE'}, {x:19,z:23,to:'observatory',label:'THE HARBOR'},
  {x:-19,z:123,to:'courtyard',label:'THE COURTYARD'}, {x:19,z:123,to:'observatory',label:'THE HARBOR'},
  {x:-19,z:223,to:'garden',label:'THE GLASSHOUSE'}, {x:19,z:223,to:'courtyard',label:'THE COURTYARD'},
];
export function zoneAt(z:number):Zone { return z>150?'observatory':z>50?'garden':'courtyard'; }
