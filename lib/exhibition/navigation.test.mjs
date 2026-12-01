import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalk,findPath,obstacles,supportHeight} from './navigation.ts';
import {movementKey,movementVector} from './input.ts';
import {zones,portals} from './museum-layout.ts';
import {grounded,requestJump,advanceJump} from './jump.ts';
test('physical WASD is independent of keyboard language',()=>{
 assert.equal(movementKey('KeyW','ㅈ'),'up');assert.equal(movementKey('KeyA','ㅁ'),'left');assert.equal(movementKey('ArrowRight',''),'right');
});
test('camera-relative movement normalizes diagonals',()=>{
 const v=movementVector(new Set(['up','right']),0);assert.ok(Math.abs(Math.hypot(v.x,v.z)-1)<1e-10);
 assert.ok(Math.abs(movementVector(new Set(['up']),Math.PI/2).x+1)<1e-10);
 assert.deepEqual(movementVector(new Set(['left','right']),0),{x:0,z:0});
});
test('planters, benches and gaps between rooms are solid',()=>{
 for(const o of obstacles)assert.equal(canWalk(o.x,o.z),false);
 for(const [x,z] of [[-23,0],[23,0],[0,-15],[0,50],[0,150],[0,233]])assert.equal(canWalk(x,z),false);
});
function checkRoute(from,to){
 const path=findPath(from,to);assert.deepEqual(path.at(-1),to);let previous=from;
 for(const p of path){for(let t=0;t<=1;t+=.1)assert.equal(canWalk(previous.x+(p.x-previous.x)*t,previous.z+(p.z-previous.z)*t),true);previous=p;}
}
test('every project is reachable from the entrance and another exhibit',()=>{
 const points=[{x:0,z:13},{x:0,z:-4},{x:-12,z:2},{x:12,z:2},{x:-14,z:15},{x:14,z:15},{x:-7,z:-7},{x:8,z:-4}];
 for(const from of points)for(const to of points)checkRoute(from,to);
});
test('all portal thresholds are reachable and arrivals are outside them',()=>{
 for(const zone of zones){assert.equal(canWalk(zone.spawn.x,zone.spawn.z),true);for(const portal of portals.filter(p=>Math.abs(p.z-zone.z)<40)){checkRoute(zone.spawn,{x:portal.x,z:portal.z});assert.ok(Math.hypot(portal.x-zone.spawn.x,portal.z-zone.spawn.z)>3);}}
});
test('three jumps add height, extra presses do not; landing restores the count',()=>{
 let state=grounded(),previousPeak=0;
 for(let jump=1;jump<=3;jump++){
  state=requestJump(state);assert.equal(state.count,jump);
  for(let i=0;i<20;i++)state=advanceJump(state,1/60);
  assert.ok(state.height>previousPeak);previousPeak=state.height;
 }
 assert.deepEqual(requestJump(state),state);
 let fullFlip=false;
 for(let i=0;i<180;i++){state=advanceJump(state,1/60);fullFlip ||= state.flip===1;}
 assert.ok(fullFlip);assert.deepEqual(state,grounded());assert.equal(requestJump(state).count,1);
});
test('jump clearance allows benches, but trees and greenhouse columns stay solid',()=>{
 assert.equal(canWalk(8,8,0),false);
 assert.equal(canWalk(8,8,.8),true);
 assert.equal(canWalk(16,3,1),true);
 assert.equal(canWalk(9,5,1),false);
 assert.equal(canWalk(20,96,4),false);
 assert.equal(canWalk(23,0,5),false);
});
test('falling onto a bench lands on its top and permits a fresh triple jump',()=>{
 let state={height:1.5,velocity:-1,count:3,flip:1};
 for(let i=0;i<90;i++)state=advanceJump(state,1/60,supportHeight(8,8,state.height));
 assert.deepEqual(state,grounded(.73));assert.equal(canWalk(8,8,state.height),true);
 assert.equal(requestJump(state).count,1);
 // Walking off the edge falls naturally, without sticking at bench height.
 for(let i=0;i<90;i++)state=advanceJump(state,1/60,supportHeight(8,10,state.height));
 assert.deepEqual(state,grounded());
});
test('jumping from below cannot snap onto a bench; a route can leave a bench top',()=>{
 assert.equal(supportHeight(8,8,.2),0);
 assert.equal(supportHeight(8,8,1),.73);
 const path=findPath({x:8,z:8},{x:0,z:13},.73);
 assert.deepEqual(path.at(-1),{x:0,z:13});
 assert.deepEqual(findPath({x:8,z:8},{x:0,z:13}),[]);
});
test('a moving jump crosses a bench and lands beyond it without entering its side',()=>{
 let z=10,state=requestJump(grounded());
 for(let i=0;i<90;i++){
  const nextZ=z-6.5/60;
  if(canWalk(8,nextZ,state.height))z=nextZ;
  state=advanceJump(state,1/60,supportHeight(8,z,state.height));
 }
 assert.ok(z<7.1);assert.ok(canWalk(8,z,state.height));
});
