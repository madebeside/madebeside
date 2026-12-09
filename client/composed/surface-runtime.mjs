import {sampleDisturbance,coverMapping,coverOffset,followPointer} from './surface-state.mjs';
const vertex=`attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const fragment=`precision highp float;
varying vec2 uv;
uniform sampler2D photo;
uniform vec2 size,crop,offset;
uniform vec4 drops[12];
uniform float angles[12],strength;
uniform vec3 paper,rule;
float field(vec2 p){float f=0.;for(int i=0;i<12;i++){
 vec2 d=p-drops[i].xy;float a=angles[i];
 d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
 d.x/=max(1.,drops[i].w);
 float theta=atan(d.y,d.x);
 float radius=1.+.095*sin(theta*3.+float(i))+.06*sin(theta*5.-float(i));
 f+=exp(-dot(d,d)/(1900.*radius))*drops[i].z;
}return f;}
void main(){
 vec2 p=vec2(uv.x,1.-uv.y)*size;float f=field(p)*strength;
 vec2 slope=vec2(field(p+vec2(2.,0.))-field(p-vec2(2.,0.)),field(p+vec2(0.,2.))-field(p-vec2(0.,2.)));
 vec2 displaced=uv+vec2(slope.x,-slope.y)*.12*strength;
 vec4 c=texture2D(photo,displaced*crop+offset);
 vec2 lines=abs(mod(p+10.,24.)-12.);float ruled=1.-smoothstep(.35,.85,min(lines.x,lines.y));
 vec3 surface=mix(paper,rule,ruled*.65);
 float opening=smoothstep(.58,.63,f);
 gl_FragColor=vec4(mix(c.rgb,surface,opening),smoothstep(.025,.13,f));
}`;

export function mountSurface(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer: fine)');
 const canvas=document.createElement('canvas');canvas.className='fluid-canvas';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false});
 if(!gl){canvas.remove();return;}
 let program,texture;
 try{
  const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Shader unavailable');return shader;};
  program=gl.createProgram();const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program unavailable');gl.useProgram(program);
 }catch{canvas.remove();return;}
 gl.disable(gl.BLEND);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const uniforms=Object.fromEntries(['size','drops','angles','crop','offset','strength','paper','rule'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const rgb=value=>{const raw=value.trim().replace('#','');return [0,2,4].map(i=>parseInt(raw.slice(i,i+2),16)/255);};
 const style=getComputedStyle(document.documentElement);gl.uniform3fv(uniforms.paper,rgb(style.getPropertyValue('--paper')));gl.uniform3fv(uniforms.rule,rgb(style.getPropertyValue('--rule')));
 let active=null,pointer=null,smoothed=null,points=[],raf=0,hover=false,power=0,last=0,lastMove=0,lost=false,client=null;
 const clear=()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);canvas.style.visibility='hidden';};
 const render=now=>{
  raf=0;if(lost||!active||document.hidden||reduced.matches||!fine.matches){power=0;clear();return;}
  const dt=Math.min((now-last)/1000||.016,.05);last=now;
  power+=(Number(hover)-power)*(1-Math.exp(-dt*(hover?10:10)));
  points=points.filter(p=>now-p.time<540);if(pointer)smoothed=followPointer(smoothed||pointer,pointer,dt);
  const r=active.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight||r.width<1){power=0;clear();return;}
  if(power<.004&&!hover){clear();return;}
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
  canvas.style.visibility='visible';
  const drops=new Float32Array(48),angles=new Float32Array(12);
  const display=pointer?[...points.slice(-11),{...pointer,...smoothed,time:now}]:points;
  display.forEach((p,i)=>{drops[i*4]=p.x*r.width;drops[i*4+1]=p.y*r.height;drops[i*4+2]=i===display.length-1?1.1:Math.exp(-(now-p.time)/130)*.5;drops[i*4+3]=p.stretch||1;angles[i]=p.angle||0;});
  gl.uniform2f(uniforms.size,r.width,r.height);gl.uniform4fv(uniforms.drops,drops);gl.uniform1fv(uniforms.angles,angles);const crop=coverMapping(r.width,r.height,active.naturalWidth,active.naturalHeight),position=getComputedStyle(active).objectPosition.split(' ').map(n=>parseFloat(n)/100);gl.uniform2fv(uniforms.crop,crop);gl.uniform2fv(uniforms.offset,coverOffset(crop,position)); gl.uniform1f(uniforms.strength,power);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,6);
  if(!hover||now-lastMove<700||power<.999)raf=requestAnimationFrame(render);
 };
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(render);}};
 const move=e=>{
  if(reduced.matches||!fine.matches||lost||e.pointerType==='touch')return;
  client={x:e.clientX,y:e.clientY};const img=e.target.closest?.('img[data-fluid]');
  if(!img||!img.complete||!img.naturalWidth){hover=false;wake();return;}
  if(active!==img){
   active=img;active.parentElement.append(canvas);pointer=null;smoothed=null;points=[];power=0;
   if(texture)gl.deleteTexture(texture);texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);}catch{active=null;clear();return;}
  }
  hover=true;lastMove=performance.now();const r=img.getBoundingClientRect(),now=performance.now(),raw={x:e.clientX-r.left,y:e.clientY-r.top,time:now};
  const sampled=sampleDisturbance(pointer?{x:pointer.x*r.width,y:pointer.y*r.height,time:pointer.time}:raw,raw);
  pointer={...sampled,x:raw.x/r.width,y:raw.y/r.height};const previous=points.at(-1);
  if(!previous||Math.hypot((pointer.x-previous.x)*r.width,(pointer.y-previous.y)*r.height)>8)points=[...points,{...pointer,time:now}].slice(-11);
  wake();
 };
 const leave=()=>{hover=false;wake();};
 const scroll=()=>{
  if(!active||!client||!hover)return;const r=active.getBoundingClientRect();
  if(client.x<r.left||client.x>r.right||client.y<r.top||client.y>r.bottom){leave();return;}
  pointer={...pointer,x:(client.x-r.left)/r.width,y:(client.y-r.top)/r.height,time:performance.now()};lastMove=performance.now();wake();
 };
 const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;power=0;clear();}};
 const loss=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);clear();};
 document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave);window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',leave,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',leave);canvas.addEventListener('webglcontextlost',loss);
 return()=>{cancelAnimationFrame(raf);document.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',leave);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',leave);if(texture)gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);canvas.remove();};
}
