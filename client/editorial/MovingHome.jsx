import React,{useEffect,useRef,useState} from 'react';
export default function MovingHome({children}){
 const scene=useRef(),film=useRef(),[paused,setPaused]=useState(true),[silent,setSilent]=useState(true);
 useEffect(()=>{
  const root=scene.current,video=film.current,reduce=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,x=0,y=0,tx=0,ty=0,visible=true;
  const schedule=()=>{if(!raf&&!reduce.matches)raf=requestAnimationFrame(tick);};
  const move=e=>{if(!visible)return;tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;schedule();};
  const tick=()=>{raf=0;if(reduce.matches)return;x+=(tx-x)*.065;y+=(ty-y)*.065;root.style.setProperty('--mx',x);root.style.setProperty('--my',y);const r=root.getBoundingClientRect();root.style.setProperty('--progress',Math.min(1,Math.max(0,-r.top/(innerHeight*.8))));if(visible&&(Math.abs(tx-x)>.001||Math.abs(ty-y)>.001))schedule();};
  const stop=()=>{video.pause();setPaused(true);};const visibility=()=>{if(document.hidden)stop();};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)stop();},{threshold:.08});observer.observe(root);
  const change=()=>{if(reduce.matches)stop();};window.addEventListener('pointermove',move,{passive:true});document.addEventListener('visibilitychange',visibility);reduce.addEventListener('change',change);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',visibility);reduce.removeEventListener('change',change);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
 },[]);
 const toggle=()=>{const video=film.current;if(video.paused)video.play().then(()=>setPaused(false)).catch(()=>setPaused(true));else{video.pause();setPaused(true);}};
 return <><section className="moving-opening" ref={scene} style={{'--mx':0,'--my':0,'--progress':0}}>
 <div className="moving-title"><h1>Good things,<br/><span>made beside.</span></h1><p>Films. Photography. Social content.<br/>A creative production studio in Toronto.</p></div>
 <div className="orbit orbit-one"><img src="/projects/altree-developments/video-2.jpg" alt="A detail from Altree Developments content"/><span>People / place</span></div>
 <div className="orbit orbit-two"><img src="/projects/altree-developments/video-3.jpg" alt="Altree Developments social film"/><span>Stories / motion</span></div>
 <div className="moving-frame"><div className="frame-top"><span>MADE BESIDE</span><span>In the frame / 01</span></div><video ref={film} playsInline muted={silent} loop preload="none" poster="/projects/cravin-sim-golf/video-1.webp" aria-label="Cravin Sim Golf social film preview"><source src="/projects/cravin-sim-golf/video-1.mp4"/></video><button className="frame-play" onClick={toggle} aria-label={paused?'Play film preview':'Pause film preview'}>{paused?'Play film':'Pause'}</button><div className="frame-bottom"><a href="/portfolio/cravin-sim-golf/">Cravin Sim Golf — Social media content</a><button onClick={()=>setSilent(!silent)}>{silent?'Sound off':'Sound on'}</button></div></div>
 <div className="opening-foot"><span>Made with you.<br/>From the first idea.</span><a href="#selected-work">Scroll to explore <span aria-hidden="true">↓</span></a></div>
 </section><section className="moving-statement"><p>We get close.<br/>To your story.<br/><span>To what makes it yours.</span></p><div>Film, photography and content made beside the people behind the business. From one shoot to an ongoing creative partnership.<a href="/studio/">Meet your creative partner</a></div></section><div id="selected-work">{children}</div></>;
}
