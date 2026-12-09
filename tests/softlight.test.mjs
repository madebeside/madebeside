import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {localAssets} from '../worker/local-assets.js';
const env={ASSETS:localAssets('dist/assets')};
test('replacement homepage follows new reference and preserves inquiry access',async()=>{
 const html=await(await worker.fetch(new Request('https://madebeside.com/'),env)).text();
 assert.equal((html.match(/class="forest-hero"/g)||[]).length,1);
 assert.match(html,/class="forest-contact"/);assert.match(html,/name="brand"/);
 assert.match(html,/Start a conversation/);assert.match(html,/<input(?=[^>]*name="consent")(?=[^>]*required="")[^>]*>/);
 assert.match(html,/href="mailto:hello@madebeside.com"/);
 assert.doesNotMatch(html,/production-atlas|hero-production|class="paper-hero"/);
});
