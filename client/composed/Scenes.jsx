import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {projects,engagements} from '../editorial/data';
import {photographs} from '../archive/work-data';
import Film from '../editorial/Film';

export function Media({src,alt='',className='',eager=false,fluid=true}){
 return <div className={'media-surface '+className}><img data-fluid={fluid||undefined} src={src} alt={alt} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':undefined} decoding="async"/></div>;
}
export function Action({href,children,className=''}){
 return <a className={'edge-action '+className} href={href} onPointerMove={e=>{
  if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const r=e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx',Math.max(-7,Math.min(7,(e.clientX-r.left-r.width/2)*.08))+'px');
  e.currentTarget.style.setProperty('--my',Math.max(-7,Math.min(7,(e.clientY-r.top-r.height/2)*.08))+'px');
 }} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--mx');e.currentTarget.style.removeProperty('--my');}}><span>{children}</span><span className="action-icon" aria-hidden="true">↗</span></a>;
}
export function FilmDialog({clip,onClose}){
 const dialog=useRef(),close=useRef();
 useEffect(()=>{
  const previous=document.activeElement,targets=[...document.querySelectorAll('main,.site-header,.site-footer')];
  targets.forEach(e=>e.inert=true);const overflow=document.body.style.overflow;document.body.style.overflow='hidden';close.current.focus();
  const key=e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'){
   const nodes=[...dialog.current.querySelectorAll('button,a,input,video')].filter(e=>e.getClientRects().length),i=nodes.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();nodes.at(-1)?.focus();}else if(!e.shiftKey&&i===nodes.length-1){e.preventDefault();nodes[0]?.focus();}
  }};
  window.dispatchEvent(new CustomEvent('made-film-play',{detail:null}));document.addEventListener('keydown',key);
  return()=>{targets.forEach(e=>e.inert=false);document.body.style.overflow=overflow;document.removeEventListener('keydown',key);previous?.focus();};
 },[onClose]);
 return createPortal(<div className="film-dialog" role="dialog" aria-modal="true" aria-label={clip.title} ref={dialog}><button className="film-close" ref={close} onClick={onClose}>Close <span aria-hidden="true">×</span></button><Film clip={clip}/></div>,document.body);
}
export function Opening(){
 const [watch,setWatch]=useState(false);
 return <><section className="opening-scene" data-scene="opening"><div className="opening-stage">
  <h1 className="opening-title">Your story.<span>Made beside.</span></h1>
  <div className="opening-support"><p>Film, photography and social content.<br/>Made in Toronto, beside you.</p><Action href="/portfolio/">Explore the work</Action></div>
  <div className="opening-film"><a href="/portfolio/never-gets-old/" aria-label="View Never gets old"><Media src={projects[0].poster} alt="Never gets old, an independent spec film" eager fluid={false}/></a></div><button className="film-launch" aria-label="Play Never gets old" onClick={()=>setWatch(true)}><span className="play-icon" aria-hidden="true">▷</span><span>Watch the film</span></button>
  <div className="opening-caption"><a href="/portfolio/never-gets-old/">Never gets old</a><span>Independent spec film</span></div>
  <article className="opening-feature" id="never-gets-old"><h2><a href="/portfolio/never-gets-old/">{projects[0].title}</a></h2><div><p>{projects[0].summary}</p><p className="opening-feature-kind">{projects[0].type}</p><Action href="/portfolio/never-gets-old/">View project</Action></div></article>
 </div></section>{watch&&<FilmDialog clip={projects[0].clips[0]} onClose={()=>setWatch(false)}/>}</>;
}
export function WorkSequence(){return <section className="work-sequence is-home" aria-label="Selected work">{projects.slice(1).map((p,index)=>{const i=index+1;return <article className={'work-composition work-shape-'+i} data-scene="project" id={p.id} key={p.id}>
 <div className="work-stage"><h2 className="work-name"><a href={'/portfolio/'+p.id+'/'}>{i===1?<>Altree<br/>Developments</>:i===2?<>Cravin<br/>Sim Golf</>:p.title}</a></h2>
 <div className="work-art"><a className="project-media-link" href={'/portfolio/'+p.id+'/'} aria-label={'View '+p.title}>{i===0?<Media src={p.poster} alt={p.title+' — '+p.type} fluid={false}/>:p.clips.slice(0,i===1?2:3).map((c,n)=><Media className={'work-image work-image-'+n} key={c.title} src={c.poster} alt={c.title}/>)}</a></div>
 <div className="work-description"><p>{p.summary}</p>{i===0&&<p className="project-identification">{p.type}</p>}<Action href={'/portfolio/'+p.id+'/'}>View project</Action></div>
 </div></article>})}</section>}
export function Production(){return <section className="production-scene" data-scene="production"><div className="production-stage">
 <h2>More than<br/>a moving image.</h2><div className="production-pair"><Media className="production-left" src={photographs[0].src} alt={photographs[0].alt}/><Media className="production-right" src={photographs[1].src} alt={photographs[1].alt}/></div><div className="production-copy"><p>A clear idea. A considered frame.<br/>Content made around your business.</p><Action href="/portfolio/photography/">Explore wedding photography</Action></div>
 </div></section>}
export function ServicesComposition({overview=false}){
 const [active,setActive]=useState(0);
 return <section className={'services-scene'+(overview?' services-overview':'')} data-scene="services"><div className="services-stage" data-active={active}>
 <h2>What do you<br/>have in mind?</h2>
 <div className="service-navigation"><div role="tablist" aria-label="Services">{engagements.slice(0,3).map((s,i)=><button key={s.slug} id={'service-tab-'+i} role="tab" aria-selected={active===i} aria-controls={'service-panel-'+i} tabIndex={active===i?0:-1} onClick={()=>setActive(i)} onKeyDown={e=>{if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?2:(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:2))%3;setActive(next);document.getElementById('service-tab-'+next)?.focus();}}}>{s.name}<span aria-hidden="true">{active===i?'−':'+'}</span></button>)}</div>
 {engagements.slice(0,3).map((s,i)=><div className="service-copy" id={'service-panel-'+i} role="tabpanel" aria-labelledby={'service-tab-'+i} hidden={active!==i} key={s.slug}><p>{s.intro}</p><Action href={'/services/'+s.slug+'/'}>Explore {s.name.toLowerCase()}</Action></div>)}<a className="support-link" href="/services/social-media-management/">Social media management</a></div>
 <div className="services-media"><Media className="service-landscape" src={projects[0].poster} alt="Never gets old independent spec film" fluid={false}/><Media className="service-portrait-a" src={projects[2].clips[0].poster} alt="Cravin Sim Golf social content" fluid={false}/><Media className="service-portrait-b" src={projects[1].clips[1].poster} alt="Altree Developments social content" fluid={false}/></div>
 </div></section>;
}
export const steps=[['Find the direction.','Your priorities, our perspective. We shape the brief together.'],['Make it happen.','Preparation, production and an edit with a clear purpose.'],['Bring it together.','Your feedback, a considered finish, and the agreed deliverables.']];
export function Process(){return <section className="process-scene" data-scene="process"><div className="process-stage"><h2>Made<br/>beside you.</h2><Media className="process-image" src={projects[2].clips[1].poster} alt="A frame from Cravin Sim Golf content" fluid={false}/><div className="process-copy">{steps.map(([h,p])=><article key={h}><h3>{h}</h3><p>{p}</p></article>)}</div></div></section>}
export function ProofContact(){return <section className="proof-contact" data-scene="proof"><div className="proof-stage"><blockquote>“I observed them truly embed themselves naturally, as an extension of the client, bringing to life their client’s vision.”</blockquote><div className="review-attribution"><p>Peter A Jaciw</p><p>Talent & Executive Producer. Reviewing his experience as talent on a Made Beside project.</p></div></div><div className="contact-reveal"><h2>Tell us what<br/>you have in mind.</h2><div className="contact-reveal-actions"><a className="ending-email" href="mailto:hello@madebeside.com">hello@madebeside.com</a><Action href="/contact/">Let’s talk</Action></div></div></section>}
export function Home(){return <><Opening/><WorkSequence/><Production/><ServicesComposition/><Process/><ProofContact/></>}
