import React from 'react';
import {projects,engagements} from '../editorial/data';
import {photographs} from '../archive/work-data';
import ProjectStage from '../editorial/ProjectStage';
import {Media,Action} from './Scenes';

const projectUrl=p=>'/portfolio/'+p.id+'/';

function ProjectLink({project,src,alt,className=''}){
 return <a className={'sec-project-image '+className} href={projectUrl(project)} aria-label={'View '+project.title}><Media src={src} alt={alt} /></a>;
}

export function WorkPage(){
 return <div className="sec-work-page">
  <header className="sec-work-heading sec-grid"><h1>Work.</h1><nav aria-label="Project index">{projects.map(p=><a key={p.id} href={'#'+p.id}>{p.title}</a>)}</nav></header>
  {projects.map((p,i)=><article id={p.id} className={'work-composition sec-work-project sec-work-'+i+' sec-grid'} data-secondary-scene="project" key={p.id}>
   <h2><a href={projectUrl(p)}>{p.title}</a></h2>
   <div className="sec-work-art">
    {i===0?<ProjectLink project={p} src={p.poster} alt={p.title+' — '+p.type}/>:p.clips.slice(0,i===1?2:3).map((c,n)=><ProjectLink className={'sec-project-image-'+n} project={p} src={c.poster} alt={c.title} key={c.title}/>)}
   </div>
   <div className="sec-work-context"><p>{p.summary}</p>{i===0&&<p className="sec-project-kind">{p.type}</p>}<Action href={projectUrl(p)}>View project</Action></div>
  </article>)}
  <a className="sec-photo-invite sec-grid" href="/portfolio/photography/"><Media src={photographs[0].src} alt="Wedding photography collection"/><div><h2>People.<br/>Place. Moments.</h2><span>Explore wedding photography</span></div></a>
 </div>;
}

export function ProjectPage({project:p}){
 const next=projects[(projects.indexOf(p)+1)%projects.length];
 return <div className={'sec-project-page '+(p.clips.length>1?'sec-project-social':'sec-project-film')}>
  <header className="sec-project-heading sec-grid"><h1>{p.title}</h1><p>{p.summary}</p></header>
  <div className="sec-project-player"><ProjectStage project={p}/></div>
  <section className="sec-project-context sec-grid"><h2>About the work</h2><div><p>{p.context}</p><dl><dt>Work</dt><dd>{p.role}</dd><dt>Collection</dt><dd>{p.clips.length} {p.clips.length===1?'film':'videos'}</dd></dl><Action href="/contact/">Discuss a similar project</Action></div></section>
  {p.clips.length>1&&<section className="sec-collection-stills sec-grid" aria-label={p.title+' collection'}>{p.clips.map((c,i)=><figure key={c.title}><Media src={c.poster} alt={c.title}/><figcaption>{c.title}</figcaption></figure>)}</section>}
  <a className="sec-next-project sec-grid" href={projectUrl(next)}><h2>{next.title}</h2><span>View next project</span><Media src={next.poster} alt={next.title}/></a>
 </div>;
}

const questions=[
 ['Who is this for?','Businesses that need creative support for their marketing and content. We are based in Toronto and work across the Greater Toronto Area.'],
 ['What should I bring?','Your objective, audience, intended channels and any existing brand materials. An early idea is enough to start a conversation.'],
 ['How are timing and delivery agreed?','We confirm scope, schedule, formats and feedback responsibilities with you before production. Timing depends on the work and approvals involved.'],
 ['What happens next?','Send a brief through our inquiry form. We can discuss what you need and identify an appropriate scope together.']
];

export function ServiceDetail({service:s}){
 const p=projects[s.project];
 return <div className="sec-service-page">
  <header className="sec-service-heading sec-grid"><h1>{s.name}</h1><p>{s.intro}</p></header>
  <section className="sec-service-story sec-grid" data-secondary-scene="service">
   <div className="sec-service-visual"><ProjectLink project={p} src={p.poster} alt={p.title}/><a className="sec-service-project-link" href={projectUrl(p)}>Explore {p.title}<span>{p.type}</span></a></div>
   <div className="sec-service-details"><h2>What it looks like.</h2><div className="service-details">{s.items.map(([h,copy])=><article key={h}><h3>{h}</h3><p>{copy}</p></article>)}</div></div>
  </section>
  <section className="sec-faq sec-grid"><h2>Before we begin.</h2><div>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<Action href="/contact/">Start an inquiry</Action>{s.slug==='content-production'&&<p className="sec-faq-photo"><a href="/portfolio/photography/">Explore wedding photography</a></p>}</div></section>
 </div>;
}

export function ServicesPage(){
 return <div className="sec-services-page">
  <header className="sec-services-heading sec-grid"><h1>Ideas into<br/>images.</h1><p>Film, photography and social content for businesses in Toronto and the GTA.</p><div className="sec-services-collage"><Media className="sec-service-wide" src={projects[0].poster} alt="Never gets old, independent spec film"/><Media className="sec-service-tall" src={projects[1].clips[1].poster} alt="Altree Developments social film"/></div></header>
  <section className="sec-services-list" aria-label="Services">{engagements.map((s,i)=><article className={'sec-service-row sec-grid sec-service-row-'+i} key={s.slug}><h2><a href={'/services/'+s.slug+'/'}>{s.name}</a></h2><div><p>{s.intro}</p><Action href={'/services/'+s.slug+'/'}>Explore {s.name.toLowerCase()}</Action></div></article>)}</section>
 </div>;
}

const steps=[['Find the direction.','Your priorities, our perspective. We shape the brief together.'],['Make it happen.','Preparation, production and an edit with a clear purpose.'],['Bring it together.','Your feedback, a considered finish, and the agreed deliverables.']];

export function Studio(){
 return <div className="sec-studio-page">
  <header className="sec-studio-heading sec-grid"><h1>Beside you.<br/>In the making.</h1><p>Made Beside is a Toronto creative production studio. Film, photography and social content, shaped around your business.</p></header>
  <section className="sec-studio-pair sec-grid" data-secondary-scene="studio"><h2>More than<br/>a moving image.</h2><Media className="sec-studio-image-a" src={projects[1].clips[0].poster} alt="Altree Developments social film"/><Media className="sec-studio-image-b" src={projects[1].clips[1].poster} alt="A second Altree Developments social film"/><p>A clear idea. A considered frame.<br/>Content made around your business.</p></section>
  <section className="sec-studio-process sec-grid"><h2>Made<br/>beside you.</h2><Media src={projects[2].clips[1].poster} alt="A frame from Cravin Sim Golf content"/><div>{steps.map(([h,p])=><article key={h}><h3>{h}</h3><p>{p}</p></article>)}</div></section>
  <section className="sec-studio-ending sec-grid"><h2>Start with<br/>a conversation.</h2><Action href="/contact/">Let's talk</Action></section>
 </div>;
}

export function Photography(){
 return <div className="sec-photography-page"><header className="sec-photo-heading sec-grid"><h1>Wedding<br/>photography.</h1><p>A collection of people, place and moments together.</p></header><div className="sec-photo-collection sec-grid">{photographs.map((p,i)=><figure className={'sec-photo-'+i} key={p.id}><a href={p.src} aria-label={'Open '+p.alt}><Media src={p.src} alt={p.alt} eager={i===0}/></a><figcaption>{p.alt}</figcaption></figure>)}</div></div>;
}
