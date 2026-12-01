/** Camera-relative input. A Korean IME does not change physical KeyW/KeyA codes. */
export function movementKey(code:string,key:string){
  const physical:Record<string,string>={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',Space:'jump',ShiftLeft:'run',ShiftRight:'run'};
  return physical[code]??({w:'up',a:'left',s:'down',d:'right',' ':'jump',ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'} as Record<string,string>)[key.toLowerCase()]??physical[key];
}
export function movementVector(keys:ReadonlySet<string>,yaw:number){
  let x=Number(keys.has('right'))-Number(keys.has('left'));
  let z=Number(keys.has('down'))-Number(keys.has('up'));
  const length=Math.hypot(x,z);if(length){x/=length;z/=length;}
  return {x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw)};
}
