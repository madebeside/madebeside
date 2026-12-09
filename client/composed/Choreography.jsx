import {useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Native scroll owns progress. Each scene has one reversible timeline and a
// still opening/closing interval; no wheel interception or second scroll engine.
export default function Choreography(){useEffect(()=>{
 const mm=gsap.matchMedia();
 mm.add('(min-width: 1101px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)',()=>{
  const opening=document.querySelector('.opening-scene');
  if(opening){
   const stage=opening.querySelector('.opening-stage'),title=opening.querySelector('.opening-title');
   const timeline=gsap.timeline({scrollTrigger:{trigger:opening,start:'top top',end:()=>'+='+innerHeight*1.2,pin:stage,scrub:true,invalidateOnRefresh:true}});
   timeline.to({}, {duration:.15})
    .to('.opening-film',{clipPath:'inset(0% 0% 0% 0%)',duration:.45,ease:'none'},.15)
    .to('.opening-film img',{scale:1,duration:.45,ease:'none'},.15)
    .to('.opening-caption',{autoAlpha:0,duration:.04},.15)
    .fromTo('.opening-feature',{autoAlpha:0,y:32},{autoAlpha:1,y:0,duration:.14},.63)
    
    .to('.film-launch',{yPercent:40,duration:.65,ease:'none'},.15)
    .to({}, {duration:.23});
  }
  document.querySelectorAll('.work-composition').forEach((section,index)=>{const i=section.classList.contains('work-shape-1')?1:section.classList.contains('work-shape-2')?2:index;
   const timeline=gsap.timeline({scrollTrigger:{trigger:section,start:'top 85%',end:'bottom 60%',scrub:true,invalidateOnRefresh:true}});
   if(i===0){timeline.fromTo(section.querySelector('.work-art'),{clipPath:'inset(0% 0% 16% 16%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1,ease:'none'},0);timeline.fromTo(section.querySelector('.work-name'),{xPercent:8},{xPercent:0,duration:1,ease:'none'},0);}
   if(i===1){timeline.fromTo(section.querySelector('.work-image-0'),{xPercent:-24,yPercent:18},{xPercent:0,yPercent:0,duration:1,ease:'none'},0);timeline.fromTo(section.querySelector('.work-image-1'),{xPercent:20,yPercent:-10},{xPercent:0,yPercent:12,duration:1,ease:'none'},0);}
   if(i===2){timeline.fromTo(section.querySelector('.work-image-1'),{yPercent:25},{yPercent:0,duration:1,ease:'none'},0);timeline.fromTo(section.querySelector('.work-image-2'),{clipPath:'inset(25% 0 0 0)',yPercent:-18},{clipPath:'inset(0% 0 0 0)',yPercent:0,duration:1,ease:'none'},0);}
  });
  // Both sides of the project boundary share one progress owner. Child image
  // translations above remain separate from these parent masks.
  const projects=[...document.querySelectorAll('.work-composition')].filter(e=>e.querySelector('.work-art'));
  projects.slice(0,-1).forEach((section,i)=>{
   const outgoing=section.querySelector('.work-art'),incoming=projects[i+1].querySelector('.work-art');
   gsap.timeline({scrollTrigger:{trigger:section,start:'bottom bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true}})
    .fromTo(outgoing,{clipPath:'polygon(0% 0%,100% 0%,100% 100%,0% 100%)'},{clipPath:'polygon(0% 0%,100% 0%,100% 74%,0% 100%)',duration:1,ease:'none'},0)
    .fromTo(incoming,{clipPath:'polygon(0% 24%,100% 0%,100% 100%,0% 100%)'},{clipPath:'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',duration:1,ease:'none'},0);
  });
  document.querySelectorAll('.production-scene').forEach(section=>{
   const timeline=gsap.timeline({scrollTrigger:{trigger:section,start:'top top',end:()=>'+='+innerHeight*.6,pin:section.querySelector('.production-stage'),scrub:true,invalidateOnRefresh:true}});
   timeline.to({}, {duration:.12}).to(section.querySelector('.production-left'),{xPercent:-34.3,yPercent:0,clipPath:'inset(0 12% 0 0)',duration:.55,ease:'none'},.12)
    .to(section.querySelector('.production-right'),{xPercent:34.3,yPercent:24,clipPath:'inset(0 0 0 12%)',duration:.55,ease:'none'},.12).fromTo(section.querySelector('.production-copy'),{autoAlpha:0},{autoAlpha:1,duration:.08},.65).to({}, {duration:.27});
  });
  document.querySelectorAll('.process-scene').forEach(section=>{
   const image=section.querySelector('.process-image');
   gsap.fromTo(image,{clipPath:'inset(0 48% 0 0)',xPercent:18},{clipPath:'inset(0 0% 0 0)',xPercent:0,ease:'none',scrollTrigger:{trigger:section,start:'top 70%',end:'top 5%',scrub:true}});
  });
  document.querySelectorAll('[data-secondary-scene="project"]').forEach((section,i)=>{
   const images=section.querySelectorAll('.media-surface');
   if(images.length>1)gsap.fromTo(images[1],{yPercent:i%2?18:-18},{yPercent:0,ease:'none',scrollTrigger:{trigger:section,start:'top 85%',end:'bottom 70%',scrub:true}});
  });
  document.querySelectorAll('[data-secondary-scene="studio"]').forEach(section=>{
   const images=section.querySelectorAll('.media-surface');
   if(images.length>1)gsap.fromTo(images[1],{yPercent:24},{yPercent:-8,ease:'none',scrollTrigger:{trigger:section,start:'top 80%',end:'bottom 70%',scrub:true}});
  });
 });
 mm.add('(max-width: 1100px) and (prefers-reduced-motion: no-preference)',()=>{
  document.querySelectorAll('.work-shape-1').forEach(section=>gsap.fromTo(section.querySelector('.work-image-1'),{yPercent:14},{yPercent:0,ease:'none',scrollTrigger:{trigger:section,start:'top 75%',end:'bottom 75%',scrub:true}}));
  document.querySelectorAll('.production-scene').forEach(section=>{
   const timeline=gsap.timeline({scrollTrigger:{trigger:section,start:'top 70%',end:'bottom 75%',scrub:true}});
   timeline.fromTo(section.querySelector('.production-right'),{yPercent:18,xPercent:-8},{yPercent:-5,xPercent:0,ease:'none'},0).fromTo(section.querySelector('.production-left'),{clipPath:'inset(0 12% 0 0)'},{clipPath:'inset(0 0% 0 0)',ease:'none'},0);
  });
 });
 mm.add('(prefers-reduced-motion: no-preference)',()=>{
  document.querySelectorAll('.contact-reveal').forEach(section=>gsap.fromTo(section,{'--contact-edge':'20%'},{'--contact-edge':'0%',ease:'none',scrollTrigger:{trigger:section,start:'top 95%',end:'top 50%',scrub:true}}));
  document.querySelectorAll('[data-secondary-scene="service"]').forEach(section=>{
   const image=section.querySelector('.media-surface');
   if(image)gsap.fromTo(image,{clipPath:'inset(8% 8% 8% 8%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:section,start:'top 85%',end:'top 15%',scrub:true}});
  });
 });
 let disposed=false;const refresh=()=>{if(!disposed)ScrollTrigger.refresh();};
 document.fonts?.ready.then(refresh);window.addEventListener('load',refresh);
 return()=>{disposed=true;window.removeEventListener('load',refresh);mm.revert();};
 },[]);return null;}
