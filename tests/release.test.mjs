import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import worker from '../dist/server/index.js';
import {localAssets} from '../worker/local-assets.js';

const env = {ASSETS:localAssets('dist/assets')};
const get = (path,init) => worker.fetch(new Request('https://madebeside.com' + path,init),env);

test('all public pages match the release, keep security policies and canonical paths', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>https:\/\/madebeside\.com(.*?)<\/loc>/g)];
  assert.equal(urls.length,28);
  for (const [,path] of urls) {
    const page = await get(path);
    assert.equal(page.status,200,path);
    assert.match(page.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
    assert.equal(await page.text(),await fs.readFile('public-site' + path + 'index.html','utf8'));
    assert.equal((await get(path + 'index.html')).headers.get('Location'),path);
    if (path !== '/') assert.equal((await get(path.slice(0,-1))).headers.get('Location'),path);
  }
  const old = await get('/projects/tami.html?src=old');
  assert.equal(old.status,301);
  assert.equal(old.headers.get('Location'),'/portfolio/tami/?src=old');
  assert.equal((await get('/portfolio/photography/')).status,404);
  assert.equal((await get('/random-page/')).status,404);
  assert.equal((await get('/api/contact')).status,405);
  assert.match((await get('/owner/')).headers.get('X-Robots-Tag'), /noindex/);
  assert.equal((await get('/studio-v3.js')).status,200);
});

test('full films, seeking across parts, suffix requests and invalid ranges', async () => {
  for (const file of (await fs.readdir('public-site/media')).filter(file=>file.endsWith('.mp4'))) {
    const path = '/media/' + file;
    const source = await fs.readFile('public-site' + path);
    const head = await get(path,{method:'HEAD'});
    assert.equal(Number(head.headers.get('Content-Length')),source.length);
    assert.equal(head.body,null);
    const response = await get(path);
    assert.equal(response.status,200);
    assert.equal(Buffer.compare(Buffer.from(await response.arrayBuffer()),source),0);
    const seek = range => get(path,{headers:{Range:'bytes=' + range}});
    for (const [range,start,end] of [['0-1',0,2],['-256',source.length-256,source.length],['4194204-4194403',4194204,4194404]]) {
      if (end > source.length) continue;
      const result = await seek(range);
      assert.equal(result.status,206);
      assert.equal(result.headers.get('Content-Range'),'bytes ' + start + '-' + (end-1) + '/' + source.length);
      assert.deepEqual(Buffer.from(await result.arrayBuffer()),source.subarray(start,end));
    }
    assert.equal((await seek(source.length + '-')).status,416);
  }
});
