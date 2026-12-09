import React,{useEffect,useRef,useState} from 'react';
// Vimeo is contacted only after an intentional play action.
export default function Film({clip,showCaption=true}){
 const frame=useRef(),box=useRef(),native=useRef(),visible=useRef(true),desired=useRef(false);const [loaded,load]=useState(false),[playing,play]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(clip.duration||0),[muted,mute]=useState(false),[error,setError]=useState(false);
 const send=(method,value)=>frame.current?.contentWindow?.postMessage({method,value},'https://player.vimeo.com');
 useEffect(()=>{
  const message=e=>{if(e.origin!=='https://player.vimeo.com'||e.source!==frame.current?.contentWindow)return;let d=e.data;try{if(typeof d==='string')d=JSON.parse(d);}catch{return;}
   if(d.event==='ready'){['play','pause','timeupdate','ended','error'].forEach(value=>send('addEventListener',value));send('getDuration');if(desired.current&&visible.current&&!document.hidden)send('play');}
   if(d.event==='ended'){desired.current=false;load(false);}if(d.event==='play')play(true);if(d.event==='pause'||d.event==='ended')play(false);if(d.event==='timeupdate'){setTime(d.data.seconds);setDuration(d.data.duration);}if(d.method==='getDuration')setDuration(d.value);if(d.event==='error')setError(true);
  };
  const stop=()=>{desired.current=false;send('pause');native.current?.pause();};
  const visibility=()=>{if(document.hidden)stop();};
  const other=e=>{if(e.detail!==box.current)stop();};
  window.addEventListener('message',message);window.addEventListener('made-film-play',other);document.addEventListener('visibilitychange',visibility);
  const observer=new IntersectionObserver(entries=>{visible.current=entries[0].isIntersecting;if(!visible.current)stop();});if(box.current)observer.observe(box.current);
  return()=>{observer.disconnect();window.removeEventListener('message',message);window.removeEventListener('made-film-play',other);document.removeEventListener('visibilitychange',visibility);};
 },[]);
 useEffect(()=>{if(playing)window.dispatchEvent(new CustomEvent('made-film-play',{detail:box.current}));},[playing]);
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 return <figure className="film" ref={box} aria-label={clip.title}>
 {clip.vimeoId?<><div className="film-screen">{loaded?<iframe ref={frame} tabIndex={-1} title={clip.title} src={'https://player.vimeo.com/video/'+clip.vimeoId+'?controls=0&title=0&byline=0&portrait=0&dnt=1&autoplay=0'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen/>:<button className="film-poster" onClick={()=>{desired.current=true;load(true);}} aria-label={'Play '+clip.title}><img src={clip.poster} alt="" loading="lazy"/><span>Play film</span></button>}</div>{loaded&&<div className="film-controls"><button onClick={()=>{desired.current=!desired.current;send(desired.current?'play':'pause');}}>{playing?'Pause':'Play'}</button><label className="seek">Position <input aria-label={'Seek '+clip.title} type="range" min="0" max={duration||1} step="0.1" value={time} onChange={e=>{setTime(+e.target.value);send('setCurrentTime',+e.target.value);}}/></label><output>{clock(time)} / {clock(duration)}</output><button onClick={()=>{mute(!muted);send('setVolume',muted?1:0);}}>{muted?'Unmute':'Mute'}</button><button onClick={()=>box.current?.requestFullscreen?.().catch(()=>setError(true))}>Full screen</button></div>}{error&&<p role="status">The player could not complete that action. <a href={'https://vimeo.com/'+clip.vimeoId}>Watch on Vimeo</a>.</p>}</>:<video ref={native} controls playsInline preload="none" poster={clip.poster} onPlay={()=>play(true)} onPause={()=>play(false)} onError={()=>setError(true)}><source src={clip.src}/>{clip.captions&&<track kind="captions" src={clip.captions} srcLang="en" label="English"/>}</video>}
 {showCaption&&<figcaption>{clip.title}{clip.id?.startsWith('altree-') && <> · {clock(clip.duration)}</>}{clip.vimeoId&&<> · <a href={'https://vimeo.com/'+clip.vimeoId}>Open on Vimeo</a></>}{!clip.vimeoId&&error&&<> · Video unavailable. <a href={clip.src}>Open video</a></>}</figcaption>}</figure>;
}
