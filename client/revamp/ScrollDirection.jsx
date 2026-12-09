import {useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {filmStripPose,reelOpening} from './interaction-math.mjs';
import {sceneApertures} from './scene-apertures.mjs';
import {handoffGeometry,aperture,sceneInteractive} from './motion-model.mjs';
gsap.registerPlugin(ScrollTrigger);
export default function ScrollDirection({contentKey=''}){
 useEffect(()=>{
  const mm=gsap.matchMedia();let disposed=false;
  mm.add('(min-width:1025px) and (min-height:700px) and (prefers-reduced-motion:no-preference)',()=>{
   const root=document.documentElement;
   const all=[...document.querySelectorAll('[data-chapter]')];
   // Reserve exactly the same overlap for outgoing and incoming compositions.
   all.forEach((section,index)=>section.style.setProperty('--tail',index===all.length-1?0:1.4));
   root.classList.add('motion-enabled');
   const height=()=>innerHeight-84;
   const lenis=new Lenis({lerp:.1,smoothWheel:true,syncTouch:false,autoRaf:false,anchors:true});
   const update=()=>ScrollTrigger.update(),tick=time=>lenis.raf(time*1000);
   lenis.on('scroll',update);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
   const menu=new MutationObserver(()=>root.dataset.menu==='open'?lenis.stop():lenis.start());
   menu.observe(root,{attributes:true,attributeFilter:['data-menu']});
   const sceneCleanups=[];
   const ctx=gsap.context(()=>{
    all.forEach((section,index)=>{
     const name=section.dataset.chapter,wrapper=section.querySelector('.chapter-sticky'),plane=section.querySelector('.chapter-plane');
     const spacing=+section.style.getPropertyValue('--spacing'),tail=+section.style.getPropertyValue('--tail');
     const geom=()=>handoffGeometry(height(),spacing,tail);
     let entranceProgress=name==='hero'?1:0,exitProgress=0;
     const input=()=>wrapper.inert=!sceneInteractive(entranceProgress,exitProgress);
     input();
     if(name!=='hero'){
      const edges=sceneApertures[name]||sceneApertures.story;
      const entrance=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:section,start:'top top+=84',end:()=>'+='+geom().entranceEnd,scrub:true,invalidateOnRefresh:true,onUpdate:self=>{entranceProgress=self.progress;input();}}});
      entrance.fromTo(wrapper,{clipPath:edges[0]},{clipPath:edges[1],duration:1},0);
      if(name==='story'){entrance.fromTo(plane.querySelector('.scene-head'),{scale:1.12,transformOrigin:'35% 50%'},{scale:1,duration:1},0);entrance.fromTo(plane.querySelector('.story-copy'),{x:40},{x:0,duration:.5},.5);}
      if(name==='field')entrance.fromTo(plane.querySelector('.production-photo'),{scale:1.3,yPercent:8},{scale:1,yPercent:0,duration:1},0);
      if(name==='together')entrance.fromTo(plane.querySelector('.together-photo'),{xPercent:24,scale:1.18},{xPercent:0,scale:1,duration:1},0);
      
      if(name==='invitation'){entrance.fromTo(plane.querySelector('.scene-head'),{scale:1.18},{scale:1,duration:1},0);entrance.fromTo(plane.querySelector('.invitation-action'),{xPercent:100,clipPath:'inset(0% 100% 0% 0%)'},{xPercent:0,clipPath:'inset(0% 0% 0% 0%)',duration:.8},.2);}
     }
     if(name==='reel'){
      const model={p:0},viewer=plane.querySelector('.reel-viewer'),gap=plane.querySelector('.reel-gap');
      const draw=()=>{
       let opening=reelOpening(model.p,plane.clientWidth,height());
       gsap.set(viewer,{width:opening.width});opening=reelOpening(model.p,plane.clientWidth,height(),viewer.offsetHeight);
       gsap.set(plane.querySelector('.reel-upper'),{y:-opening.gap/2});gsap.set(plane.querySelector('.reel-lower'),{y:opening.gap/2});
       gsap.set(gap,{clipPath:`inset(${opening.top}px 0px ${height()-opening.bottom}px 0px)`});
       gsap.set(viewer,{scale:opening.scale,autoAlpha:opening.gap>24?1:0});gap.inert=opening.scale<.35;
      };
      gsap.to(model,{p:1,ease:'none',onUpdate:draw,scrollTrigger:{trigger:section,start:()=>`top+=${height()*1.05} top+=84`,end:()=>`top+=${height()*(spacing-.65)} top+=84`,scrub:true,invalidateOnRefresh:true,onRefresh:draw}});
      const resized=new ResizeObserver(draw);resized.observe(viewer);sceneCleanups.push(()=>{resized.disconnect();gap.inert=false;});draw();
     }
     if(name==='deck'){
      const model={p:0},cards=[...plane.querySelectorAll('[data-deck-card]')];
      const draw=()=>{
       cards.forEach((card,i)=>{const p=filmStripPose(i,cards.length,model.p,plane.clientWidth,height());gsap.set(card,{x:p.x,y:p.y,xPercent:-50,yPercent:-50,z:p.z,rotationY:p.angle,width:p.width,height:p.height,opacity:p.opacity});card.inert=p.opacity<.5;});
       section.dispatchEvent(new CustomEvent('film-strip-progress',{detail:model.p}));
      };
      gsap.to(model,{p:1,ease:'none',onUpdate:draw,scrollTrigger:{trigger:section,start:()=>`top+=${height()*.95} top+=84`,end:()=>`top+=${height()*(spacing-.65)} top+=84`,scrub:true,invalidateOnRefresh:true,onRefresh:draw}});draw();
     }
     if(name==='projects'){
      const interior=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:section,start:()=>`top+=${height()*.8} top+=84`,end:()=>`top+=${height()*2.05} top+=84`,scrub:true,invalidateOnRefresh:true}});
      interior.fromTo(plane.querySelector('.work-composition>h2'),{xPercent:-8},{xPercent:0,duration:1},0)
       .fromTo(plane.querySelector('.work-window-0'),{xPercent:-20,yPercent:25,clipPath:'inset(0% 100% 0% 0%)'},{xPercent:0,yPercent:0,clipPath:'inset(0% 0% 0% 0%)',duration:1.1},0)
       .fromTo(plane.querySelector('.work-window-1'),{yPercent:-30,clipPath:'inset(100% 0% 0% 0%)'},{yPercent:0,clipPath:'inset(0% 0% 0% 0%)',duration:.9},.15)
       .fromTo(plane.querySelector('.work-window-2'),{xPercent:25,clipPath:'inset(0% 0% 0% 100%)'},{xPercent:0,clipPath:'inset(0% 0% 0% 0%)',duration:.9},.35);
     }
     if(tail>.5){
      const exit=gsap.timeline({scrollTrigger:{trigger:section,start:()=>`top+=${geom().exitStart} top+=84`,end:()=>`top+=${geom().exitEnd} top+=84`,scrub:true,invalidateOnRefresh:true,onUpdate:self=>{exitProgress=self.progress;input();}}});
      if(name==='hero')exit.to(plane.querySelector('.hero-background'),{scale:1.11,yPercent:-5,ease:'none',duration:1},0);
      else if(name==='story')exit.to(plane,{scale:.9,rotation:-1,transformOrigin:'55% 50%',ease:'power1.inOut',duration:1},0);
      else if(name==='field')exit.to(plane.querySelector('.field-image'),{scale:1.1,xPercent:-5,ease:'power1.inOut',duration:1},0);
      else if(name==='together')exit.to(plane.querySelector('.together-photo'),{xPercent:-20,yPercent:-8,ease:'power1.inOut',duration:1},0);
      else if(name==='services')exit.to(plane,{scale:.94,transformOrigin:'center 70%',ease:'power1.in',duration:1},0);
      else exit.to(plane,{yPercent:-8,ease:'none',duration:1},0);
      // A subtle exposure falloff, never an uncovered void beneath a split image.
      const shade=document.createElement('div');shade.className='transition-shade';wrapper.append(shade);
      exit.fromTo(shade,{opacity:0},{opacity:.25,ease:'none',duration:1},0);
     }
    });
    const hero=document.querySelector('.hero');
    if(hero){
     const model={reveal:0,pointer:1},target={x:0,y:0},smooth={x:0,y:0};
     const green=hero.querySelector('.hero-green'),tan=hero.querySelector('.hero-tan');
     let visible=true;
     const seen=new IntersectionObserver(entries=>visible=entries[0].isIntersecting);seen.observe(hero.querySelector('.chapter-sticky'));
     const draw=()=>{
      if(!visible)return;const a=1-Math.pow(.95,gsap.ticker.deltaRatio());smooth.x+=(target.x-smooth.x)*a;smooth.y+=(target.y-smooth.y)*a;
      const v=aperture(smooth.x,smooth.y,model.pointer),r=model.reveal;
      green.style.clipPath=`polygon(0 0,${v.upper*(1-r)}% 0,${v.middle*(1-r)}% ${v.bend}%,${v.lower*(1-r)}% 100%,0 100%)`;
      const rt=v.rightTop+(100-v.rightTop)*r,rb=v.rightBottom+(100-v.rightBottom)*r;
      const curve=Array.from({length:17},(_,i)=>{const t=1-i/16;return `${rt+(rb-rt)*t*t}% ${t*100}%`;}).join(',');
      tan.style.clipPath=`polygon(${rt}% 0,100% 0,100% 100%,${curve})`;
     };
     const move=e=>{const b=hero.querySelector('.chapter-sticky').getBoundingClientRect();target.x=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1));target.y=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1));};
     const reset=()=>{target.x=0;target.y=0;};hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',reset);gsap.ticker.add(draw);
     const tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top+=84',end:()=>'+='+height()*.95,scrub:true,invalidateOnRefresh:true}});
     tl.to(model,{reveal:1,pointer:0,duration:1,ease:'power2.inOut'},0)
      .to(hero.querySelector('.hero-title'),{yPercent:-25,autoAlpha:0,duration:.65,ease:'power1.in'},.15)
      .to(hero.querySelector('.hero-copy'),{y:-35,autoAlpha:0,duration:.4,ease:'none'},.1);
     hero._cleanup=()=>{seen.disconnect();gsap.ticker.remove(draw);hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',reset);};
    }
   });
   const hashTarget=()=>{
    if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=document.getElementById(id),chapter=target?.closest('[data-chapter]');if(!chapter)return;
    lenis.scrollTo(chapter.getBoundingClientRect().top+scrollY-84+height()*.9,{immediate:true});
   };
   const anchor=e=>{const link=e.target.closest('a[href^="#"]');if(!link||!document.getElementById(link.hash.slice(1))?.closest('[data-chapter]'))return;e.preventDefault();e.stopPropagation();history.pushState(null,'',link.hash);hashTarget();};
   document.addEventListener('click',anchor,true);window.addEventListener('hashchange',hashTarget);
   document.fonts?.ready.then(()=>{if(!disposed){ScrollTrigger.refresh();hashTarget();}});ScrollTrigger.refresh();
   return()=>{document.removeEventListener('click',anchor,true);window.removeEventListener('hashchange',hashTarget);document.querySelector('.hero')?._cleanup?.();sceneCleanups.forEach(clean=>clean());ctx.revert();all.forEach(s=>s.querySelector('.chapter-sticky').inert=false);document.querySelectorAll('.transition-shade').forEach(e=>e.remove());menu.disconnect();gsap.ticker.remove(tick);lenis.off('scroll',update);lenis.destroy();root.classList.remove('motion-enabled');document.querySelectorAll('.hero-green,.hero-tan').forEach(e=>e.style.removeProperty('clip-path'));document.querySelectorAll('[data-deck-card],.reel-gap,.reel-viewer,.reel-upper,.reel-lower').forEach(e=>{e.removeAttribute('style');if(e.matches('[data-deck-card]'))e.inert=false;});};
  });
  mm.add('((max-width:1024px) or (max-height:699px)) and (prefers-reduced-motion:no-preference)',()=>{
   const ctx=gsap.context(()=>{
    if(document.querySelector('.field-image .production-photo'))gsap.fromTo('.field-image .production-photo',{scale:1.08,yPercent:4},{scale:1,yPercent:-4,ease:'none',scrollTrigger:{trigger:'.field',start:'top bottom',end:'bottom top',scrub:true}});
    if(document.querySelector('.together-photo'))gsap.fromTo('.together-photo',{clipPath:'inset(0% 0% 0% 15% round 28% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0% round 8% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:'.together',start:'top 85%',end:'center 50%',scrub:true}});
   });return()=>ctx.revert();
  });
  return()=>{disposed=true;mm.revert();};
 },[contentKey]);return null;
}
