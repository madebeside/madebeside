import * as THREE from 'three';
import {GLTFLoader} from '/reference-lib/examples/jsm/loaders/GLTFLoader.js';
import {ids,pose,sampleFrame,surfacePoint,clamp} from './model.mjs';
const root=document.querySelector('#reconstruction'),canvas=root.querySelector('canvas'),links=root.querySelector('.card-links');
const labels={1:'CSS BLR',2:'CNVS BLR',3:'TT GRD',4:'SQRLCS',5:'PXD VID',6:'GRL FLX',7:'3D FLLS',8:'MTN CPTR',9:'HP VLCT'};
const referenceMode=new URLSearchParams(location.search).has('reference');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let frame=96,renderer,scene,camera,cube,meshCards=[],disposed=false,raf=0,playOrigin=0;
const samples=await fetch('./samples.json').then(r=>r.json()),background=await fetch('./background.json').then(r=>r.json());let backgroundMaterial;
const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment=`precision highp float;varying vec2 vUv;uniform sampler2D artwork;uniform vec2 size;uniform float reveal;uniform float clock;uniform float identity;uniform float ndc;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float hash2(vec2 p){return fract(sin(dot(p,vec2(37.1245,91.827)))*75432.1894);}float hash3(vec2 p){return fract(sin(dot(p,vec2(59.3491,14.652)))*12894.5678);}
void main(){vec2 pos=abs((vUv-.5)*size)-(size*.5-20.);vec2 q=max(pos,0.);float distance=min(max(pos.x,pos.y),0.)+pow(pow(q.x,2.7)+pow(q.y,2.7),1./2.7)-20.;if(distance>0.)discard;
vec2 crop=vec2((vUv.x-.5)/1.2+.5+ndc*.1208333,(vUv.y-.5)*size.y/(size.x*1.5)/1.2+.5);vec3 image=texture2D(artwork,crop).rgb;
vec2 cell=floor(vUv*vec2(5.333,8.));float hidden=1.;hidden=mix(hidden,step(hash(cell),.75),smoothstep(.17,.23,reveal));hidden=mix(hidden,step(hash2(cell),.5),smoothstep(.37,.43,reveal));hidden=mix(hidden,step(hash3(cell),.25),smoothstep(.57,.63,reveal));hidden=mix(hidden,0.,smoothstep(.77,.83,reveal));
vec3 dark=vec3(.009,.009,.011)+vec3(.0,.018,.027)*(vUv.y)*(.4+.6*sin(identity*1.7));gl_FragColor=vec4(mix(image,dark,hidden),1.);
#include <colorspace_fragment>
}`;
for(const id of ids){const a=document.createElement('a');a.href='https://exp.fiddle.digital/exp/'+id;a.setAttribute('aria-label',labels[id]);a.style.backgroundImage=`url('/reference-assets/exp-${id}.webp')`;const label=document.createElement('span');label.textContent=labels[id];a.append(label);links.append(a);}
const anchors=[...links.children];
function staticMode(){root.classList.add('static-reference');root.dataset.ready='true';root.dataset.frame='96';root.querySelector('.cookie-specimen').hidden=true;root.querySelector('.early-title').hidden=true;anchors.forEach((a,i)=>{a.style.backgroundImage=`url('/reference-assets/exp-${ids[i]}.webp')`;a.style.visibility='visible';a.inert=false;});}
async function initialize(){
 await document.fonts.load('14px ReferenceMono');await document.fonts.ready;
 if(reduced.matches||innerWidth<700){staticMode();return;}
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});}catch{staticMode();return;}
 renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);
 scene=new THREE.Scene();backgroundMaterial=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:`varying vec2 vUv;uniform vec3 coeff[10];void main(){vec2 p=vUv;vec3 c=coeff[0];for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec2 d=(p-vec2(float(i)*.5,float(j)*.5))/vec2(.42,.34);c+=coeff[1+j*3+i]*exp(-dot(d,d));}gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,uniforms:{coeff:{value:Array.from({length:10},()=>new THREE.Vector3())}},depthWrite:false,side:THREE.DoubleSide});const bg=new THREE.Mesh(new THREE.PlaneGeometry(1920,993),backgroundMaterial);bg.position.set(960,496.5,-100);scene.add(bg);camera=new THREE.OrthographicCamera(0,1920,0,993,.1,5000);camera.position.z=1200;
 const textures=await Promise.all(ids.map(id=>new THREE.TextureLoader().loadAsync('/reference-assets/exp-'+id+'.webp')));
 for(let i=0;i<ids.length;i++){const texture=textures[i];texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;
 const geometry=new THREE.PlaneGeometry(1,1,32,8),material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{artwork:{value:texture},size:{value:new THREE.Vector2(295,440)},reveal:{value:1},clock:{value:0},identity:{value:ids[i]},ndc:{value:0}},side:THREE.DoubleSide});const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;scene.add(mesh);meshCards.push(mesh);}
 const model=await new GLTFLoader().loadAsync('/reference-assets/kobo.gltf');cube=model.scene;cube.traverse(o=>{if(!o.isMesh)return;if(!['glass','Cylinder'].includes(o.name)){o.visible=false;return;}o.material=o.name==='glass'?new THREE.MeshPhysicalMaterial({color:0xfbf6f9,transparent:true,opacity:1,transmission:1,ior:1.5,thickness:.85,clearcoat:.1,clearcoatRoughness:.03,specularIntensity:.1,roughness:0,metalness:0,side:THREE.DoubleSide,depthWrite:false}):new THREE.MeshStandardMaterial({color:0x242024,roughness:.35,metalness:.2});});
 const bounds=new THREE.Box3().setFromObject(cube),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());cube.position.sub(center);const holder=new THREE.Group();holder.add(cube);holder.scale.setScalar(100/Math.max(size.x,size.y,size.z));holder.position.set(960,763,20);scene.add(holder);cube=holder;
 scene.add(new THREE.AmbientLight(0xe6d8e7,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(600,100,900);scene.add(light);
 await renderer.compileAsync(scene,camera);await draw(96);root.dataset.ready='true';
}
const ready=initialize();
async function draw(value,commit=true){frame=clamp(Number(value),0,96);document.querySelector('#frame').value=String(Math.round(frame));if(reduced.matches||innerWidth<700){staticMode();return {frame,poses:[]};}if(!renderer)return {frame,poses:[]};root.querySelector('.early-title').hidden=false;const track=sampleFrame(samples,frame),poses=ids.map((_,i)=>pose(i,frame,track));
 root.style.setProperty('--cyan',`${67+12*Math.sin(frame/90)}%`);root.querySelector('.early-title').style.opacity=String(1-clamp((frame-8)/6));root.querySelector('.cookie-specimen').hidden=frame<42;root.querySelector('.reference-rule').style.opacity=String(clamp((frame-23)/12));
 poses.forEach((p,i)=>{const a=anchors[i];a.style.left=(p.x-p.width/2)/1920*100+'%';a.style.top=p.top/993*100+'%';a.style.width=p.width/1920*100+'%';a.style.height=p.height/993*100+'%';a.style.backgroundImage='none';a.style.visibility=p.opacity?'visible':'hidden';a.inert=!p.opacity;a.querySelector('span').style.opacity=p.label;a.querySelector('span').style.transform=`rotate(${(p.x-960)/960*-3}deg)`;
 const mesh=meshCards[i];if(!mesh)return;mesh.visible=Boolean(p.opacity);const positions=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;for(let j=0;j<positions.count;j++){const u=uv.getX(j),v=1-uv.getY(j),point=surfacePoint(p,u,v);positions.setXYZ(j,...point);}positions.needsUpdate=true;mesh.material.uniforms.size.value.set(p.width,p.height);mesh.material.uniforms.reveal.value=p.reveal;mesh.material.uniforms.clock.value=frame/30;mesh.material.uniforms.ndc.value=(p.x-960)/960;});
 if(cube){const t=frame/96;if(t<.5){cube.rotation.set(.5-.2*t,.3-1.4*t,.3+1.1*t);}else{cube.rotation.set(.4-.5*(t-.5),-.4+1.2*(t-.5),.85-2.5*(t-.5));}}
 if(backgroundMaterial){const a=background[Math.floor(frame)],b=background[Math.min(96,Math.floor(frame)+1)],t=frame-Math.floor(frame);backgroundMaterial.uniforms.coeff.value.forEach((v,i)=>v.set(...a[i].map((x,j)=>x+(b[i][j]-x)*t)));}
 if(renderer){renderer.setSize(innerWidth,innerHeight,false);renderer.render(scene,camera);renderer.getContext().finish();}
 if(commit)await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));root.dataset.frame=String(frame);return {frame,poses};
}
function stop(){cancelAnimationFrame(raf);raf=0;document.querySelector('#play').textContent='Play sequence';}
async function seek(n){stop();await ready;return draw(n);}
async function play(){await ready;if(!renderer)return;stop();playOrigin=performance.now();const tick=now=>{const n=Math.min(96,(now-playOrigin)/1000*30);draw(n,false);if(n<96&&!disposed)raf=requestAnimationFrame(tick);else stop();};raf=requestAnimationFrame(tick);document.querySelector('#play').textContent='Playing';}
document.querySelector('#render').addEventListener('click',()=>seek(document.querySelector('#frame').value));document.querySelector('#play').addEventListener('click',play);document.querySelector('#hide').addEventListener('click',()=>document.querySelector('.preview-controls').hidden=true);
if(referenceMode){document.querySelector('.preview-controls').hidden=true;window.__reference={ready,renderFrame:async n=>{if(!Number.isInteger(n)||n<0||n>96)throw new RangeError('Frame must be an integer from 0 through 96');return seek(n);}};}
document.addEventListener('keydown',e=>{if(e.target.matches('input'))return;const map={Home:0,End:96,ArrowRight:Math.min(96,Math.floor(frame)+1),ArrowLeft:Math.max(0,Math.floor(frame)-1)};if(e.key in map){e.preventDefault();seek(map[e.key]);}if(e.key.toLowerCase()==='c')document.querySelector('.preview-controls').hidden=!document.querySelector('.preview-controls').hidden;});
window.addEventListener('pagehide',()=>{disposed=true;stop();meshCards.forEach(m=>{m.geometry.dispose();m.material.uniforms.artwork.value.dispose();m.material.dispose();});renderer?.dispose();delete window.__reference;},{once:true});
const adapt=()=>{if(reduced.matches||innerWidth<700){stop();staticMode();return;}root.classList.remove('static-reference');if(renderer)ready.then(()=>draw(frame));else initialize();};window.addEventListener('resize',adapt);reduced.addEventListener('change',adapt);
if(!referenceMode&&!reduced.matches)ready.then(play);
