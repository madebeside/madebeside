import {useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function Motion(){useEffect(()=>{const mm=gsap.matchMedia();let disposed=false;mm.add('(prefers-reduced-motion: no-preference)',()=>{const ctx=gsap.context(()=>{const fan=document.querySelector('.forest-fan');if(fan){gsap.fromTo(fan,{scale:1.55,rotation:-12,opacity:0},{scale:1,rotation:0,opacity:1,duration:1.5,ease:'power3.out'});gsap.to('.fan-camera',{yPercent:12,scale:.92,ease:'none',scrollTrigger:{trigger:'.forest-hero',start:'top top',end:'bottom top',scrub:true}});}
document.querySelectorAll('.selected-grid').forEach(el=>gsap.fromTo(el,{clipPath:'inset(12% 0% 0% 0% round 30px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 55%',scrub:true}}));
document.querySelectorAll('.creative-shape,.process-section>.shape-bg,.review-section>.shape-bg').forEach((el,i)=>gsap.fromTo(el,{y:45,scaleX:i%2?.94:1.04},{y:0,scaleX:1,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top 95%',end:'top 30%',scrub:true}}));
document.querySelectorAll('.service-item,.process-section article').forEach(el=>gsap.fromTo(el,{y:35},{y:0,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 95%',end:'top 65%',scrub:true}}));
});return()=>ctx.revert();});document.fonts.ready.then(()=>{if(!disposed)ScrollTrigger.refresh();});return()=>{disposed=true;mm.revert();};},[]);return null}
