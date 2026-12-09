import React,{useEffect,useRef} from 'react';
import {filmStripPose} from './interaction-math.mjs';

const vertex=`precision mediump float;
attribute vec2 point;
varying vec2 uv;
uniform vec2 viewport,cardSize;
uniform vec3 location;
uniform float angle,bend;
void main(){
 uv=vec2(point.x*.5+.5,1.-(point.y*.5+.5));
 vec3 p=vec3(point*cardSize*.5,sin((point.x+1.)*1.5707963)*bend);
 float c=cos(angle),s=sin(angle);
 p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+location;
 float perspective=1400./(1400.-p.z);
 gl_Position=vec4(p.x*perspective/(viewport.x*.5),-p.y*perspective/(viewport.y*.5),0.,1.);
}`;
const fragment=`precision mediump float;
varying vec2 uv;
uniform sampler2D photo;
uniform vec2 cover,cardSize;
uniform float reveal,opacity,tint;
void main(){
 vec2 q=abs((uv-.5)*cardSize)-cardSize*.5+12.;
 float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-12.;
 if(edge>0.)discard;
 vec3 image=texture2D(photo,(uv-.5)*cover+.5).rgb;
 vec3 back=mix(vec3(.025,.06,.07),vec3(.12,.02,.035),tint);
 back+=.025*(1.-uv.y);
 float front=smoothstep(uv.x-.06,uv.x+.06,reveal*1.12-.06);
 gl_FragColor=vec4(mix(back,image,front),opacity);
}`;

// Draw only when scroll, assets or the viewport change. The linked images stay underneath.
export default function FilmStripCanvas({films}){
 const ref=useRef();
 useEffect(()=>{
  const canvas=ref.current,stage=canvas.parentElement,section=canvas.closest('[data-chapter]');
  const query=matchMedia('(min-width:1025px) and (min-height:700px) and (prefers-reduced-motion:no-preference)');
  let dispose=()=>{};
  const setup=()=>{
   dispose();dispose=()=>{};
   if(!query.matches)return;
   const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
   if(!gl){canvas.dataset.graphics='unavailable';return;}
   let disposed=false,lost=false,ready=false,progress=0,program,buffer;
   const shaders=[],textures=[];
   try{
    const compile=(type,source)=>{const shader=gl.createShader(type);shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader;};
    program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const mesh=[];
    for(let x=0;x<40;x++)for(let y=0;y<8;y++){const a=x/20-1,b=(x+1)/20-1,c=y/4-1,d=(y+1)/4-1;mesh.push(a,c,b,c,a,d,a,d,b,c,b,d);}
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const uniform=Object.fromEntries(['viewport','cardSize','location','angle','bend','cover','reveal','opacity','tint'].map(n=>[n,gl.getUniformLocation(program,n)]));
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const draw=()=>{
     if(!ready||disposed||lost)return;
     const box=stage.getBoundingClientRect(),ratio=Math.min(devicePixelRatio,1.5),w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
     if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
     gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);gl.uniform2f(uniform.viewport,box.width,box.height);
     textures.forEach((texture,i)=>{
      const p=filmStripPose(i,films.length,progress,box.width,box.height);
      gl.bindTexture(gl.TEXTURE_2D,texture.id);gl.uniform2f(uniform.cardSize,p.width,p.height);gl.uniform3f(uniform.location,p.x,p.y,p.z);
      gl.uniform1f(uniform.angle,p.angle*Math.PI/180);gl.uniform1f(uniform.bend,p.bend);gl.uniform1f(uniform.reveal,p.reveal);gl.uniform1f(uniform.opacity,p.opacity);gl.uniform1f(uniform.tint,i/(films.length-1));
      const crop=p.width/p.height,source=texture.width/texture.height;gl.uniform2f(uniform.cover,source>crop?crop/source:1,source>crop?1:source/crop);gl.drawArrays(gl.TRIANGLES,0,40*8*6);
     });
    };
    const render=e=>{progress=e.detail;draw();};
    const loss=()=>{lost=true;stage.classList.remove('strip-webgl');};
    section.addEventListener('film-strip-progress',render);canvas.addEventListener('webglcontextlost',loss);
    const resize=new ResizeObserver(draw);resize.observe(stage);
    let started=false;
    const seen=new IntersectionObserver(entries=>{
     if(started||!entries.some(e=>e.isIntersecting))return;started=true;
     Promise.all(films.map(f=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=f.poster;}))).then(images=>{
      if(disposed||lost)return;
      for(const image of images){const id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);textures.push({id,width:image.naturalWidth,height:image.naturalHeight});}
      ready=true;stage.classList.add('strip-webgl');draw();
     }).catch(()=>{if(!disposed)stage.classList.remove('strip-webgl');});
    },{rootMargin:'600px'});seen.observe(section);
    dispose=()=>{disposed=true;seen.disconnect();resize.disconnect();section.removeEventListener('film-strip-progress',render);canvas.removeEventListener('webglcontextlost',loss);stage.classList.remove('strip-webgl');textures.forEach(t=>gl.deleteTexture(t.id));gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));};
   }catch(error){canvas.dataset.graphics=String(error.message);stage.classList.remove('strip-webgl');textures.forEach(t=>gl.deleteTexture(t.id));if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));}
  };
  setup();query.addEventListener('change',setup);return()=>{query.removeEventListener('change',setup);dispose();};
 },[films]);
 return <canvas ref={ref} className="film-strip-canvas" aria-hidden="true"/>;
}
