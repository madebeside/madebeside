import test from 'node:test';
import assert from 'node:assert/strict';
import {wavePaths,waveTargets,headlineWeight,sheetGeometry,sheetMask} from '../client/paper/motion-model.mjs';
import worker from '../dist/server/index.js';
import {localAssets} from '../worker/local-assets.js';
const env={ASSETS:localAssets('dist/assets')};
test('all section wave keyframes share the same curve topology for continuous interpolation',()=>{
 const topology=path=>path.match(/[A-Za-z]/g).join('');
 const count=path=>path.match(/-?\d+(?:\.\d+)?/g).length;
 for(const p of [...wavePaths,...waveTargets]){assert.equal(topology(p),'MCCCLLZ');assert.equal(count(p),count(wavePaths[0]));assert.ok(p.endsWith('L1200 180 L0 180Z'));}
});
test('headline thinning stays local and bounded and recovers its resting weight outside the pointer radius',()=>{
 assert.equal(headlineWeight(0,100),200);assert.equal(headlineWeight(150,100),900);assert.equal(headlineWeight(1000,100),900);
 assert.ok(headlineWeight(40,100)<headlineWeight(100,100));assert.equal(headlineWeight(-1,100),200);
});
test('reference homepage preserves real destinations and readable semantic content',async()=>{
 const html=await(await worker.fetch(new Request('https://madebeside.com/'),env)).text();
 for(const text of ['Selected work.','A creative partner,','From the first idea','Peter A Jaciw','/portfolio/never-gets-old/','/services/content-production/','/portfolio/photography/'])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/SAMPLE TESTIMONIAL|Placeholder|ILLUSTRATIVE CAMPAIGN|hero-production.png|data-chapter=/);
 assert.match(html,/aria-label="Next film"/);assert.match(html,/aria-controls="mobile-links"/);
 assert.match(html,/<nav[^>]*id="mobile-links"[^>]*inert=""/);
});

test('screen wipe overlap begins the next entrance exactly at the outgoing exit',()=>{
 for(const h of [500,844,932,1080])for(const content of [400,900,1600])for(const first of [true,false]){const g=sheetGeometry(h,content,first,false);assert.ok(Math.abs(g.height-g.overlap-g.entry-g.read)<1e-8);assert.equal(g.next,g.entry+g.read);assert.ok(g.read>=0);assert.ok(Math.abs(g.height-h-g.entry-g.read-g.exit)<1e-8);}
 assert.equal(sheetGeometry(932,500,false,true).overlap,0);
});
test('varied mask origins cover the viewport completely and reverse deterministically',()=>{
 const kinds=['rise','right','round','corner','down'];for(const kind of kinds){assert.equal(sheetMask(kind,0),'inset(100% 0% 0% 0%)');assert.equal(sheetMask(kind,1),'inset(0% 0% 0% 0%)');const middle=sheetMask(kind,.5);sheetMask(kind,.9);assert.equal(sheetMask(kind,.5),middle);assert.doesNotMatch(middle,/NaN|Infinity/);}assert.equal(new Set(kinds.map(k=>sheetMask(k,.5))).size,5);
});
test('new reference exposes a real work carousel, accessible review controls and all services',async()=>{
 const html=await(await worker.fetch(new Request('https://madebeside.com/'),env)).text();
 assert.match(html,/aria-label="Previous film"/);assert.match(html,/aria-label="Next film"/);
 assert.match(html,/id="reviews"/);assert.match(html,/class="hero-diamond"/);
 assert.equal((html.match(/class="service-item"/g)||[]).length,3);
 assert.match(html,/Working with Spencer and Danny/);
 assert.doesNotMatch(html,/Review placeholder|Project placeholder|Client review to be added/);
});
