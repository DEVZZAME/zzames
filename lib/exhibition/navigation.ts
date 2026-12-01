/** Navigation stays on the plaza and outside the solid terminal plinths. */
import { playPlatforms } from './play-layout.ts';
import { rooftopPlatforms } from './adventure-layout.ts';
export type Point = { x:number; z:number };
export const bounds={minX:-22,maxX:22,minZ:-14,maxZ:232};
export type Obstacle=Point & {halfWidth:number;halfDepth:number;height:number};
export const obstacles:Obstacle[]=[
 ...[0,100,200].flatMap(center=>[-1,1].map(side=>({x:side*16,z:center+3,halfWidth:3.8,halfDepth:1.1,height:.75}))),
 ...playPlatforms.map(p=>({x:p.x,z:p.z,halfWidth:p.width/2+.3,halfDepth:p.depth/2+.3,height:p.height})),
 ...rooftopPlatforms.map(p=>({x:p.x,z:p.z,halfWidth:p.width/2,halfDepth:p.depth/2,height:p.height})),
 // Greenhouse structural posts and the harbor's striped changing huts.
 ...[-1,1].flatMap(side=>[88,96,104].map(z=>({x:side*20,z,halfWidth:.45,halfDepth:.45,height:8}))),
 ...[-16,-10].map(x=>({x,z:189,halfWidth:2.1,halfDepth:2.1,height:4.5})),
 ...[-1,1].flatMap(side=>[
  {x:side*9,z:5,halfWidth:1.95,halfDepth:1.95,height:.7},
  {x:side*9,z:5,halfWidth:.4,halfDepth:.4,height:5.8},
  {x:side*8,z:8,halfWidth:2.2,halfDepth:.9,height:.73},
  {x:side*20,z:17,halfWidth:2.8,halfDepth:1.1,height:.75},
 ]),
 {x:0,z:98,halfWidth:3.5,halfDepth:3.5,height:.55},
 {x:0,z:98,halfWidth:1.8,halfDepth:1.8,height:4.3},
 ...[-1,1].flatMap(side=>[0,1,2,3].flatMap(i=>[
  {x:side*(11+(i%2)*5),z:91+i*10,halfWidth:1.9,halfDepth:1.9,height:.7},
  {x:side*(11+(i%2)*5),z:91+i*10,halfWidth:.4,halfDepth:.4,height:5.8},
 ])),
 ...[-1,1].flatMap(side=>[
  {x:side*7,z:114,halfWidth:2.2,halfDepth:1.2,height:.73},
  {x:side*7,z:119,halfWidth:3.8,halfDepth:1.1,height:.75},
 ]),
];
const contains=(o:Obstacle,x:number,z:number)=>Math.abs(x-o.x)<o.halfWidth&&Math.abs(z-o.z)<o.halfDepth;
const insideBounds=(x:number,z:number)=>[0,100,200].some(center=>z>=center-14&&z<=center+32)&&x>=bounds.minX&&x<=bounds.maxX;
export function canWalk(x:number,z:number,feetHeight=0) {
 return insideBounds(x,z)&&!obstacles.some(o=>contains(o,x,z)&&feetHeight<o.height-.025);
}
/** Only surfaces beneath the feet can support a landing; never snap up through a wall. */
export function supportHeight(x:number,z:number,feetHeight:number){
 return obstacles.reduce((height,o)=>contains(o,x,z)&&o.height<=feetHeight+.025?Math.max(height,o.height):height,0);
}
export function findPath(from:Point,to:Point,fromHeight=0,toHeight=0):Point[] {
  // A click-to-walk route may start on a bench, but must still route around other furniture.
  const solids=obstacles.filter(o=>!(contains(o,from.x,from.z)&&fromHeight>=o.height-.025));
  const passable=(x:number,z:number)=>insideBounds(x,z)&&!solids.some(o=>contains(o,x,z));
  if(!passable(from.x,from.z)||!canWalk(to.x,to.z,toHeight))return [];
  const step=.5;
  const snap=(p:Point):Point|null=>{
    const x=Math.round(p.x/step)*step,z=Math.round(p.z/step)*step;
    const candidates:Point[]=[];
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)candidates.push({x:x+dx*step,z:z+dz*step});
    candidates.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
    return candidates.find(c=>{
      for(let i=0;i<=10;i++){const t=i/10;if(!passable(p.x+(c.x-p.x)*t,p.z+(c.z-p.z)*t))return false;}
      return true;
    })??null;
  };
  const start=snap(from),goal=snap(to);if(!start||!goal)return [];
  const key=(p:Point)=>`${p.x},${p.z}`;
  const queue=[start];const came=new Map<string,Point|null>([[key(start),null]]);
  const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
  for(let i=0;i<queue.length;i++){
    const current=queue[i];
    if(key(current)===key(goal)){
      const path:Point[]=[];let cursor:Point|null=current;
      while(cursor){path.unshift(cursor);cursor=came.get(key(cursor))??null;}
      if(Math.hypot(path[0].x-from.x,path[0].z-from.z)<.01)path.shift();path.push(to);return path;
    }
    for(const [dx,dz] of dirs){
      const next={x:current.x+dx*step,z:current.z+dz*step};
      if(came.has(key(next))||!passable(next.x,next.z)||!passable(next.x,current.z)||!passable(current.x,next.z))continue;
      came.set(key(next),current);queue.push(next);
    }
  }
  return [];
}
