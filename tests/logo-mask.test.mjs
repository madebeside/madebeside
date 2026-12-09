import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {localAssets} from '../worker/local-assets.js';
const env={ASSETS:localAssets('dist/assets')};
test('new reference wordmark remains readable without raster backgrounds',async()=>{
 const html=await(await worker.fetch(new Request('https://madebeside.com/'),env)).text();
 assert.match(html,/class="wordmark" href="\/" aria-label="Made Beside home">made beside/);
 assert.match(html,/<footer class="forest-footer">/);
 assert.doesNotMatch(html,/<img[^>]*mb-logo-original.png/);
});
