import React,{useEffect,useState} from 'react';
import {projects,engagements} from './data';
import {photographs} from '../archive/work-data';
import Contact from '../components/Contact';
import PolicyPage,{policies} from '../archive/PolicyPage';
import Film from './Film';
import {Home,Work,Intro,AboutScene,ServicesScene,ContactScene,ProjectPage,ServiceDetail,Navigation,Scene,Headline,Footer as CinemaFooter} from '../forest/Forest';
import ScrollDirection from '../forest/Motion';
export const Header=Navigation;
export const Footer=CinemaFooter;
function Photography(){return <><header className="page-title"><Headline as="h1">{'WEDDING\nPHOTOGRAPHY.'}</Headline><p>A collection of people, place and moments together.</p></header><div className="photo-collection">{photographs.map(p=><figure key={p.id}><a href={p.src}><img src={p.src} alt={p.alt} loading="lazy"/></a><figcaption>{p.alt}</figcaption></figure>)}</div></>}
function PublishedWork({items,cinematic=false}){if(!items.length)return null;const media=p=>p.kind==='video'?<Film clip={{...p,title:p.title}}/>:<a href={p.src}><img src={p.src} alt={p.alt||p.title} loading="lazy"/></a>;if(cinematic)return items.map(p=><Scene name="published" spacing={2.25} tail={1.5} key={p.id}><div className="published-media">{media(p)}</div><div className="published-caption"><h2 className="display">{p.title}</h2><p>{p.description}</p></div></Scene>);return <section className="work-section"><div className="section-top"><h2>From the collection</h2></div><div className="published-grid">{items.map(p=><article id={p.id} key={p.id}>{media(p)}<h3>{p.title}</h3><p>{p.description}</p></article>)}</div></section>;}
export default function Editorial({pathname='/',initialPieces=[]}){const [published,setPublished]=useState(initialPieces.filter(p=>p.status==='published'));useEffect(()=>{const abort=new AbortController();fetch('/api/portfolio',{signal:abort.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>setPublished((d.items||[]).filter(p=>p.status==='published'))).catch(()=>{});return()=>abort.abort();},[]);const path=pathname.endsWith('/')?pathname:pathname+'/',project=projects.find(p=>path==='/portfolio/'+p.id+'/'),service=engagements.find(s=>path==='/services/'+s.slug+'/');let body;
if(policies[path.slice(0,-1)])body=<PolicyPage route={path.slice(0,-1)}/>;
else if(project)body=<ProjectPage project={project}/>;
else if(service)body=<ServiceDetail service={service}/>;
else if(path==='/portfolio/photography/')body=<Photography/>;
else if(path==='/portfolio/')body=<><Work/><PublishedWork items={published}/></>;
else if(path==='/capabilities/')body=<><header className="page-title"><Headline as="h1">{'IDEAS INTO\nIMAGES.'}</Headline><p>Film, photography and social content for businesses in Toronto and the GTA.</p></header><ServicesScene/><section className="all-services">{engagements.map(s=><a key={s.slug} href={'/services/'+s.slug+'/'}><h2>{s.name}</h2><p>{s.intro}</p></a>)}</section></>;
else if(path==='/studio/'||path==='/approach/')body=<><header className="studio-intro"><Headline as="h1">{'MADE\nWITH YOU.'}</Headline><p>Made Beside is a Toronto creative production studio. Film, photography and social content, shaped around your business.</p></header><AboutScene/><Intro/></>;
else if(path==='/contact/')body=<Contact standalone/>;
else if(path!=='/')body=<header className="page-title missing-page"><h1 className="display">A little<br/>misdirected.</h1><p>This page isn’t at this address.</p><a href="/">Back to the homepage</a></header>;
else body=<><Home/><PublishedWork cinematic items={published.filter(p=>p.featured)}/></>;
return <><a className="skip" href="#main">Skip to content</a><Header path={path}/><ScrollDirection contentKey={published.filter(p=>p.featured).map(p=>p.id).join('|')}/><main id="main" tabIndex="-1">{body}</main><Footer/></>;
}
