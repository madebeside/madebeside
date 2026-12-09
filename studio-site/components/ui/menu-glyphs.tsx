"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "motion/react"

const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
const maxWaves = 12
const maxTrail = 12

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }`

const fragment = `
precision highp float;
uniform sampler2D atlas;
uniform vec2 size, cell;
uniform float dpr, time, activity;
uniform vec4 waves[24], trail[12];

float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);
}
float outline(float kind, float angle, float phase) {
  if(kind < 1.5) {
    float s=sin(angle);
    return (2.-2.*s+s*sqrt(abs(cos(angle)))/(s+1.4))*.42;
  }
  return 1.+.14*sin(3.*angle+phase)+.08*sin(5.*angle-phase*1.3);
}
void main() {
  vec2 pixel=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  vec2 index=floor(pixel/cell), point=(index+.5)*cell/dpr;
  float ring=0., hover=0.;
  for(int i=0;i<12;i++) {
    vec4 a=waves[i*2], b=waves[i*2+1];
    if(a.w>0.) {
      vec2 v=point-a.xy;
      float angle=atan(-v.y,v.x);
      float shape=mix(1.,outline(b.x,angle,b.z),b.y);
      shape*=1.+.07*sin(3.*angle+b.z+b.w)+.05*sin(5.*angle-b.z*1.7-b.w*1.3)+.03*sin(9.*angle+b.w*2.1);
      float d=length(v)-a.z*shape;
      float k=d/(d>0.?10.:30.);
      ring=max(ring,exp(-k*k)*a.w);
    }
    vec4 t=trail[i];
    if(t.w>0.) { vec2 v=point-t.xy; hover+=t.w*exp(-dot(v,v)/(2.*t.z*t.z)); }
  }
  vec2 q=mat2(.82,.57,-.57,.82)*(point-vec2(-30.,12.)*time);
  float blob=.62*noise(q/vec2(140.,80.)+vec2(time*.04,0))+.38*noise(q/vec2(62.,36.)+vec2(3.7,time*.06));
  float cloud=blob*(.82+.24*noise(q/vec2(30.,14.)+vec2(time*.2,7.3)));
  float mask=pow(smoothstep(.42-.2*activity,.82,cloud),1.9);
  float seed=hash(index);
  float epoch=floor(time*.08*(.4+seed)+seed*97.);
  float ch=floor(hash(index+epoch*.137)*62.);
  vec2 local=fract(pixel/cell);
  float ink=pow(texture2D(atlas,vec2((ch+local.x)/62.,local.y)).a,1.7);
  float haze=ink*clamp(.012+.26*mask*(1.+.3*activity)+.46*min(hover,1.)*(.6+.4*mask),0.,1.);
  float accent=ink*ring*.72;
  gl_FragColor=vec4(vec3(1.,.92,.81)*haze*(1.-accent)+vec3(1.,.72,.44)*accent,haze+accent-haze*accent);
}`

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha:true, premultipliedAlpha:true, antialias:false, depth:false })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (shader) {
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "position")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
  for (const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
  const uniform = (name: string) => gl.getUniformLocation(program,name)
  const size = uniform("size"), cell = uniform("cell"), ratio = uniform("dpr")
  const time = uniform("time"), activity = uniform("activity")
  const rings = uniform("waves[0]"), trail = uniform("trail[0]")
  const atlas = document.createElement("canvas")
  const ctx = atlas.getContext("2d")!
  return {
    resize(width: number, height: number) {
      const dpr = Math.min(window.devicePixelRatio || 1,2)
      canvas.width = Math.max(1, Math.round(width*dpr))
      canvas.height = Math.max(1, Math.round(height*dpr))
      const font = 10*dpr+"px Menlo, Consolas, monospace"
      ctx.font = font
      const w = Math.round(ctx.measureText("0").width), h = Math.round(12.5*dpr)
      atlas.width = w*alphabet.length
      atlas.height = h
      ctx.font = font
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "white"
      Array.from(alphabet).forEach((letter,i) => ctx.fillText(letter,(i+.5)*w,h/2))
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(size,canvas.width,canvas.height)
      gl.uniform2f(cell,w,h)
      gl.uniform1f(ratio,dpr)
    },
    draw(seconds: number, energy: number, waves: Float32Array, points: Float32Array) {
      gl.uniform1f(time, seconds)
      gl.uniform1f(activity,energy)
      gl.uniform4fv(rings,waves)
      gl.uniform4fv(trail,points)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }
}

type Point = { x:number; y:number; born:number }
type Wave = Point & { strength:number; kind:number; phase:number }

export function MenuGlyphs() {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current!
    const field = canvas.parentElement!
    const renderer = createRenderer(canvas)
    if (!renderer) return
    let points: Point[] = [], waves: Wave[] = []
    const waveData = new Float32Array(maxWaves*8), trailData = new Float32Array(maxTrail*4)
    let clock = 0, energy = 0, last = 0, raf = 0
    function draw() {
      waveData.fill(0)
      trailData.fill(0)
      waves = waves.filter(w => clock-w.born < 4)
      waves.forEach((w,i) => {
        const age = clock-w.born
        if (age<=0) return
        const fade = Math.min(1,age/.05)*Math.exp(-Math.max(0,age-.4)/1.3)*Math.min(1,(4-age)/.5)
        waveData.set([w.x,w.y,560*age/(1+.66*age),fade*w.strength,w.kind,.12+.5*Math.min(1,age/2.2),w.phase,age*3],i*8)
      })
      points = points.filter(p => clock-p.born < .7)
      points.forEach((p,i) => {
        const age = (clock-p.born)/.7
        trailData.set([p.x,p.y,40+25*age,.3*(1-age)**2],i*4)
      })
      renderer!.draw(clock,energy,waveData,trailData)
    }
    function tick(now: number) {
      const delta = last ? Math.min((now-last)/1000,.064) : 0
      clock += delta
      energy *= Math.exp(-delta/.9)
      last = now
      draw()
      raf = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(raf)
      last = 0
      if (!reduce && !document.hidden) raf = requestAnimationFrame(tick)
    }
    function point(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect()
      return { x:e.clientX-rect.left, y:e.clientY-rect.top, born:clock }
    }
    function move(e: PointerEvent) {
      const p = point(e), prev = points[points.length-1]
      if (prev) {
        const dist = Math.hypot(p.x-prev.x,p.y-prev.y)
        energy = Math.min(1,energy+dist/600)
        if (dist<18) return
      }
      points = [...points.slice(1-maxTrail),p]
    }
    function down(e: PointerEvent) {
      const p = point(e), kind = 1+Math.floor(Math.random()*2), phase = Math.random()*Math.PI*2
      waves = [...waves.slice(2-maxWaves),{...p,kind,phase,strength:1},{...p,kind,phase,born:clock+.3,strength:.55}]
    }
    const resize = new ResizeObserver(() => {
      renderer.resize(canvas.clientWidth,canvas.clientHeight)
      draw()
    })
    resize.observe(canvas)
    if (!reduce) {
      field.addEventListener("pointermove",move)
      field.addEventListener("pointerdown",down)
    }
    document.addEventListener("visibilitychange",sync)
    sync()
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      field.removeEventListener("pointermove",move)
      field.removeEventListener("pointerdown",down)
      document.removeEventListener("visibilitychange",sync)
      renderer.dispose()
    }
  },[reduce])
  return <canvas ref={ref} className="gate-glyphs" aria-hidden="true" />
}
