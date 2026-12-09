import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneApertures} from '../client/revamp/scene-apertures.mjs';
test('all incoming scene apertures have zero area before their scroll trigger',()=>{
 for(const [name,[start,end]] of Object.entries(sceneApertures)){
  if(start.startsWith('ellipse')||start.startsWith('circle'))assert.match(start,/\(0%/);
  else if(start.startsWith('inset')){const n=start.split('round')[0].match(/\d+(?:\.\d+)?/g).map(Number);assert.ok(n[0]+n[2]===100||n[1]+n[3]===100,name);}
  else {const n=start.match(/\d+(?:\.\d+)?/g).map(Number);let twiceArea=0;for(let i=0;i<n.length;i+=2){const j=(i+2)%n.length;twiceArea+=n[i]*n[j+1]-n[j]*n[i+1];}assert.equal(twiceArea,0,name);}
  assert.notEqual(start,end,name);
 }
 assert.equal(new Set(Object.values(sceneApertures).map(s=>s[0])).size,Object.keys(sceneApertures).length);
});

test('the sequence includes corner and edge origins rather than repeated central openings',()=>{
 assert.match(sceneApertures.story[0],/at 0% 0%/);
 assert.match(sceneApertures.services[0],/at 100% 100%/);
 const edge=sceneApertures.field[0].match(/\d+(?:\.\d+)?/g).map(Number);
 assert.ok(edge.filter((_,i)=>i%2===0).every(x=>x===100));
 assert.match(sceneApertures.together[0],/inset\(100% 0% 0% 0%/);
});
