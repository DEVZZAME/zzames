import test from 'node:test';
import assert from 'node:assert/strict';
import {createBoostInput} from './boost.ts';
import {canCollect,savedFinds,finds,playPlatforms} from './play-layout.ts';
import {canWalk,findPath,supportHeight} from './navigation.ts';
import {zones} from './museum-layout.ts';
import {catBreeds,isCatId} from './cat-breeds.ts';

test('a second press boosts only the same direction within the tap window',()=>{
 const input=createBoostInput();assert.equal(input.press('up',0),false);input.release('up');
 assert.equal(input.press('right',120),false);input.release('right');
 assert.equal(input.press('up',250),true);input.release('up');
 assert.equal(input.press('up',800),false);
});
test('holding or repeating a key is not a double tap; reset prevents sticky boost',()=>{
 const input=createBoostInput();input.press('up',0);
 assert.equal(input.press('up',100),false);input.release('up');
 assert.equal(input.press('up',200),true);
 input.press('right',220);input.release('up');assert.equal(input.active,true);
 input.release('right');assert.equal(input.active,false);
 input.press('right',250);assert.equal(input.active,true);input.reset();
 assert.equal(input.active,false);assert.equal(input.press('right',270),false);
 assert.equal(input.press('jump',290),false);assert.equal(input.press('run',300),false);
});
test('a find requires proximity in both the ground plane and jump height',()=>{
 const treat={kind:'treat',x:5,y:4.2,z:192};
 assert.equal(canCollect(treat,{x:5,y:0,z:192}),false);
 assert.equal(canCollect(treat,{x:5,y:3,z:192}),true);
 assert.equal(canCollect(treat,{x:9,y:3,z:192}),false);
 const mouse={kind:'mouse',x:0,y:.28,z:0};
 assert.equal(canCollect(mouse,{x:0,y:0,z:0}),true);
 assert.equal(canCollect(mouse,{x:0,y:3,z:0}),false);
});
test('persisted finds are validated and deduplicated; unknown cats cannot load',()=>{
 assert.deepEqual(savedFinds(['c-f1','bogus','c-f1',3,'g-t1']),['c-f1','g-t1']);
 assert.deepEqual(savedFinds({id:'c-f1'}),[]);
 for(const cat of catBreeds)assert.equal(isCatId(cat.id),true);
 assert.equal(isCatId('unknown'),false);assert.equal(isCatId(null),false);
});
test('ground collectibles and mouse homes are reachable in every room',()=>{
 for(const find of finds.filter(find=>find.kind!=='treat')){
  const spawn=zones.find(zone=>zone.id===find.zone).spawn;
  assert.ok(canWalk(find.x,find.z),find.id);
  assert.deepEqual(findPath(spawn,find).at(-1),find,find.id);
 }
});
test('stepping blocks match navigation heights and allow supported landings',()=>{
 for(const p of playPlatforms){assert.equal(canWalk(p.x,p.z),false);assert.equal(canWalk(p.x,p.z,p.height),true);assert.equal(supportHeight(p.x,p.z,p.height+.2),p.height);}
});
