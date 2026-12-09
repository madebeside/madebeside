"use client"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { fragmentSource, vertexSource, getWebsiteShaderPreset, websiteShaderPresets, type WebsiteShaderPreset } from "./website-shader-presets"

export { getWebsiteShaderPreset, getShaderPreviewStyle, websiteShaderPresets } from "./website-shader-presets"
export interface WebsiteShaderCanvasProps {
  preset?: string | WebsiteShaderPreset
  className?: string
  tone?: "light" | "dark"
  animate?: boolean
  intensity?: number
  maxPixelRatio?: number
  maxCanvasPixels?: number
  children?: ReactNode
}

function buildProgram(gl: WebGLRenderingContext, fragment: string) {
  const program = gl.createProgram()
  if (!program) return null
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource],[gl.FRAGMENT_SHADER, fragmentSource(fragment)]] as const) {
    const shader = gl.createShader(kind)
    if (!shader) { gl.deleteProgram(program); return null }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader); gl.deleteProgram(program); return null
    }
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  gl.deleteProgram(program)
  return null
}

export function WebsiteShaderCanvas({preset, className, tone="dark", animate=true, intensity=1, maxPixelRatio=1.35, maxCanvasPixels=620000, children}: WebsiteShaderCanvasProps) {
  const active = typeof preset === "object" ? preset : getWebsiteShaderPreset(preset) ?? websiteShaderPresets[0]
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [epoch, setEpoch] = useState(0)
  const pointer = useRef([.5,.5])
  const trails = useRef<{x:number;y:number;t:number}[]>([])
  const elapsed = useRef(18)
  const run = useRef<() => void>(() => {})
  const reduced = useReducedMotion()
  const playing = useRef(false)
  useEffect(() => {
    playing.current = animate && !reduced
    run.current()
  }, [animate, reduced])

  useEffect(() => {
    const el = canvas.current!
    setReady(false)
    let frame = 0, previous = 0, visible = true, lost = false
    const onLost = (event: Event) => {event.preventDefault(); lost = true; cancelAnimationFrame(frame); setReady(false)}
    const restore = () => setEpoch(e => e+1)
    el.addEventListener("webglcontextlost", onLost)
    el.addEventListener("webglcontextrestored", restore)
    const gl = el.getContext("webgl", {alpha:false, antialias:false, depth:false, stencil:false, powerPreference:"low-power"})
    const program = gl && buildProgram(gl,active.fragment)
    const buffer = program && gl?.createBuffer()
    function clean() {
      cancelAnimationFrame(frame)
      el.removeEventListener("webglcontextlost",onLost)
      el.removeEventListener("webglcontextrestored",restore)
      if (gl && !gl.isContextLost()) {if (program) gl.deleteProgram(program); if (buffer) gl.deleteBuffer(buffer)}
      run.current = () => {}
    }
    if (!gl || !program || !buffer) return clean
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const position=gl.getAttribLocation(program,"a_position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0)
    const uniform=(name:string)=>gl.getUniformLocation(program,name)
    const loc={resolution:uniform("u_resolution"),time:uniform("u_time"),pointer:uniform("u_pointer"),trails:uniform("u_trails[0]"),intensity:uniform("u_intensity"),light:uniform("u_isLight")}
    const trailData=new Float32Array(32)
    const draw=(now:number)=>{
      gl.uniform2f(loc.resolution,el.width,el.height)
      gl.uniform1f(loc.time,elapsed.current)
      gl.uniform2f(loc.pointer,pointer.current[0],pointer.current[1])
      gl.uniform1f(loc.intensity,intensity)
      gl.uniform1f(loc.light,tone==="light"?1:0)
      if (loc.trails) {
        trailData.fill(0)
        trails.current=trails.current.filter(point=>now-point.t<1100)
        trails.current.forEach((point,i)=>trailData.set([point.x,point.y,1-(now-point.t)/1100,i/7],i*4))
        gl.uniform4fv(loc.trails,trailData)
      }
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
    const tick=(now:number)=>{
      frame=0
      if(lost || !visible || document.hidden) return
      if(!previous || now-previous>=32) {
        if(previous && playing.current) elapsed.current+=Math.min(now-previous,100)/1000
        previous=now
        draw(now)
      }
      if(playing.current) frame=requestAnimationFrame(tick)
    }
    const sync=()=>{
      cancelAnimationFrame(frame); previous=0
      if(!lost && visible && !document.hidden) frame=requestAnimationFrame(tick)
    }
    run.current=sync
    const resize=()=>{
      const {width,height}=el.getBoundingClientRect()
      const ratio=Math.min(devicePixelRatio || 1,maxPixelRatio,Math.sqrt(maxCanvasPixels/Math.max(width*height,1)))
      el.width=Math.max(1,Math.floor(width*ratio)); el.height=Math.max(1,Math.floor(height*ratio))
      gl.viewport(0,0,el.width,el.height); sync()
    }
    const ro=new ResizeObserver(resize); ro.observe(el)
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});io.observe(el)
    document.addEventListener("visibilitychange",sync)
    resize(); setReady(true)
    return ()=>{ro.disconnect();io.disconnect();document.removeEventListener("visibilitychange",sync);clean()}
  },[active.fragment,epoch,intensity,tone,maxPixelRatio,maxCanvasPixels])

  return <div className={cn("shader-surface",className)} data-shader={active.id} data-renderer={ready?"webgl":"css"} style={{background:active.preview[tone]}}
    onPointerMove={active.interactive && !reduced ? e=>{
      const rect=e.currentTarget.getBoundingClientRect(), x=(e.clientX-rect.left)/rect.width, y=1-(e.clientY-rect.top)/rect.height, t=performance.now()
      pointer.current=[x,y]
      const last=trails.current[0]
      if(!last || Math.hypot(last.x-x,last.y-y)>.018 || t-last.t>45) trails.current=[{x,y,t},...trails.current].slice(0,8)
    }:undefined} onPointerLeave={()=>{pointer.current=[.5,.5]}}>
    <canvas ref={canvas} aria-hidden="true" style={{opacity:ready?1:0}} />{children}
  </div>
}
export default WebsiteShaderCanvas
