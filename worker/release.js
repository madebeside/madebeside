// Serve the public release with the same policies as its standalone export.
export async function releaseResponse(request, env, assets, site) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const entry = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  if (assets[entry]?.owner || pathname === '/owner') return null;
  const headers = new Headers(site.headers['/*']);
  if (!['GET','HEAD'].includes(request.method)) return new Response(null, {status:405, headers});
  const redirect = site.redirects[pathname.replace(/\/$/, '')];
  if (redirect || assets[pathname + '/index.html'] || (pathname.endsWith('/index.html') && assets[pathname])) {
    const target = redirect || (pathname.endsWith('/index.html') ? pathname.slice(0,-10) : pathname + '/');
    headers.set('Location', target + url.search);
    return new Response(null, {status:redirect ? 301 : 308, headers});
  }
  const key = assets[entry] ? entry : '/404.html';
  const asset = assets[key];
  const status = key === '/404.html' ? 404 : 200;
  if (status === 404) headers.set('X-Robots-Tag','noindex, follow');
  headers.set('Content-Type',asset.type);
  for (const [pattern, values] of Object.entries(site.headers)) {
    if (pattern === '/*') continue;
    if (pattern === key || pattern === pathname || (pattern.endsWith('/*') && key.startsWith(pattern.slice(0,-1)))) {
      for (const [name,value] of Object.entries(values)) headers.set(name,value);
    }
  }
  const fetchFile = file => env.ASSETS.fetch(new Request(url.origin + file));
  if (asset.type === 'video/mp4') return movie(request, key, asset.size, site.partSize, headers, fetchFile);
  if (request.method === 'HEAD') return new Response(null,{status,headers});
  const response = await fetchFile(key);
  if (!response.ok) return new Response('Asset unavailable',{status:503});
  return new Response(response.body,{status,headers});
}

function movie(request, key, size, partSize, headers, fetchFile) {
  headers.set('Accept-Ranges','bytes');
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range') || '');
  let start = 0, end = size - 1;
  if (range) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) end = Math.min(end,Number(range[2]));
    if (start > end) {
      headers.set('Content-Range','bytes */' + size);
      return new Response(null,{status:416,headers});
    }
    headers.set('Content-Range','bytes ' + start + '-' + end + '/' + size);
  }
  const length = end - start + 1;
  headers.set('Content-Length',String(length));
  const init = {status:range ? 206 : 200,headers};
  if (request.method === 'HEAD') return new Response(null,init);

  const body = new ReadableStream({
    async pull(controller) {
      const part = Math.floor(start / partSize);
      const response = await fetchFile(key + '.' + part);
      if (!response.ok) throw new Error('Missing video part');
      const bytes = new Uint8Array(await response.arrayBuffer());
      const offset = start % partSize;
      const slice = bytes.subarray(offset,offset + end - start + 1);
      if (!slice.length) throw new Error('Incomplete video part');
      controller.enqueue(slice);
      start += slice.length;
      if (start > end) controller.close();
    },
  });
  // Workers set Content-Length from the body. Node's local preview accepts the header.
  if (typeof FixedLengthStream === 'undefined') return new Response(body,init);
  const stream = new FixedLengthStream(length);
  body.pipeTo(stream.writable).catch(() => {}); // Disconnected player or cancelled seek.
  return new Response(stream.readable,init);
}
