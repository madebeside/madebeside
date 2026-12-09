import {useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {waveTargets,sheetGeometry,sheetMask} from './motion-model.mjs';
gsap.registerPlugin(ScrollTrigger);
export default function Motion({contentKey=''}){
 useEffect(()=>{let disposed=false;const mm=gsap.matchMedia();const refresh=()=>{if(!disposed)ScrollTrigger.refresh();};
 mm.add('(prefers-reduced-motion:no-preference)',()=>{
  const root=document.documentElement,sheets=[...document.querySelectorAll('.wipe-scene')];let measure;
  const ctx=gsap.context(()=>{
   if(sheets.length){
    root.classList.add('has-screen-wipes');
    measure=()=>{const height=innerHeight;sheets.forEach((sheet,i)=>{sheet.style.setProperty('--screen-h',height+'px');const content=sheet.querySelector('.wipe-content'),g=sheetGeometry(height,Math.max(height,content.scrollHeight),i===0,i===sheets.length-1);sheet._wipeGeometry=g;sheet.style.height=g.height+'px';sheet.style.marginBottom=-g.overlap+'px';});};
    measure();ScrollTrigger.addEventListener('refreshInit',measure);
    sheets.forEach((sheet,i)=>{
     const viewport=sheet.querySelector('.wipe-viewport'),content=sheet.querySelector('.wipe-content'),plane=sheet.querySelector('.wipe-plane'),state={entry:i===0?1:0,exit:0};const geometry=()=>sheet._wipeGeometry;
     const render=()=>{viewport.style.clipPath=sheetMask(sheet.dataset.wipe,state.entry);const active=state.entry>=.45&&state.exit<=.6;viewport.inert=!active;viewport.style.pointerEvents=active?'auto':'none';};render();
     if(i>0)gsap.to(state,{entry:1,ease:'power2.inOut',onUpdate:render,scrollTrigger:{trigger:sheet,start:'top top',end:()=>'+='+geometry().entry,scrub:true,invalidateOnRefresh:true}});
     gsap.fromTo(content,{y:0},{y:()=>-geometry().read,ease:'none',scrollTrigger:{trigger:sheet,start:()=>`top+=${geometry().entry} top`,end:()=>'+='+Math.max(1,geometry().read),scrub:true,invalidateOnRefresh:true}});
     if(i<sheets.length-1){const trigger={trigger:sheet,start:()=>`top+=${geometry().entry+geometry().read} top`,end:()=>'+='+geometry().exit,scrub:true,invalidateOnRefresh:true};gsap.to(state,{exit:1,ease:'none',onUpdate:render,scrollTrigger:trigger});gsap.fromTo(plane,{scale:1},{scale:.965,ease:'power1.in',scrollTrigger:{...trigger}});}
    });
   }
   const hero=document.querySelector('.paper-hero');if(hero)gsap.timeline({scrollTrigger:{trigger:sheets[0]||hero,start:'top top',end:()=>'+='+innerHeight,scrub:true}}).to('.hero-paper',{yPercent:10,rotation:-3,scale:1.07,ease:'none'},0).to('.hero-first',{yPercent:-15,ease:'none'},0).to('.hero-second',{yPercent:-22,ease:'none'},0);
   document.querySelectorAll('.paper-project').forEach((section,i)=>{gsap.fromTo(section.querySelector('.project-visual'),{clipPath:i%2?'inset(0% 100% 0% 0%)':'inset(12% 0% 12% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'power2.inOut',scrollTrigger:{trigger:section,start:'top 95%',end:'top 25%',scrub:true}});});
   if(!sheets.length){document.querySelectorAll('.wave path').forEach((path,i)=>gsap.to(path,{attr:{d:waveTargets[i%2]},ease:'none',scrollTrigger:{trigger:path.closest('.wave'),start:'top bottom',end:'bottom top',scrub:true}}));document.querySelectorAll('.paper-intro,.page-title,.paper-contact').forEach(section=>gsap.fromTo(section.querySelectorAll('.type-line'),{yPercent:12},{yPercent:0,ease:'power2.out',scrollTrigger:{trigger:section,start:'top 95%',end:'top 45%',scrub:true}}));}
  });
  let lenis,tick;if(matchMedia('(min-width:900px) and (pointer:fine)').matches){lenis=new Lenis({lerp:.1,autoRaf:false,anchors:true});lenis.on('scroll',ScrollTrigger.update);tick=t=>lenis.raf(t*1000);gsap.ticker.add(tick);}
  return()=>{if(measure)ScrollTrigger.removeEventListener('refreshInit',measure);ctx.revert();if(tick)gsap.ticker.remove(tick);lenis?.destroy();root.classList.remove('has-screen-wipes');sheets.forEach(sheet=>{sheet.style.height='';sheet.style.marginBottom='';const viewport=sheet.querySelector('.wipe-viewport');viewport.inert=false;viewport.style.clipPath='';viewport.style.pointerEvents='';});};
 });document.fonts.ready.then(refresh);window.addEventListener('load',refresh);return()=>{disposed=true;window.removeEventListener('load',refresh);mm.revert();};
 },[contentKey]);return null;
}