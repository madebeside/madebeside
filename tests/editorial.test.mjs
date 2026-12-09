import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import worker from '../dist/server/index.js';
import {localAssets} from '../worker/local-assets.js';
import {pages} from '../scripts/seo.config.mjs';
const env={ASSETS:localAssets('dist/assets')};
const get=path=>worker.fetch(new Request('https://madebeside.com'+path),env);
test('three featured projects are ordinary links, with spec attribution and no unverified metrics',async()=>{
 const home=await(await get('/')).text();assert.match(home,/>Selected work\.</);assert.match(home,/href="\/portfolio\/never-gets-old\/"/);assert.doesNotMatch(home,/<video[^>]*autoplay|82\.3%|29\.2%/);
 const html=await(await get('/portfolio/')).text();
 for(const slug of ['never-gets-old','altree-developments','cravin-sim-golf']){assert.ok(html.includes('href="/portfolio/'+slug+'/"'));assert.ok(html.includes('id="'+slug+'"'));}
 assert.match(html,/Independent spec film/);assert.doesNotMatch(html,/<video[^>]*autoplay/);assert.doesNotMatch(html,/82\.3%|29\.2%|Sample metrics|timeline-selector|<iframe/);
 assert.ok(html.indexOf('id="never-gets-old"')<html.indexOf('id="altree-developments"'));
});
test('case studies have explicit manual playback and all expected films',async()=>{
 const golf=await(await get('/portfolio/cravin-sim-golf/')).text();assert.equal((golf.match(/<video/g)||[]).length,3);assert.match(golf,/controls=""/);assert.doesNotMatch(golf,/autoplay/);
 const altree=await(await get('/portfolio/altree-developments/')).text();assert.equal((altree.match(/class="film-poster"/g)||[]).length,3);assert.doesNotMatch(altree,/<iframe|82\.3%/);
});
test('consolidated URLs permanently redirect with queries, public studio is indexable and owner tools are retained',async()=>{
 for(const [old,to] of [['/approach/','/studio/'],['/services/content-strategy/','/services/campaign-creative-strategy/'],['/services/digital-marketing/','/services/campaign-creative-strategy/']]){const r=await get(old+'?source=a%20b');assert.equal(r.status,301);assert.equal(r.headers.get('location'),to+'?source=a%20b');}
 const studio=await get('/studio/');assert.equal(studio.status,200);assert.equal(studio.headers.get('x-robots-tag'),null);assert.doesNotMatch(await studio.text(),/upload-work|noindex/);
 const owner=await get('/owner/');assert.match(owner.headers.get('x-robots-tag'),/noindex/);assert.match(await owner.text(),/upload-work/);
});
test('all local public links and referenced media resolve without a missing route',async()=>{
 const targets=new Set();for(const route of Object.keys(pages)){const html=await(await get(route)).text();for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g))targets.add(m[1]);}
 for(const target of targets){const r=await get(target);assert.ok(r.status===200||r.status===301||r.status===308,target+' returned '+r.status);}
});
