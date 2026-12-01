export const DOUBLE_TAP_MS=300;
const directions=new Set(['up','down','left','right']);
/** Only fresh presses count. Holding a key (including OS repeat) never starts a boost. */
export function createBoostInput(){
 const held=new Set<string>(),taps=new Map<string,number>();let active=false;
 return {
  press(action:string,now:number){
   if(!directions.has(action)||held.has(action))return active;
   const previous=taps.get(action);held.add(action);
   if(previous!==undefined&&now-previous<=DOUBLE_TAP_MS&&now>=previous)active=true;
   taps.set(action,now);return active;
  },
  release(action:string){held.delete(action);if(!held.size)active=false;return active;},
  reset(){held.clear();taps.clear();active=false;},
  get active(){return active;},
 };
}
