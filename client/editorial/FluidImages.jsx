import {useEffect} from 'react';
import {advanceTrail} from './fluid-state.mjs';
const vertex=`attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const fragment=`precision mediump float;
varying vec2 uv; uniform sampler2D photo; uniform vec2 size; uniform vec2 imageSize; uniform vec3 drops[12]; uniform float strength;
float field(vec2 p){float f=0.;for(int i=0;i<12;i++){vec2 d=p-drops[i].xy;f+=exp(-dot(d,d)/5500.)*drops[i].z;}return f;}
void main(){vec2 p=vec2(uv.x,1.-uv.y)*size;float f=field(p);vec2 slope=vec2(field(p+vec2(2.,0.))-field(p-vec2(2.,0.)),field(p+vec2(0.,2.))-field(p-vec2(0.,2.)));
vec2 cover=vec2(1.);float a=size.x/size.y,b=imageSize.x/imageSize.y;if(a>b)cover.y=b/a;else cover.x=a/b;
vec2 displaced=uv+vec2(slope.x,-slope.y)*.15*strength;
vec4 c=texture2D(photo,(displaced-.5)*cover+.5);
vec2 line=abs(mod(p,20.)-10.);float grid=1.-smoothstep(.4,.9,min(line.x,line.y));vec3 paper=mix(vec3(.961,.961,.937),vec3(.81,.83,.80),grid*.65);
float ripple=sin(p.x*.026+p.y*.017)*sin(p.y*.023-p.x*.009)*.055;float hole=smoothstep(.52+ripple,.65+ripple,f)*strength;gl_FragColor=vec4(mix(c.rgb,paper,hole),1.);}`;
export default function FluidImages(){useEffect(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer: fine)');
 const canvas=document.createElement('canvas');canvas.className='fluid-canvas';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false});if(!gl){canvas.remove();return;}
 let program,texture;try{
 const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Shader unavailable');return shader;};
 program=gl.createProgram();const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error();gl.useProgram(program);
 }catch{canvas.remove();return;}
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const uniforms=Object.fromEntries(['size','imageSize','drops','strength','photo'].map(k=>[k,gl.getUniformLocation(program,k)]));
 let active=null,pointer=null,smoothed=null,points=[],raf=0,hover=false,power=0,last=0,lastMove=0,lost=false;
 const clear=()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);canvas.style.visibility='hidden';};
 const render=now=>{raf=0;if(lost||!active||document.hidden||reduced.matches||!fine.matches){power=0;clear();return;}
 const dt=Math.min((now-last)/1000||.016,.05);last=now;power+=(Number(hover)-power)*(1-Math.exp(-dt*(hover?11:7)));points=advanceTrail(points,null,now);if(pointer){if(!smoothed)smoothed={...pointer};const follow=1-Math.exp(-dt*11);smoothed.x+=(pointer.x-smoothed.x)*follow;smoothed.y+=(pointer.y-smoothed.y)*follow;}
 const r=active.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){hover=false;power=0;clear();return;}
 if(power<.003&&!hover){clear();return;}
 const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
 Object.assign(canvas.style,{left:(r.left-active.parentElement.getBoundingClientRect().left)+'px',top:(r.top-active.parentElement.getBoundingClientRect().top)+'px',width:r.width+'px',height:r.height+'px',visibility:'visible'});
 const drops=new Float32Array(36);const displayPoints=hover&&pointer?[...points.slice(-11),{...smoothed,time:now}]:points;displayPoints.forEach((p,i)=>{drops[i*3]=p.x*r.width;drops[i*3+1]=p.y*r.height;drops[i*3+2]=hover&&i===displayPoints.length-1?1.2:Math.exp(-(now-p.time)/210)*.5;});
 gl.uniform2f(uniforms.size,r.width,r.height);gl.uniform2f(uniforms.imageSize,active.naturalWidth,active.naturalHeight);gl.uniform3fv(uniforms.drops,drops);gl.uniform1f(uniforms.strength,power);gl.drawArrays(gl.TRIANGLES,0,6);if(!hover||now-lastMove<1100||power<.999)raf=requestAnimationFrame(render);
 };
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(render);}};
 const move=e=>{if(reduced.matches||!fine.matches||lost)return;const img=e.target.closest?.('img[data-fluid]');if(!img||!img.complete||!img.naturalWidth){hover=false;wake();return;}
 if(active!==img){active=img;active.parentElement.append(canvas);pointer=null;smoothed=null;points=[];power=0;if(texture)gl.deleteTexture(texture);texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);}catch{active=null;clear();return;}}
 hover=true;lastMove=performance.now();const r=img.getBoundingClientRect(),now=performance.now(),point={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};
 // Store normalized coordinates, but compare travel in CSS pixels.
 pointer=point;const previous=points.at(-1);if(!previous||Math.hypot((point.x-previous.x)*r.width,(point.y-previous.y)*r.height)>7)points=[...points,{...point,time:now}].slice(-12);
 else if(previous)previous.time=now;
 wake();};
 const leave=()=>{hover=false;wake();},scroll=()=>{hover=false;wake();},visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;power=0;clear();}},loss=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);clear();};
 document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave);window.addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',leave);canvas.addEventListener('webglcontextlost',loss);
 return()=>{cancelAnimationFrame(raf);document.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',leave);if(texture)gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);canvas.remove();};
 },[]);return null;}
