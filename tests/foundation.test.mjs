import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceTrail} from '../client/editorial/fluid-state.mjs';
test('fluid disturbances expire by elapsed time and history remains bounded',()=>{
 let points=[];
 for(let i=0;i<40;i++)points=advanceTrail(points,{x:i,y:0},i*10);
 assert.ok(points.length<=12);
 assert.equal(advanceTrail(points,null,2000).length,0);
});
test('a stationary pointer does not accumulate duplicate disturbances',()=>{
 let points=advanceTrail([],{x:10,y:10},0);
 points=advanceTrail(points,{x:10,y:10},10);
 assert.equal(points.length,1);
});

import worker from '../dist/server/index.js';
import {localAssets} from '../worker/local-assets.js';
const env={ASSETS:localAssets('dist/assets')};
test('project navigation puts the project heading before its action, without eyebrow labels',async()=>{
 const html=await(await worker.fetch(new Request('https://madebeside.com/portfolio/never-gets-old/'),env)).text();
 assert.doesNotMatch(html,/<span>Next project<\/span>/);
 assert.doesNotMatch(html,/<p>Independent spec film<\/p><h1>/);
});
test('work is a direct vertical catalogue without drag or mode controls',async()=>{
 const html=await(await worker.fetch(new Request('https://madebeside.com/portfolio/'),env)).text();
 assert.equal((html.match(/class="paper-project project-/g)||[]).length,3);
 assert.doesNotMatch(html,/scroll \/ drag|spatial-work|List view|Drag to explore|data-chapter="work-film"/);
});
