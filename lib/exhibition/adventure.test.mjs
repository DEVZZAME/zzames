import test from 'node:test';
import assert from 'node:assert/strict';
import {activitySpots,nearbyActivity,secretArrival,secretExit,raceCheckpoints,rooftopPlatforms,idlePose} from './adventure-layout.ts';
import {newRace,startRace,advanceRace,validBest,formatRaceTime} from './race.ts';
import {findPath,canWalk,supportHeight} from './navigation.ts';
import {zones} from './museum-layout.ts';
import {resolveCatId,catBreeds} from './cat-breeds.ts';
import {grounded,requestJump,advanceJump} from './jump.ts';

test('ground activities can be reached automatically, without crossing furniture',()=>{
 for(const spot of activitySpots.filter(spot=>spot.y===0)){
  assert.ok(canWalk(spot.x,spot.z),spot.id);
  assert.deepEqual(findPath(zones.find(z=>z.id===spot.zone).spawn,spot).at(-1),spot,spot.id);
 }
});
test('secret passage arrives on its roof, with a reachable return box and safe exit',()=>{
 assert.equal(supportHeight(secretArrival.x,secretArrival.z,secretArrival.y),secretArrival.y);
 const door=activitySpots.find(s=>s.kind==='return');
 assert.deepEqual(findPath(secretArrival,door,secretArrival.y,door.y).at(-1),door);
 assert.ok(canWalk(secretExit.x,secretExit.z));
 assert.equal(nearbyActivity({...door,y:0},'courtyard'),null);
 assert.equal(nearbyActivity(door,'courtyard').kind,'return');
});
test('rooftop checkpoints are actual solid landing surfaces',()=>{
 for(const gate of raceCheckpoints){assert.equal(supportHeight(gate.x,gate.z,gate.y),gate.y);assert.ok(canWalk(gate.x,gate.z,gate.y));}
 for(const p of rooftopPlatforms){assert.equal(canWalk(p.x,p.z),false);assert.ok(canWalk(p.x,p.z,p.height));}
});
test('the ordered route can be completed with normal-speed triple jumps',()=>{
 let state=startRace(newRace()),from={x:5,y:0,z:205};
 // Include the two intermediate stepping blocks and the linking timber bridge.
 const route=[raceCheckpoints[0],{x:7,y:1.5,z:198},raceCheckpoints[1],{x:5,y:3,z:192},raceCheckpoints[2],raceCheckpoints[3],{x:14,y:4.7,z:194.6},raceCheckpoints[4]];
 for(const goal of route){
  let p={...from},jump=grounded(from.y),landed=false;
  for(let i=0;i<420;i++){
   if(i===0||(jump.velocity<.3&&jump.count<3))jump=requestJump(jump);
   const dx=goal.x-p.x,dz=goal.z-p.z,distance=Math.hypot(dx,dz),step=Math.min(distance,6.5/120);
   if(distance>.01){const x=p.x+dx/distance*step,z=p.z+dz/distance*step;if(canWalk(x,p.z,jump.height))p.x=x;if(canWalk(p.x,z,jump.height))p.z=z;}
   jump=advanceJump(jump,1/120,supportHeight(p.x,p.z,jump.height));p.y=jump.height;
   state=advanceRace(state,1/120,p,jump.count===0,true);
   if(i>5&&jump.count===0&&Math.hypot(goal.x-p.x,goal.z-p.z)<.2&&Math.abs(goal.y-p.y)<.03){landed=true;break;}
  }
  assert.ok(landed,`Landing at ${JSON.stringify(goal)}`);from=goal;
 }
 assert.equal(state.status,'finished');assert.equal(state.checkpoint,5);assert.equal(state.best,state.elapsed);
});
test('race timing pauses with UI, and skipping or flying past a checkpoint does not count',()=>{
 let state=startRace(newRace(25));
 assert.deepEqual(advanceRace(state,10,raceCheckpoints[0],true,false),state);
 state=advanceRace(state,2,raceCheckpoints[1],true,true);assert.equal(state.checkpoint,0);
 state=advanceRace(state,2,raceCheckpoints[0],false,true);assert.equal(state.checkpoint,0);
 for(const gate of raceCheckpoints)state=advanceRace(state,1,gate,true,true);
 assert.equal(state.status,'finished');assert.equal(state.best,9);
 assert.deepEqual(advanceRace(state,100,raceCheckpoints[4],true,true),state);
 let slower=startRace(state);for(const gate of raceCheckpoints)slower=advanceRace(slower,10,gate,true,true);
 assert.equal(slower.best,9);assert.equal(newRace(slower.best).elapsed,0);
 assert.equal(validBest(-1),null);assert.equal(validBest(Infinity),null);assert.equal(validBest('12'),null);assert.equal(formatRaceTime(61.25),'01:01.25');assert.equal(formatRaceTime(59.999),'01:00.00');
});
test('idle poses respect reduced motion; a deliberate nap is still available',()=>{
 assert.equal(idlePose(6,false,false),'groom');assert.equal(idlePose(14,false,false),'stretch');
 assert.equal(idlePose(6,false,true),'stand');assert.equal(idlePose(0,true,true),'sleep');assert.equal(idlePose(0,false,false),'stand');
});
test('photo-based cat selection migrates earlier saved breeds',()=>{
 assert.equal(catBreeds.length,5);assert.equal(resolveCatId('russian-blue'),'gray');assert.equal(resolveCatId('abyssinian'),'tabby');assert.equal(resolveCatId('aby-siamese'),'brown');
 assert.equal(resolveCatId('tuxedo'),'tuxedo');assert.equal(resolveCatId('unknown'),'gray');
});
