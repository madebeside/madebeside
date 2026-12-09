# Active media and motion components
import React,{useEffect,useRef,useState} from 'react';
import {useFluid} from './useFluid';

export function Link({href,children,className=''}){return <a className={'cut-link '+className} href={href}>{children}</a>}
export function Photo({src,alt,className='',href}){
 const ref=useRef(null);useFluid(ref,src);
 const body=<><img src={src} alt={alt} loading="lazy"/><canvas ref={ref} aria-hidden="true"/></>;
 return href?<a href={href} aria-label={alt} className={'cut-photo '+className}>{body}</a>:<div className={'cut-photo '+className} role="img" aria-label={alt}>{body}</div>;
}
export function Film({clip,className='',label,preview=false}){
 const [playing,setPlaying]=useState(false),[visible,setVisible]=useState(false),[previewAllowed,setPreviewAllowed]=useState(false),[previewStopped,setPreviewStopped]=useState(true),[previewReady,setPreviewReady]=useState(false),host=useRef(null),video=useRef(null),frame=useRef(null),previewFrame=useRef(null),id=useRef(clip.id||clip.vimeoId||clip.src||clip.title);
 const previewActive=preview&&clip.vimeoId&&visible&&previewAllowed&&!previewStopped&&!playing;
 useEffect(()=>{const stop=e=>{if(e.detail!==id.current){video.current?.pause();setPlaying(false)}};const hide=()=>{if(document.hidden){video.current?.pause();setPlaying(false);setVisible(false)}else{const r=host.current?.getBoundingClientRect();setVisible(!!r&&r.bottom>0&&r.top<innerHeight)}};const motion=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setPreviewAllowed(!motion.matches);sync();motion.addEventListener('change',sync);window.addEventListener('cut:play',stop);document.addEventListener('visibilitychange',hide);const observer=new IntersectionObserver(([e])=>{setVisible(e.isIntersecting);if(!e.isIntersecting){video.current?.pause();setPlaying(false)}},{threshold:[0,.2]});if(host.current)observer.observe(host.current);const receive=e=>{if(e.origin!=='https://player.vimeo.com'||e.source!==previewFrame.current?.contentWindow)return;try{const d=typeof e.data==='string'?JSON.parse(e.data):e.data;if(d.event==='ready'||d.method==='ping'){for(const payload of [{method:'addEventListener',value:'timeupdate'},{method:'getCurrentTime'}])previewFrame.current?.contentWindow?.postMessage(JSON.stringify(payload),'https://player.vimeo.com')}if((d.event==='timeupdate'&&d.data?.seconds>0)||(d.method==='getCurrentTime'&&d.value>0))setPreviewReady(true)}catch{}};window.addEventListener('message',receive);return()=>{window.removeEventListener('message',receive);window.removeEventListener('cut:play',stop);document.removeEventListener('visibilitychange',hide);motion.removeEventListener('change',sync);observer.disconnect();video.current?.pause()}},[]);
 useEffect(()=>{if(!previewActive)setPreviewReady(false)},[previewActive]);
 function watch(){if(window.dispatchEvent(new CustomEvent('cut:focus',{detail:host.current,cancelable:true})))host.current?.scrollIntoView({block:'start',behavior:'instant'});window.dispatchEvent(new CustomEvent('cut:play',{detail:id.current}));setPlaying(true);if(!clip.vimeoId)video.current?.play().catch(()=>setPlaying(false))}
 return <div ref={host} className={'cut-film '+className+(playing?' is-playing':'')}>
  <img className="film-poster" src={clip.poster} alt={clip.title||'Made Beside film'} loading={className.includes('opening')?'eager':'lazy'} fetchPriority={className.includes('opening')?'high':'auto'}/>
  {previewActive&&<iframe ref={previewFrame} className={'cut-film-preview'+(previewReady?' is-ready':'')} title={clip.title+' muted preview'} aria-hidden="true" tabIndex="-1" src={'https://player.vimeo.com/video/'+clip.vimeoId+'?background=1&autoplay=1&muted=1&loop=1&controls=0&dnt=1'} allow="autoplay" onLoad={()=>previewFrame.current?.contentWindow?.postMessage(JSON.stringify({method:'ping'}),'https://player.vimeo.com')}/>}
  {!clip.vimeoId&&<video ref={video} src={clip.src} poster={clip.poster} controls playsInline preload="none" onPlay={()=>{setPlaying(true);window.dispatchEvent(new CustomEvent('cut:play',{detail:id.current}))}}/>}
  {!playing?<button className="cut-film-watch" onClick={watch} aria-label={'Play '+clip.title}><svg className="cut-play" aria-hidden="true" width="12" height="14" viewBox="0 0 12 14"><path fill="currentColor" d="M1 1L11 7L1 13Z"/></svg><span>{label||'Watch film'}</span></button>:clip.vimeoId&&<iframe ref={frame} title={clip.title} src={'https://player.vimeo.com/video/'+clip.vimeoId+'?autoplay=1&muted=0&controls=1&dnt=1'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen/>}
  {clip.vimeoId&&<a className="cut-film-fallback" href={'https://vimeo.com/'+clip.vimeoId}>Watch {clip.title} on Vimeo</a>}
  {preview&&visible&&previewAllowed&&!playing&&<button className="cut-preview-toggle" onClick={()=>setPreviewStopped(v=>!v)}>{previewStopped?'Play preview':'Stop preview'}</button>}
  {playing&&<button className="cut-film-close" onClick={()=>{video.current?.pause();setPlaying(false)}}>Close film</button>}
 </div>
}
export function Closing(){return <section id="contact" className="cut-close"><div className="cut-close-body"><h2><span>Tell us</span><span>what you</span><span>have</span><span>in mind.</span></h2></div><div className="photo-close-shape" aria-hidden="true"/><div className="cut-close-action"><Link href="/contact/">Let’s talk</Link><a href="mailto:hello@madebeside.com">hello@madebeside.com</a></div></section>}

import React,{Children,useEffect,useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {CustomEase} from 'gsap/CustomEase';
gsap.registerPlugin(ScrollTrigger,CustomEase);
CustomEase.create('besideReveal','0.65,0,0.35,1');
const focusable='a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]';
const pauseFilms=()=>window.dispatchEvent(new CustomEvent('cut:play',{detail:'__scene_transition__'}));
function revealFor(surface){
 if(surface.querySelector('.photo-work'))return ['ellipse(0% 0% at 34% 70%)','ellipse(150% 150% at 34% 70%)'];
 if(surface.querySelector('.photo-cravin'))return ['inset(100% 0% 0% 0% round 48% 0% 0% 0%)','inset(0% 0% 0% 0% round 0% 0% 0% 0%)'];
 if(surface.querySelector('.photo-moving,.cut-studio-incision'))return ['ellipse(0% 8% at 65% 48%)','ellipse(150% 150% at 65% 48%)'];
 if(surface.querySelector('.photo-services,.cut-service-directory'))return ['ellipse(0% 0% at 50% 100%)','ellipse(160% 160% at 50% 100%)'];
 if(surface.querySelector('.cut-close'))return ['ellipse(0% 0% at 88% 55%)','ellipse(150% 150% at 88% 55%)'];
 return ['inset(100% 0% 0% 0% round 35% 35% 0% 0%)','inset(0% 0% 0% 0% round 0% 0% 0% 0%)'];
}
// One native-scroll timeline owns each handoff. Tall content receives its exact
// overflow as reading travel before the next reveal, without nested scrolling.
export default function ScrollScenes({children,className=''}){
 const root=useRef(null);
 useEffect(()=>{
  const el=root.current,stage=el.querySelector('.flow-stage'),panels=[...stage.children],surfaces=panels.map(p=>p.firstElementChild),motion=matchMedia('(prefers-reduced-motion: reduce)');
  let context,timeline,trigger,entries=[],observer,scheduled=0,resizeTimer=0,alive=true,signature='',active=0,lastTransition=-1,initialized=false;
  function destroy(){context?.revert();context=null;timeline=null;trigger=null;el.classList.remove('flow-enabled');panels.forEach(p=>{p.inert=false;p.removeAttribute('aria-hidden')});delete el.dataset.flowScene;delete el.dataset.flowTransition;}
  function updateAccess(index){if(index===active&&initialized)return;active=index;panels.forEach((p,i)=>{p.inert=i!==index;p.setAttribute('aria-hidden',String(i!==index))});el.dataset.flowScene=String(index);}
  function build(){
   if(!alive)return;if(motion.matches){destroy();el.dataset.flowState='reduced';return}
   const vh=innerHeight,compact=innerWidth<760,heights=surfaces.map(s=>Math.max(vh,s.scrollHeight)),nextSignature=[innerWidth,vh,...heights].join(':');if(nextSignature===signature&&timeline)return;
   let previous=null;if(trigger){const time=timeline.time();let index=0;entries.forEach((entry,i)=>{if(time>=entry.start)index=i});const start=entries[index].start,end=entries[index+1]?.start||timeline.duration();previous={index,progress:(time-start)/Math.max(1,end-start)}}
   el.style.minHeight=el.getBoundingClientRect().height+'px';destroy();signature=nextSignature;initialized=false;active=0;lastTransition=-1;el.classList.add('flow-enabled');el.dataset.flowState='ready';
   context=gsap.context(()=>{
    gsap.set(panels,{visibility:'hidden',clipPath:'inset(100% 0% 0% 0%)',scale:1,xPercent:0});gsap.set(panels[0],{visibility:'visible',clipPath:'inset(0% 0% 0% 0%)'});gsap.set(surfaces,{y:0,scale:1});
    timeline=gsap.timeline({paused:true});entries=[];let cursor=0;
    panels.forEach((panel,index)=>{
     const surface=surfaces[index],overflow=Math.max(0,heights[index]-vh),hold=Math.min(220,vh*(compact?.16:.23)),entry={index,start:cursor,readStart:cursor+hold,overflow,revealStart:0,revealEnd:0};entries.push(entry);timeline.addLabel('scene-'+index,cursor);
     const openingPoster=surface.querySelector('.photo-hero .film-poster'),openingGreen=surface.querySelector('.photo-hero-green');
     if(openingPoster)timeline.fromTo(openingPoster,{scale:1},{scale:1.12,duration:hold+vh*.12,ease:'none',immediateRender:false},cursor);
     if(openingGreen)timeline.fromTo(openingGreen,{yPercent:0},{yPercent:-5,duration:hold+vh*.12,ease:'none',immediateRender:false},cursor);
     timeline.to({},{duration:hold},cursor);cursor+=hold;
     if(overflow){timeline.to(surface,{y:-overflow,duration:overflow,ease:'none'},cursor);cursor+=overflow;}
     timeline.to({},{duration:vh*.12},cursor);cursor+=vh*.12;
     if(index<panels.length-1){const incoming=panels[index+1],nextSurface=surfaces[index+1],[from,to]=revealFor(nextSurface),duration=vh*(compact?.72:1.05);entry.revealStart=cursor;entry.revealEnd=cursor+duration;
      timeline.set(incoming,{visibility:'visible'},cursor).fromTo(incoming,{clipPath:from},{clipPath:to,duration,ease:'besideReveal',immediateRender:false},cursor).fromTo(nextSurface,{scale:1.12},{scale:1,duration,ease:'besideReveal',immediateRender:false},cursor).to(panel,{scale:.91,xPercent:index%2?2:-2,duration,ease:'besideReveal'},cursor).set(panel,{visibility:'hidden'},cursor+duration);const outgoingType=surface.querySelector('h1,h2,blockquote');if(outgoingType)timeline.to(outgoingType,{opacity:0,duration:duration*.24,ease:'besideReveal'},entry.revealStart);
      const type=nextSurface.querySelector('h1,h2');if(type)timeline.fromTo(type,{y:compact?28:70,autoAlpha:0},{y:0,autoAlpha:1,duration:duration*.48,ease:'besideReveal',immediateRender:false},entry.revealStart+duration*.35);
      const media=nextSurface.querySelector('.window-golf,.photo-cravin>img,.photo-moving>a,.photo-service-golf,.cut-project-primary,.cut-studio-photo-a');if(media)timeline.fromTo(media,{y:compact?-24:-70},{y:0,duration,ease:'besideReveal',immediateRender:false},entry.revealStart);
      const companion=nextSurface.querySelector('.window-altree,.photo-service-altree,.cut-studio-photo-b');if(companion)timeline.fromTo(companion,{y:compact?34:100},{y:0,duration,ease:'besideReveal',immediateRender:false},entry.revealStart);
      const shape=nextSurface.querySelector('.photo-close-shape');if(shape)timeline.fromTo(shape,{rotation:-20,scale:.85},{rotation:-8,scale:1,duration,ease:'besideReveal',immediateRender:false},entry.revealStart);
      cursor+=duration;
     }
    });
    function sync(){const time=timeline.time();let index=0,transition=-1;entries.forEach((entry,i)=>{if(time>=entry.start)index=i;if(entry.revealEnd&&time>=entry.revealStart&&time<entry.revealEnd){transition=i;if(time>entry.revealStart+(entry.revealEnd-entry.revealStart)*.7)index=i+1}});if(transition!==lastTransition&&transition>=0)pauseFilms();lastTransition=transition;updateAccess(index);initialized=true;el.dataset.flowTransition=transition<0?'rest':String(transition);el.dataset.flowProgress=timeline.progress().toFixed(4);}
    timeline.eventCallback('onUpdate',sync);trigger=ScrollTrigger.create({id:'beside-scene-flow',trigger:el,start:'top top',end:'+='+cursor,pin:stage,pinSpacing:true,animation:timeline,scrub:.42,anticipatePin:1,onRefresh:sync});sync();
   },el);
   if(previous){const index=Math.min(previous.index,entries.length-1),entry=entries[index],end=entries[index+1]?.start||timeline.duration(),position=entry.start+(end-entry.start)*previous.progress;trigger.scroll(trigger.start+position);timeline.time(position);trigger.update();}
   el.style.removeProperty('min-height');
   if(!previous&&location.hash)requestAnimationFrame(()=>jumpToHash(true));
  }
  function schedule(){cancelAnimationFrame(scheduled);scheduled=requestAnimationFrame(build)}
  function resized(){clearTimeout(resizeTimer);resizeTimer=setTimeout(schedule,160)}
  function goTo(index,offset=0,instant=false){if(!trigger)return;const entry=entries[index];window.scrollTo({top:trigger.start+entry.readStart+Math.min(Math.max(0,offset),entry.overflow),behavior:instant?'instant':'smooth'});}
  function findTarget(target){const panel=target?.closest?.('.flow-panel');if(!panel||!el.contains(panel))return null;const index=panels.indexOf(panel);return {index,offset:Math.max(0,target.getBoundingClientRect().top-surfaces[index].getBoundingClientRect().top)}}
  function jumpToHash(instant=false){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}const found=findTarget(document.getElementById(id));if(found)goTo(found.index,found.offset,instant)}
  function onClick(event){const link=event.target.closest?.('a[href]');if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!trigger)return;const url=new URL(link.href,location.href);if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)return;let id;try{id=decodeURIComponent(url.hash.slice(1))}catch{return}if(!findTarget(document.getElementById(id)))return;event.preventDefault();history.pushState(null,'',url.hash);jumpToHash();}
  function onFocusFilm(event){const found=findTarget(event.detail);if(!found||!trigger)return;event.preventDefault();goTo(found.index,found.offset,true);}
  function onKeyboard(event){if(event.key!=='Tab'||!trigger||event.altKey||event.ctrlKey||event.metaKey)return;const controls=[...panels[active].querySelectorAll(focusable)].filter(e=>e.getClientRects().length&&!e.disabled),atEnd=!event.shiftKey&&(document.activeElement===controls.at(-1)||(!controls.length&&document.activeElement===panels[active])),atStart=event.shiftKey&&(document.activeElement===controls[0]||(!controls.length&&document.activeElement===panels[active])),next=active+(atStart?-1:1);if((!atEnd&&!atStart)||next<0||next>=panels.length)return;event.preventDefault();goTo(next,0,true);timeline.time(entries[next].readStart);updateAccess(next);initialized=true;const nextControls=[...panels[next].querySelectorAll(focusable)];((event.shiftKey?nextControls.at(-1):nextControls[0])||panels[next]).focus({preventScroll:true});}
  const onHash=()=>jumpToHash(true),onPageShow=()=>{ScrollTrigger.refresh();trigger?.update()};
  document.fonts.ready.then(()=>{if(!alive)return;try{build();observer=new ResizeObserver(schedule);surfaces.forEach(s=>observer.observe(s))}catch{destroy();el.style.removeProperty('min-height');el.dataset.flowState='fallback'}});
  motion.addEventListener('change',schedule);window.addEventListener('resize',resized);window.addEventListener('hashchange',onHash);window.addEventListener('popstate',onHash);window.addEventListener('pageshow',onPageShow);window.addEventListener('cut:focus',onFocusFilm);document.addEventListener('click',onClick);document.addEventListener('keydown',onKeyboard);
  return()=>{alive=false;clearTimeout(resizeTimer);cancelAnimationFrame(scheduled);observer?.disconnect();motion.removeEventListener('change',schedule);window.removeEventListener('resize',resized);window.removeEventListener('hashchange',onHash);window.removeEventListener('popstate',onHash);window.removeEventListener('pageshow',onPageShow);window.removeEventListener('cut:focus',onFocusFilm);document.removeEventListener('click',onClick);document.removeEventListener('keydown',onKeyboard);destroy();el.style.removeProperty('min-height')};
 },[]);
 return <div className={'flow-root '+className} ref={root}><div className="flow-stage">{Children.toArray(children).map((child,i)=><div className="flow-panel" tabIndex="-1" key={child.key||i}><div className="flow-surface">{child}</div></div>)}</div></div>;
}
