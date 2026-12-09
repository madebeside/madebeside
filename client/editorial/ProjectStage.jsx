import React,{useEffect,useState} from 'react';
import Film from './Film';
export default function ProjectStage({project}){
 const [selected,setSelected]=useState(0);
 useEffect(()=>{
   function selectLinkedFilm(){
     const match=/^#film-choice-(\d+)$/.exec(window.location.hash);
     if(match && Number(match[1])<project.clips.length) setSelected(Number(match[1]));
   }
   selectLinkedFilm();
   window.addEventListener('hashchange',selectLinkedFilm);
   return ()=>window.removeEventListener('hashchange',selectLinkedFilm);
 },[project]);
 return <section className="project-stage" aria-label={project.title+' films'}>{project.clips.length>1&&<div className="film-choices" role="tablist" aria-label="Choose a film">{project.clips.map((clip,i)=><button key={clip.title} id={'film-choice-'+i} role="tab" aria-controls={'film-panel-'+i} aria-selected={selected===i} tabIndex={selected===i?0:-1} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:project.clips.length-1))%project.clips.length;window.dispatchEvent(new CustomEvent('made-film-play',{detail:null}));setSelected(next);document.getElementById('film-choice-'+next)?.focus();}}} onClick={()=>{window.dispatchEvent(new CustomEvent('made-film-play',{detail:null}));setSelected(i);}} title={clip.title}>{project.title+' video '+(i+1)}</button>)}</div>}<div className="project-films">{project.clips.map((clip,i)=><div key={clip.title} role={project.clips.length>1?'tabpanel':undefined} id={'film-panel-'+i} aria-labelledby={project.clips.length>1?'film-choice-'+i:undefined} hidden={selected!==i}><Film clip={clip}/></div>)}</div></section>;
}
