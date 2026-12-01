export const OPEN_DISTANCE=24;
export type Candidate<T>={target:T;distance:number;screenX:number;screenY:number;visible:boolean};
/** Prefer an exhibit within arm's reach; otherwise use the one facing the camera. */
export function pickExhibit<T>(candidates:Candidate<T>[]):T|null{
 const eligible=candidates.filter(c=>c.distance<=OPEN_DISTANCE&&(c.visible||c.distance<=4.5));
 const score=(c:Candidate<T>)=>c.distance<=4.5?c.distance-10:c.distance*.035+Math.abs(c.screenX)*1.4+Math.abs(c.screenY)*.2;
 eligible.sort((a,b)=>score(a)-score(b));return eligible[0]?.target??null;
}
