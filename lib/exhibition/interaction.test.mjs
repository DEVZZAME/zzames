import test from 'node:test';
import assert from 'node:assert/strict';
import {pickExhibit} from './interaction.ts';
const candidate=(target,distance,screenX=0,visible=true)=>({target,distance,screenX,screenY:0,visible});
test('E can open the central artwork from the entrance instead of requiring close proximity',()=>{
 assert.equal(pickExhibit([candidate('side',14,.9),candidate('center',17,0)]),'center');
});
test('nearby artwork has priority; distant and off-screen artwork does not',()=>{
 assert.equal(pickExhibit([candidate('near',3,.8),candidate('center',17)]),'near');
 assert.equal(pickExhibit([candidate('outside',25),candidate('behind',10,0,false)]),null);
 assert.equal(pickExhibit([]),null);
});
