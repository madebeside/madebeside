import React,{useEffect,useState} from 'react';
import {projects,engagements} from '../editorial/data';
import policies from '../archive/policy-content.json';
import {Header,Footer} from './Chrome';
import {Film,Photo,Closing,Link} from './Primitives';
import Home from './Home';
import Inquiry from './Inquiry';
import Motion from './Motion';
import {Work,Project,Services,Service,Studio,Photography,Policy} from './Secondary';
export {Footer} from './Chrome';
function Published({items}){if(!items.length)return null;return <section className="cut-published cut-wrap"><h2>From the collection</h2>{items.map(p=><article key={p.id} id={p.id}>{p.kind==='video'?<Film clip={p}/>:<Photo src={p.src} alt={p.alt||p.title} href={p.src}/>}<h3>{p.title}</h3><p>{p.description}</p></article>)}</section>}
export default function Site({pathname='/',initialPieces=[]}){
 const path=pathname.endsWith('/')?pathname:pathname+'/',[published,setPublished]=useState(initialPieces.filter(p=>p.status==='published'));
 useEffect(()=>{const abort=new AbortController();fetch('/api/portfolio',{signal:abort.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>setPublished((d.items||[]).filter(p=>p.status==='published'))).catch(()=>{});return()=>abort.abort()},[]);
 const project=projects.find(p=>path==='/portfolio/'+p.id+'/'),service=engagements.find(p=>path==='/services/'+p.slug+'/');let body,missing=false;
 if(policies[path.slice(0,-1)])body=<Policy route={path.slice(0,-1)}/>;
 else if(project)body=<Project project={project}/>;
 else if(service)body=<Service service={service}/>;
 else if(path==='/portfolio/photography/')body=<Photography/>;
 else if(path==='/portfolio/')body=<Work/>;
 else if(path==='/capabilities/')body=<Services/>;
 else if(path==='/studio/'||path==='/approach/')body=<Studio/>;
 else if(path==='/contact/')body=<Inquiry/>;
 else if(path==='/')body=<Home/>;
 else{missing=true;body=<section className="cut-error"><div className="cut-wrap"><h1>A little<br/>misdirected.</h1><p>This page isn’t at this address.</p><Link href="/">Back to the homepage</Link></div></section>}
 return <><a className="cut-skip" href="#main">Skip to content</a><Header path={path}/><main id="main" tabIndex="-1">{body}{(path==='/'||path==='/portfolio/')&&<Published items={path==='/'?published.filter(p=>p.featured):published}/>}<Motion/></main><Footer/></>
}
