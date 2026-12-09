import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();const out=path.resolve(root,'dist');
if(path.dirname(out)!==root||path.basename(out)!=='dist')throw new Error('Unsafe build path');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.otf':'font/otf','.ico':'image/x-icon','.ttf':'font/ttf','.mp4':'video/mp4','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const assets={};
const assetRoot=path.join(out,'assets');
async function walk(dir){for(const item of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())await walk(file);else if(item.isFile()){const key='/'+path.relative(assetRoot,file).replaceAll('\\','/');assets[key]={type:types[path.extname(file)]||'application/octet-stream'};}}}
await fs.rm(out,{recursive:true,force:true});await fs.mkdir(path.join(out,'server'),{recursive:true});await fs.mkdir(path.join(out,'.openai'),{recursive:true});
for(const name of ['app.js','store.js','portfolio.js'])await fs.copyFile('worker/'+name,path.join(out,'server',name));
await fs.copyFile('.sites-runtime/ssr/render.mjs',path.join(out,'server/render.mjs'));
// Overlay the current public studio design while retaining supporting routes and owner tools.
await fs.cp('web',assetRoot,{recursive:true});
await fs.cp('studio-site/dist',assetRoot,{recursive:true,filter:file=>path.basename(file)!=='_headers'});
await walk(assetRoot);
await fs.writeFile(path.join(out,'server/index.js'),"import {createWorker} from './app.js';\nimport {renderPage} from './render.mjs';\nconst assets="+JSON.stringify(assets)+";\nexport default createWorker(assets,renderPage);\n");
await fs.copyFile('.openai/hosting.json',path.join(out,'.openai/hosting.json'));
await fs.cp('drizzle',path.join(out,'.openai/drizzle'),{recursive:true});
console.log(`Built ${Object.keys(assets).length} native static assets and lean inquiry Worker.`);
