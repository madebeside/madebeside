import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, 'dist');
const dest = path.join(out, 'assets');
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.webp':'image/webp', '.png':'image/png',
  '.svg':'image/svg+xml', '.ico':'image/x-icon', '.ttf':'font/ttf', '.woff2':'font/woff2',
  '.mp4':'video/mp4', '.txt':'text/plain; charset=utf-8', '.xml':'application/xml; charset=utf-8',
};
const owner = [
  'owner/index.html', 'studio-v3.js', 'studio-v3.css', 'brand-v2.css', 'footer-socials.css',
  'white-edition.css', 'archive-static.css', 'identity/made-beside-transparent.png',
  'fonts/dm-sans-variable.ttf', 'favicon.png',
];
const headers = {};
const redirects = {};
let rule;
for (const line of (await fs.readFile('public-site/_headers', 'utf8')).split(/\r?\n/)) {
  if (!line.trim()) continue;
  if (line.startsWith('/')) rule = headers[line.trim()] = {};
  else {
    const colon = line.indexOf(':');
    rule[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
}
for (const line of (await fs.readFile('public-site/_redirects', 'utf8')).trim().split(/\r?\n/)) {
  const [from, to, status] = line.split(/\s+/);
  if (status !== '301') throw new Error('Unexpected redirect ' + line);
  redirects[from] = to;
}
await fs.access('public-site/index.html');
await fs.rm(out, {recursive:true, force:true});
await fs.mkdir(path.join(out, 'server'), {recursive:true});
await fs.mkdir(path.join(out, '.openai'), {recursive:true});
for (const name of ['app.js','store.js','portfolio.js','release.js']) {
  await fs.copyFile('worker/' + name, path.join(out,'server', name));
}

const assets = {};
// Keep originals in Git. Small parts bound seek costs and fit the Worker asset limit.
const partSize = 4 * 1024 * 1024;
async function add(folder, file) {
  const source = path.join(folder, file);
  const target = path.join(dest, file);
  const type = types[path.extname(file)];
  if (!type) throw new Error('Unexpected file ' + file);
  const asset = assets['/' + file] = {type, owner: folder === 'web'};
  await fs.mkdir(path.dirname(target), {recursive:true});
  if (type !== 'video/mp4') return fs.copyFile(source, target);
  const video = await fs.readFile(source);
  asset.size = video.length;
  for (let i=0; i*partSize < video.length; i++) {
    await fs.writeFile(target + '.' + i, video.subarray(i*partSize,(i+1)*partSize));
  }
}
for (const file of owner) await add('web', file);
for (const entry of await fs.readdir('public-site', {recursive:true, withFileTypes:true})) {
  if (!entry.isFile() || ['_headers','_redirects'].includes(entry.name)) continue;
  const file = path.relative('public-site',path.join(entry.parentPath,entry.name)).replaceAll('\\','/');
  await add('public-site', file);
}

await fs.writeFile(path.join(out, 'server/index.js'),
  "import {createWorker} from './app.js';\nexport default createWorker(" +
  JSON.stringify(assets) + ", null, " + JSON.stringify({headers, redirects, partSize}) + ");\n");
await fs.copyFile('.openai/hosting.json',path.join(out,'.openai/hosting.json'));
await fs.cp('drizzle',path.join(out,'.openai/drizzle'),{recursive:true});
console.log('Built ' + Object.keys(assets).length + ' routes for Made Beside.');
