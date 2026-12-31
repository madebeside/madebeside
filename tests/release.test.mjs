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
  assert.equal(urls.length,43);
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

test('public pages share a static light opening and the original contact styling', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  const routes = Array.from(xml.matchAll(/<loc>https:\/\/madebeside\.com(.*?)<\/loc>/g), m => m[1]);
  for (const path of [...routes, '/missing-page/']) {
    const page = await (await get(path)).text();
    assert.match(page, /<link rel="stylesheet" href="theme-inner\.css"><link rel="stylesheet" href="theme\.css">/, path);
    assert.doesNotMatch(page, /theme-toggle|src="theme\.js"|class="mb-grid"|madebeside-theme/, path);
  }
  for (const asset of ['theme.css', 'theme-inner.css', 'media/light-tile.svg']) {
    assert.equal((await get('/' + asset)).status, 200, asset);
  }
  const style = await (await get('/theme.css')).text();
  assert.match(style, /light-tile\.svg/);
  assert.doesNotMatch(style, /theme-toggle|data-theme|#form\b|\.i-contact-form/);
});

test('marketing services are linked from the homepage, listed in Services and selectable in the brief', async () => {
  const home = await (await get('/')).text();
  const list = await (await get('/capabilities/')).text();
  const brief = await (await get('/contact/')).text();
  for (const name of ['Marketing strategy','Content strategy','Graphic design','Performance marketing']) {
    const path = '/services/' + name.toLowerCase().replaceAll(' ', '-') + '/';
    assert.ok(home.includes('href="' + path + '"'));
    assert.ok(list.includes('href="' + path + '"'));
    assert.ok(brief.includes('name="services" value="' + name + '"'));
    assert.equal((await get(path)).status, 200);
  }
  assert.equal((await get('/agency.css')).status, 200);
  assert.match(home, /aria-label="The best things are always made beside you"/);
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
test('public pages have unique search metadata, consistent entities and crawlable paths', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const origin = 'https://madebeside.com';
  const seen = new Set([origin+'/']);
  const titles = new Set(), descriptions = new Set(), paths = new Map(), types = {};
  assert.equal(new Set(urls).size,urls.length);
  for (const url of urls) {
    const path = new URL(url).pathname;
    const html = await (await get(path)).text();
    assert.equal(html.match(/<h1[ >]/g)?.length,1,path);
    assert.ok(html.includes('<link rel="canonical" href="'+url+'">'),path);
    assert.ok(html.includes('property="og:url" content="'+url+'"'),path);
    assert.ok(!html.includes('noindex'),path);
    assert.ok(html.includes('href="'+path+'#top">Back to top'),path);
    const title = html.match(/<title>(.+?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title),path);
    assert.ok(description && !descriptions.has(description),path);
    titles.add(title);
    descriptions.add(description);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    assert.ok(graph.some(x=>x['@id']===url+'#page' && x.url===url),path);
    for(const item of graph){
      const type = item['@type'];
      types[type] = (types[type]||0)+1;
      if(type==='VideoObject'){
        assert.ok(Number.isFinite(Date.parse(item.uploadDate)),url);
        assert.ok(xml.includes('<video:content_loc>'+item.contentUrl+'</video:content_loc>'));
        assert.ok(html.includes('src="'+item.contentUrl.slice(origin.length+1)+'"'));
      }
      if(type==='Article'||type==='Service'||type==='VideoObject') assert.equal(item.url,url);
      if(type==='BreadcrumbList') assert.equal(item.itemListElement.at(-1).item,url);
    }
    const links = [...html.matchAll(/<a [^>]*?href="([^"]+)"/g)]
      .map(m=>new URL(m[1],origin+'/')).filter(u=>u.origin===origin).map(u=>origin+u.pathname);
    paths.set(url,links);
    for(const link of links) assert.ok(urls.includes(link),url+' links to '+link);
  }
  for(const url of seen) for(const link of paths.get(url)) seen.add(link);
  assert.equal(seen.size,urls.length);
  assert.equal(types.VideoObject,7);
  assert.equal(types.Service,16);
  assert.equal(types.Article,7);
  assert.equal((xml.match(/<video:publication_date>/g)||[]).length,7);
});
