export type WebsiteShaderId = "aurora-veil" | "kinetic-dots"
export interface WebsiteShaderPreset {
  id: WebsiteShaderId
  title: string
  summary: string
  intent: string
  accent: string
  interactive?: boolean
  preview: { dark: string; light: string }
  fragment: string
}

export const vertexSource = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0., 1.); }
`
const header = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec4 u_trails[8];
uniform float u_intensity;
uniform float u_isLight;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),
             mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p) {
  float value=0., amplitude=.5;
  for(int i=0;i<4;i++) {
    value+=amplitude*noise(p);
    p=mat2(cos(.72),-sin(.72),sin(.72),cos(.72))*p*2.03+4.17;
    amplitude*=.5;
  }
  return value;
}
// The inverse ramp is written with ascending smoothstep edges for WebGL portability.
float falloff(float outer, float inner, float value) { return 1.-smoothstep(inner,outer,value); }
`
export function fragmentSource(body: string) {
  return header + body + `
void main() {
  vec2 uv=gl_FragCoord.xy/u_resolution;
  vec2 p=(gl_FragCoord.xy*2.-u_resolution)/min(u_resolution.x,u_resolution.y);
  vec2 pointer=u_pointer*2.-1.;
  pointer.x*=u_resolution.x/u_resolution.y;
  vec3 color=shaderColor(uv,p,u_time,pointer,u_intensity,u_isLight);
  gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.92)),1.);
}`
}

export const websiteShaderPresets: WebsiteShaderPreset[] = [
  {id:"aurora-veil",title:"Aurora veil",summary:"Soft atmospheric color fields.",intent:"An editorial backdrop.",accent:"#7bd8c4",interactive:false,
   preview:{dark:"radial-gradient(ellipse at 30% 24%,#285849,transparent 52%),radial-gradient(ellipse at 80% 72%,#73351b,transparent 46%),#08110f",
            light:"radial-gradient(ellipse at 34% 22%,#a7d9c8,transparent 48%),radial-gradient(ellipse at 76% 72%,#eac4a7,transparent 46%),#f5faf6"},
   fragment:`
vec3 shaderColor(vec2 uv, vec2 p, float t, vec2 pointer, float intensity, float isLight) {
  vec2 q=p;
  q.x+=sin(q.y*2.+t*.18)*.22;
  q.y+=cos(q.x*1.7-t*.14)*.16;
  float veilA=falloff(.72,.04,abs(q.y+sin(q.x*1.8+t*.24)*.32));
  float veilB=falloff(.62,.02,abs(q.y*.85-cos(q.x*2.4-t*.2)*.24));
  vec3 base=mix(vec3(.03,.04,.038),vec3(.86,.83,.76),isLight);
  vec3 color=base+vec3(.28,.82,.72)*veilA*.46+vec3(.95,.34,.1)*veilB*.28;
  color+=(fbm(q*2.5+t*.04)-.5)*.036;
  return color*(.84+intensity*.22);
}`},
  {id:"kinetic-dots",title:"Kinetic dots",summary:"A pointer-reactive cell field.",intent:"Interactive navigation and surfaces.",accent:"#99e7b1",interactive:true,
   preview:{dark:"linear-gradient(90deg,#c8f4d318 1px,transparent 1px),radial-gradient(ellipse at 58% 44%,#185335,transparent 40%),#06170e",
            light:"radial-gradient(ellipse at 58% 44%,#afe7bf,transparent 40%),#f7fff9"},
   fragment:`
vec3 shaderColor(vec2 uv, vec2 p, float t, vec2 pointer, float intensity, float isLight) {
  vec2 size=vec2(18,12), grid=uv*size, cell=floor(grid), local=fract(grid), centered=local-.5;
  vec2 center=(cell+.5)/size;
  float seed=hash21(cell);
  float edge=min(min(local.x,1.-local.x),min(local.y,1.-local.y));
  float line=1.-smoothstep(.005,.032,edge);
  float box=falloff(.5,.38,max(abs(centered.x),abs(centered.y)));
  float idle=pow(sin(seed*6.2831+t*.22)*.5+.5,13.)*.014;
  float fill=falloff(.085,0.,length((center-u_pointer)*vec2(1,.72)))*.42;
  float trailAmount=0.;
  vec3 fillColor=vec3(0), mint=vec3(.65,.97,.76), leaf=vec3(.12,.68,.36), white=vec3(.96,1.,.97);
  for(int i=0;i<8;i++){
    vec4 trail=u_trails[i];
    float f=falloff(.16,0.,length((center-trail.xy)*vec2(1,.72)))*trail.z;
    f*=.78+hash21(cell+float(i)*2.17)*.06;
    fill=max(fill,f); trailAmount=max(trailAmount,f);
    fillColor+=mix(mix(mint,leaf,trail.w),white,seed*.35)*f;
  }
  vec3 idleColor=mix(mint,leaf,seed);
  vec3 active=mix(idleColor,fillColor/max(trailAmount,.001),step(.001,trailAmount));
  vec3 base=mix(vec3(.017,.075,.042),vec3(.95,.99,.96),isLight);
  vec3 color=base+mix(mint,vec3(.12,.4,.24),isLight)*line*.034+idleColor*idle*box;
  color=mix(color,active,clamp(fill*box*(.82+intensity*.12),0.,1.));
  return color+active*fill*falloff(.64,0.,length(centered))*.14+(fbm(uv*3.2)-.5)*.01;
}`}
]
export function getWebsiteShaderPreset(id?: string) {
  return websiteShaderPresets.find(p => p.id === id?.replace(/^shader-/, ""))
}
export function getShaderPreviewStyle(id: string, light: boolean) {
  return {background:(getWebsiteShaderPreset(id) ?? websiteShaderPresets[0]).preview[light ? "light" : "dark"]}
}
