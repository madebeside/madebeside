import React,{useEffect,useRef,useState} from 'react';
const links=[['Work','/portfolio/'],['Services','/capabilities/'],['Studio','/studio/'],['Contact','/contact/']];
export default function SiteHeader({path}){
 const [open,setOpen]=useState(false),button=useRef(),nav=useRef();
 useEffect(()=>{
  if(!open)return;
  const background=[document.querySelector('main'),document.querySelector('.site-footer')].filter(Boolean);
  background.forEach(el=>el.inert=true);
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';const focusFrame=setTimeout(()=>nav.current?.querySelector('a')?.focus(),80);
  const key=e=>{if(e.key==='Escape'){setOpen(false);button.current?.focus();}if(e.key==='Tab'){const nodes=[button.current,...nav.current.querySelectorAll('a')],i=nodes.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();nodes.at(-1).focus();}else if(!e.shiftKey&&i===nodes.length-1){e.preventDefault();nodes[0].focus();}}};
  const media=matchMedia('(min-width: 761px)'),resize=()=>{if(media.matches)setOpen(false);};
  document.addEventListener('keydown',key);media.addEventListener('change',resize);
  return()=>{clearTimeout(focusFrame);background.forEach(el=>el.inert=false);document.body.style.overflow=previous;document.removeEventListener('keydown',key);media.removeEventListener('change',resize);};
 },[open]);
 return <header className={'site-header'+(open?' menu-open':'')}><a className="wordmark" href="/" aria-label="Made Beside home"><img src="/identity/made-beside-960.webp" alt="Made Beside" width="170" height="44"/></a><button ref={button} className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={()=>setOpen(v=>!v)}>{open?'Close':'Menu'}<span aria-hidden="true">{open?'−':'+'}</span></button><nav id="site-nav" ref={nav} aria-label="Main">{links.map(([text,url])=><a key={url} href={url} aria-current={path===url?'page':undefined} onClick={()=>setOpen(false)}>{text}</a>)}</nav></header>;
}

