import {useEffect} from 'react';

// The ordinary image remains the source of truth. The GPU surface exists only
// during pointer interaction and returns control to that exact image on release.
export function useFluid(ref,src){useEffect(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches)return;
 const canvas=ref.current,host=canvas?.parentElement;if(!host)return;
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});if(!gl)return;
 let alive=true,ready=false,raf=0,inside=false,lastTime=0,level=0,px=0,py=0,tx=0,ty=0,vx=0,vy=0,lastMove=0,history=[],natural=[1,1];
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('shader');return s};
 let program;
 try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p,0.,1.);}'));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 precision highp float;varying vec2 uv;uniform sampler2D image;uniform vec2 size;uniform vec2 cover;uniform vec4 drops[12];uniform float weights[12];uniform vec2 direction;
 void main(){vec2 point=uv*size;float field=0.;vec2 bend=vec2(0.);for(int i=0;i<12;i++){vec2 delta=point-drops[i].xy;float a=atan(delta.y,delta.x);float irregular=1.+.10*sin(3.*a)+.065*cos(5.*a+.6);vec2 axis=normalize(direction+vec2(.001));vec2 across=vec2(-axis.y,axis.x);vec2 q=vec2(dot(delta,axis),dot(delta,across));float d=length(q/max(drops[i].zw,vec2(.1)))/irregular;float h=(1.-smoothstep(.76,1.04,d))*weights[i];field=max(field,h);float rim=exp(-pow((d-1.08)*5.,2.))*weights[i];bend+=normalize(delta+vec2(.001))*rim*7.;}float hole=smoothstep(.15,.83,field);vec2 base=(uv-.5)*cover+.5;vec2 warped=clamp(base+bend/size*cover,vec2(.001),vec2(.999));vec4 color=texture2D(image,warped);gl_FragColor=vec4(color.rgb,1.-hole);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program');gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const image=new Image();image.onload=()=>{if(!alive)return;natural=[image.naturalWidth,image.naturalHeight];gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);ready=true};image.src=src;
 }catch{return}
 const uniforms={size:gl.getUniformLocation(program,'size'),cover:gl.getUniformLocation(program,'cover'),drops:gl.getUniformLocation(program,'drops[0]'),weights:gl.getUniformLocation(program,'weights[0]'),direction:gl.getUniformLocation(program,'direction')};
 function render(now){raf=0;if(!alive||!ready)return;const dt=Math.min(40,now-(lastTime||now-16));lastTime=now;const rect=host.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(devicePixelRatio,1.5);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height)}
 level+=(Number(inside)-level)*(1-Math.exp(-dt/(inside?95:155)));px+=(tx-px)*(1-Math.exp(-dt/125));py+=(ty-py)*(1-Math.exp(-dt/125));
 if(now-lastMove>80){vx*=Math.exp(-dt/110);vy*=Math.exp(-dt/110)}
 const speed=Math.min(Math.hypot(vx,vy),2.4),radius=Math.min(w,h)*.13,raw=new Float32Array(48),weights=new Float32Array(12);raw.set([px,py,radius*(1+speed*.6)*level,radius*level],0);weights[0]=level;
 history=history.filter(p=>now-p.time<410).slice(-11);history.forEach((p,i)=>{const life=1-(now-p.time)/410;raw.set([p.x,p.y,radius*.8*life*level,radius*.65*life*level],(i+1)*4);weights[i+1]=life*.7*level});
 gl.uniform2f(uniforms.size,w,h);const ratio=natural[0]/natural[1],box=w/h;gl.uniform2f(uniforms.cover,box>ratio?1:box/ratio,box>ratio?ratio/box:1);gl.uniform4fv(uniforms.drops,raw);gl.uniform1fv(uniforms.weights,weights);gl.uniform2f(uniforms.direction,vx,-vy);gl.drawArrays(gl.TRIANGLES,0,6);host.classList.add('is-fluid-active');
 if(inside||level>.003)raf=requestAnimationFrame(render);else{host.classList.remove('is-fluid-active');lastTime=0;history=[];level=0}
 }
 function run(){if(!raf&&ready)raf=requestAnimationFrame(render)}
 function move(e){const rect=host.getBoundingClientRect(),x=e.clientX-rect.left,y=rect.height-(e.clientY-rect.top),now=performance.now();if(lastMove){const dt=Math.max(8,now-lastMove);vx=(x-tx)/dt;vy=-(y-ty)/dt;history.push({x:px,y:py,time:now})}tx=x;ty=y;lastMove=now;run()}
 function enter(e){inside=true;lastMove=0;move(e);px=tx;py=ty;run()}
 function leave(){inside=false;lastMove=0;run()}
 function lost(e){e.preventDefault();alive=false;cancelAnimationFrame(raf);host.classList.remove('is-fluid-active')}
 host.addEventListener('pointerenter',enter);host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',lost);
 return()=>{alive=false;cancelAnimationFrame(raf);host.classList.remove('is-fluid-active');host.removeEventListener('pointerenter',enter);host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',lost);gl.getExtension('WEBGL_lose_context')?.loseContext()};
 },[ref,src])}
