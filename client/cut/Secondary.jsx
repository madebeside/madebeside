import React,{useEffect,useRef,useState} from 'react';
import {projects,engagements} from '../editorial/data';
import {photographs} from '../archive/work-data';
import policies from '../archive/policy-content.json';
import {config} from '../config';
import {Film,Photo,Link,Closing} from './Primitives';
import ScrollScenes from './ScrollScenes';
import {WorkWindows,CravinScene,ServiceSurface} from './Home';


const productionNotes=[['Find the direction.','Your priorities, our perspective. We shape the brief together.'],['Make it happen.','Preparation, production and an edit with a clear purpose.'],['Bring it together.','Your feedback, a considered finish, and the agreed deliverables.']];
const projectHref=p=>'/portfolio/'+p.id+'/';
const serviceQuestions=[
 ['Who is this for?','Businesses that need creative support for their marketing and content. We are based in Toronto and work across the Greater Toronto Area.'],
 ['What should I bring?','Your objective, audience, intended channels and any existing brand materials. An early idea is enough to start a conversation.'],
 ['How are timing and delivery agreed?','We confirm scope, schedule, formats and feedback responsibilities with you before production. Timing depends on the work and approvals involved.'],
 ['What happens next?','Send a brief through our inquiry form. We can discuss what you need and identify an appropriate scope together.']
];

// Every transition is reversible native-scroll composition. The CSS is the
// deliberate static composition for phones, reduced motion and scripting off.


export function Work(){return <ScrollScenes className="cut-work-page"><WorkWindows level="h1"/><CravinScene/><section className="photo-work-collection cut-wrap"><h2>Photography</h2><Photo {...photographs[0]} href="/portfolio/photography/"/><p>A collection of people, place and moments together.</p><Link href="/portfolio/photography/">Explore the collection</Link></section><Closing/></ScrollScenes>}

export function Project({project}){
 const root=useRef(null);
 const portrait=project.id!=='never-gets-old';
 return <article className={'cut-project-page cut-project-'+project.id+' '+(portrait?'cut-project-social':'cut-project-landscape')} ref={root}><ScrollScenes>
  <section className="cut-project-opening">
   <div className="cut-wrap">
    <h1 className="cut-display">{project.title}</h1>
    <div className="cut-project-primary"><Film clip={project.clips[0]} className={portrait?'portrait':''}/></div>
    <div className="cut-project-summary"><p>{project.summary}</p><p>{project.type}</p></div>
   </div>
  </section>
  <div className="flow-reading"><section className="cut-project-context cut-wrap cut-grid">
   <h2>{project.role}</h2><p className="cut-copy">{project.context}</p>
  </section>
  {project.clips.length>1&&<section className="cut-project-collection cut-wrap" data-column-resolve>
   {project.clips.slice(1).map((clip,index)=><div className={'cut-project-member cut-resolve-pane member-'+index} key={clip.id||clip.title}><Film clip={clip} className="portrait"/><h2>{clip.title}</h2></div>)}
  </section>}
  <nav className="cut-project-next cut-wrap" aria-label="Project navigation"><Link href="/portfolio/">All work</Link><a href={projectHref(projects[(projects.indexOf(project)+1)%projects.length])}>{projects[(projects.indexOf(project)+1)%projects.length].title}</a></nav></div><Closing/></ScrollScenes>
 </article>;
}

export function Services(){return <ScrollScenes className="cut-services-page"><ServiceSurface heading="h1"/><div className="cut-service-directory cut-wrap">{engagements.map(service=><section key={service.slug} className="cut-directory-entry"><h2><a href={'/services/'+service.slug+'/'}>{service.name}</a></h2><div><p className="cut-copy">{service.intro}</p><Link href={'/services/'+service.slug+'/'}>Explore the service</Link></div></section>)}</div><Closing/></ScrollScenes>}

export function Service({service}){
 const root=useRef(null);const project=projects[service.project];
 return <article className="cut-service-detail" ref={root}><ScrollScenes>
  <section className="cut-service-detail-opening"><div className="cut-wrap cut-grid"><h1 className="cut-display">{service.name}</h1><p className="cut-copy">{service.slug==='content-production'?'We plan, shoot and edit around what you need to communicate.':service.intro}</p><div className="cut-service-detail-image"><Film clip={project.clips[0]} className={service.project===1?'portrait':''}/></div><Link href="/contact/">Let’s talk</Link></div></section>
  <div className="flow-reading"><div className="cut-service-reading cut-wrap">{service.slug==='content-production'&&<p className="cut-copy photo-service-full-intro">{service.intro}</p>}<div className="service-details">{service.items.map(([title,body],index)=><section className={'cut-service-point service-point-'+index} key={title}><h2>{title}</h2><p className="cut-copy">{body}</p></section>)}</div></div>
  <section className="cut-service-questions cut-wrap"><h2>Before we begin.</h2><div>{serviceQuestions.map(([question,answer])=><details key={question}><summary><h3>{question}</h3></summary><p className="cut-copy">{answer}</p></details>)}<Link href="/contact/">Start an inquiry</Link></div></section>
  <aside className="cut-service-related cut-wrap"><p>{project.summary}</p><Link href={projectHref(project)}>Explore {project.title}</Link>{service.slug==='content-production'&&<Link href="/portfolio/photography/">Explore wedding photography</Link>}<Link href="/capabilities/">All services</Link></aside></div><Closing/></ScrollScenes>
 </article>;
}

export function Studio(){
 const root=useRef(null);
 return <ScrollScenes className="cut-studio-page">
  <section className="cut-studio-opening"><div className="cut-wrap"><h1 className="cut-display"><span>Made</span><span>beside</span><span>you.</span></h1><p className="cut-copy">Made Beside is a Toronto creative production studio. Film, photography and social content, shaped around your business.</p><Link href="/contact/">Let’s talk</Link></div></section>
  <section className="cut-studio-incision cut-wrap" data-studio-open><Photo {...photographs[2]} className="cut-studio-photo-a" href="/portfolio/photography/"/><h2>Your voice stays<br/>in the room.</h2><Photo {...photographs[4]} className="cut-studio-photo-b" href="/portfolio/photography/"/></section>
  <div className="cut-studio-reading cut-wrap"><p className="cut-copy cut-studio-intro-copy">{config.services[0].body}</p>{config.strengths.map((item,index)=><section className={'cut-studio-principle principle-'+index} key={item.title}><h2>{item.title}</h2><p className="cut-copy">{item.body}<br/><br/><strong>{productionNotes[index][0]}</strong><br/>{productionNotes[index][1]}</p></section>)}</div>
  <section className="cut-studio-service-context cut-wrap"><h2>More than<br/>a moving image.</h2><div><p className="cut-copy">A clear idea. A considered frame. Content made around your business.</p>{config.services.slice(1).map(item=><div key={item.title}><h3>{item.title}</h3><p className="cut-copy">{item.body}</p></div>)}</div><Link href="/capabilities/">Explore our services</Link></section><Closing/>
 </ScrollScenes>;
}

export function Photography(){
 const root=useRef(null);
 return <ScrollScenes className="cut-photography-page">
  <header className="cut-photography-opening cut-wrap"><h1 className="cut-display">Wedding<br/>photography.</h1><p>A collection of people, place and moments together.</p></header>
  <div className="flow-reading"><div className="cut-photography-sequence cut-wrap">{photographs.map((photo,index)=><figure className={'cut-photograph photograph-'+index} key={photo.id}><Photo {...photo} href={photo.src}/><figcaption>{photo.alt}</figcaption></figure>)}</div>
  <div className="cut-photography-return cut-wrap"><Link href="/portfolio/">All work</Link><Link href="/contact/">Let’s talk</Link></div></div><Closing/>
 </ScrollScenes>;
}

export function Policy({route}){return <div className="cut-policy cut-wrap"><article className="editorial-policy" dangerouslySetInnerHTML={{__html:policies[route.replace(/\/$/,'')]||''}}/></div>;}
