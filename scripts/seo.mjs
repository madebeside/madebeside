import {readFile,writeFile,readdir} from 'node:fs/promises';
import {origin,pages} from './seo.config.mjs';

import {altreeDevelopments} from '../client/archive/altree-developments.js';
import {cravinSimGolf} from '../client/archive/cravin-sim-golf.js';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

const caseStudies=new Map([altreeDevelopments,cravinSimGolf].map(project=>['/portfolio/'+project.id+'/',project]));

export function pageMetadata(html,route){
  const [title,description]=pages[route];
  html=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+escape(title)+'</title>')
   .replace(/<meta\s+(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/gi,'')
   .replace(/<link\s+rel="canonical"[^>]*>/gi,'')
   .replace(/<script type="application\/ld\+json" data-seo>[\s\S]*?<\/script>/g,'');
  const url=origin+route;
  const project=caseStudies.get(route);
  const image=project ? project.poster : route==='/' ? '/work/altree-2.webp' : '/projects/never-gets-old/poster.jpg';
  const imageAlt=project ? 'Film still from '+project.title : route==='/' ? 'Altree Developments social film' : 'Never gets old, an independent spec film by Made Beside';
  const meta='<meta name="description" content="'+escape(description)+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+url+'">'+
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Made Beside"><meta property="og:locale" content="en_CA"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+origin+image+'"><meta property="og:image:alt" content="'+escape(imageAlt)+'"><meta name="twitter:card" content="summary_large_image">';
  const graph=[{'@type':'Organization','@id':origin+'/#organization',name:'Made Beside',alternateName:'MadeBeside',description:'A creative media agency based in Toronto, creating videography, photography, social media content and campaigns alongside its clients.',url:origin+'/',email:'hello@madebeside.com',logo:origin+'/identity/made-beside-transparent.png',sameAs:['https://www.instagram.com/MadeBeside/','https://www.tiktok.com/@MadeBeside','https://www.linkedin.com/company/made-beside','https://www.facebook.com/MadeBeside/']},{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Made Beside',alternateName:['MadeBeside','madebeside.com'],publisher:{'@id':origin+'/#organization'}},{'@type':route==='/contact/'?'ContactPage':route==='/studio/'?'AboutPage':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:'en-CA',isPartOf:{'@id':origin+'/#website'}}];
  const service=route.startsWith('/services/')?{name:title.split('|')[0].trim(),intro:description}:null;
  if(service)graph[2].mainEntity={'@id':url+'#service'};
  if(service)graph.push({'@type':'Service','@id':url+'#service',name:service.name,description:service.intro,provider:{'@id':origin+'/#organization'},areaServed:['Toronto','Greater Toronto Area'],url});
  if(route==='/')graph[2].about={'@id':origin+'/#organization'};
  if(project){
    graph[2].mainEntity={'@id':url+'#collection'};
    const films=project.clips.map((clip,index)=>({
      '@type':'VideoObject', name:clip.title,
      url:url+'#film-choice-'+index, thumbnailUrl:origin+clip.poster,
      duration:'PT'+Math.round(clip.duration)+'S',
      ...(clip.vimeoId ? {embedUrl:'https://player.vimeo.com/video/'+clip.vimeoId} : {contentUrl:new URL(clip.src,origin).href}),
    }));
    graph.push({'@type':'CreativeWorkSeries','@id':url+'#collection',
      name:project.title+' social films',description,url,
      creator:{'@id':origin+'/#organization'},hasPart:films,
    });
  }
  if(route==='/capabilities/')for(const [slug,name] of [['videography','Brand videography'],['photography','Brand photography'],['social-content','Social media content creation'],['creative-strategy','Creative strategy and campaign concepts']])graph.push({'@type':'Service','@id':origin+'/capabilities/#'+slug,name,provider:{'@id':origin+'/#organization'},url:origin+'/capabilities/'});
  if(route!=='/')graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:title.split('|')[0].trim(),item:url}]});
  html=html.replace('</head>',meta+'<script type="application/ld+json" data-seo>'+JSON.stringify({'@context':'https://schema.org','@graph':graph})+'</script></head>');
  return html;
}

export async function applySeo(){
 for(const [route,[title,description]] of Object.entries(pages)){
  const file='web'+route+'index.html'; let html=await readFile(file,'utf8');
  html=pageMetadata(html,route);
  if(html.includes('<noscript>'))html=html.replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><main style="padding:8%;font:20px sans-serif"><h1>'+escape(title.split('|')[0].trim())+'</h1><p>'+escape(description)+'</p><nav><a href="/">Home</a> · <a href="/capabilities/">Content creation and social media services</a> · <a href="/portfolio/">Portfolio</a> · <a href="/approach/">Our approach</a> · <a href="/contact/">Contact</a></nav><p><a href="mailto:hello@madebeside.com">hello@madebeside.com</a></p></main></noscript>');
  await writeFile(file,html);
 }
 async function mark(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=dir+'/'+entry.name;if(entry.isDirectory())await mark(file);else if(entry.name.endsWith('.html')){let html=await readFile(file,'utf8');html=html.replace(/<meta name="robots"[^>]*>/gi,'').replace('</head>','<meta name="robots" content="noindex,follow"></head>');await writeFile(file,html);}}}
 for(const dir of ['web/iterations','web/postal','web/owner'])await mark(dir);
 let market=await readFile('web/market/index.html','utf8');market=market.replace('</head>','<meta name="robots" content="noindex,follow"></head>');await writeFile('web/market/index.html',market);
 await writeFile('web/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).map(route=>'<url><loc>'+origin+route+'</loc></url>').join('')+'</urlset>\n');
 await writeFile('web/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /owner/\nSitemap: '+origin+'/sitemap.xml\n');
}
