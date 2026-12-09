import * as React from "react"
import { ProjectWheel } from "./project-wheel"
import { TextDrawLink } from "./text-draw-link"

function backing(css: number, dpr: number): number {
  return Math.max(1, Math.round(css * Math.min(2, Math.max(1, dpr || 1))))
}

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"

const FRAG =
  "precision highp float;" +
  "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uHover;uniform float uIntro;uniform float uCell;" +
  "uniform vec3 uGround;uniform vec3 uFlow;uniform vec3 uHot;" +
  "float flow(vec2 p,float t){vec2 w=p*2.;for(int i=1;i<6;i++){float fi=float(i);" +
  "w+=vec2(.85/fi*sin(fi*w.y*1.2+t*.42+fi*2.3),.7/fi*cos(fi*w.x*1.05-t*.31+fi*1.1));}" +
  // thin bright streaks where the bands crest
  "float b=.5+.5*sin(w.x*2.6-w.y*1.7);return smoothstep(.15,1.,pow(b,2.2));}" +
  "void main(){" +
  "float a=.5236;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));" +
  "vec2 px=R*gl_FragCoord.xy;vec2 cell=floor(px/uCell);vec2 cc=(cell+.5)*uCell;" +
  "vec2 cs=(cc*R-.5*uRes)/uRes.y;" + // v*R is the transpose: back to screen space +
  "vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;" +
  "float I=flow(cs,uTime);" +
  "float md=length(cs-uMouse);I=clamp(I+uHover*.55*exp(-md*md*14.),0.,1.);" +
  "I*=uIntro;" +
  "float r=sqrt(I)*.54*uCell;float d=length(px-cc);" +
  "float dotm=1.-smoothstep(r-1.,r+.6,d);" +
  // a soft unscreened glow under the dots, so the flow reads at a distance
  "float g=flow(p,uTime)*uIntro;" +
  "vec3 col=mix(uGround,uFlow,g*.16);" +
  "vec3 ink=mix(uFlow,uHot,smoothstep(.7,1.,I)*.85);" +
  "col=mix(col,ink,dotm);" +
  "vec2 uv=gl_FragCoord.xy/uRes;col=mix(col,uGround,.4*smoothstep(.3,1.1,length((uv-.5)*vec2(1.,1.25))));" +
  "gl_FragColor=vec4(col,1.);}"

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("halftone-flow-hero:", gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

export function StudioHero() {
  const underlineSequence = React.useRef<number | null>(null)
  const root = React.useRef<HTMLElement>(null)
  const host = React.useRef<HTMLDivElement>(null)
  const [generation, setGeneration] = React.useState(0)
  React.useEffect(() => {
    const el = root.current
    const holder = host.current
    if (!el || !holder) return
    // A fresh canvas per mount: a context lost on unmount can't be reused (StrictMode remounts).
    const cv = document.createElement("canvas")
    cv.className = "hfh-canvas"
    holder.appendChild(cv)
    const gl = cv.getContext("webgl", { antialias: false, alpha: false })
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl && gl.createProgram()
    if (!gl || !vs || !fs || !prog) {
      cv.remove()

      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      cv.remove()
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = { res: u("uRes"), time: u("uTime"), mouse: u("uMouse"), hover: u("uHover"), intro: u("uIntro"), cell: u("uCell"), ground: u("uGround"), flow: u("uFlow"), hot: u("uHot") }

    gl.uniform3f(U.ground, 1, 1, 1)
    gl.uniform3f(U.flow, 217 / 255, 82 / 255, 29 / 255)
    gl.uniform3f(U.hot, 1, 178 / 255, 124 / 255)

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    // The animation loop uses cached dimensions.
    const size = { w: 1, h: 1, left: 0, top: 0, dpr: 1 }
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, hover: 0, thover: 0 }
    let raf = 0
    let running = false
    let onScreen = true
    let t = 0
    let last = performance.now()
    const start = performance.now()

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (!reduce.matches) t += dt
      const intro = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - start - 250) / 1800))
      pointer.x += (pointer.tx - pointer.x) * 0.08
      pointer.y += (pointer.ty - pointer.y) * 0.08
      pointer.hover += (pointer.thover - pointer.hover) * 0.06

      gl.uniform2f(U.res, cv.width, cv.height)
      gl.uniform1f(U.time, t + 4)
      gl.uniform2f(U.mouse, pointer.x, pointer.y)
      gl.uniform1f(U.hover, reduce.matches ? 0 : pointer.hover)
      gl.uniform1f(U.intro, 1 - Math.pow(1 - intro, 3))
      gl.uniform1f(U.cell, 7 * size.dpr)

      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const measure = () => {
      const r = cv.getBoundingClientRect()
      size.w = r.width
      size.h = r.height
      size.left = r.left
      size.top = r.top
      size.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1))
      cv.width = backing(r.width, size.dpr)
      cv.height = backing(r.height, size.dpr)
      gl.viewport(0, 0, cv.width, cv.height)
      if (!running) draw(performance.now())
    }
    const loop = (now: number) => {
      draw(now)
      // Once the intro is in, a reduced-motion user gets one still frame.
      raf = running ? requestAnimationFrame(loop) : 0
    }
    const sync = () => {
      const want = onScreen && !document.hidden && !reduce.matches && !gl.isContextLost()
      if (want && !running) {
        running = true
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else if (!want && running) {
        running = false
        cancelAnimationFrame(raf)
        draw(performance.now())
      }
    }
    // Re-read the origin on pointer movement because the hero scrolls with the page.
    const card = holder.parentElement || holder
    const onEnter = () => {
      const r = cv.getBoundingClientRect()
      size.left = r.left
      size.top = r.top
      pointer.thover = 1
    }
    const onMove = (e: PointerEvent) => {
      size.top = cv.getBoundingClientRect().top
      if (size.h <= 0) return
      pointer.tx = (e.clientX - size.left - size.w / 2) / size.h
      pointer.ty = (size.h / 2 - (e.clientY - size.top)) / size.h
    }
    const onLeave = () => (pointer.thover = 0)

    const onLost = (event: Event) => {
      event.preventDefault()
      running = false
      cancelAnimationFrame(raf)
      cv.style.opacity = "0"
    }
    const onRestore = () => setGeneration(n => n + 1)
    cv.addEventListener("webglcontextlost", onLost)
    cv.addEventListener("webglcontextrestored", onRestore)
    const ro = new ResizeObserver(measure)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      sync()
    })
    io.observe(el)
    document.addEventListener("visibilitychange", sync)
    reduce.addEventListener("change", sync)
    card.addEventListener("pointerenter", onEnter)
    card.addEventListener("pointermove", onMove)
    card.addEventListener("pointerleave", onLeave)
    measure()
    sync()

    return () => {
      running = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", sync)
      reduce.removeEventListener("change", sync)
      card.removeEventListener("pointerenter", onEnter)
      card.removeEventListener("pointermove", onMove)
      card.removeEventListener("pointerleave", onLeave)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      cv.removeEventListener("webglcontextlost", onLost)
      cv.removeEventListener("webglcontextrestored", onRestore)
      cv.remove()
    }
  }, [generation])
  return <section ref={root} id="top" className="halftone-hero" aria-label="Made Beside">
    <div ref={host} className="halftone-field" aria-hidden="true" />
    <nav className="hero-masthead" aria-label="Primary">
      <a className="hero-home" href="#top" aria-label="Made Beside home"><img src="/hero-mark.png" alt="" width="70" height="70" /></a>
      <TextDrawLink className="hero-work-link" label="work" href="#work" sequence={underlineSequence} stroke="currentColor" />
      <img className="hero-brand" src="/hero-wordmark.png" alt="madebeside" width="228" height="33" />
      <TextDrawLink className="hero-services-link" label="services" href="https://madebeside.com/capabilities/" sequence={underlineSequence} stroke="currentColor" />
    </nav>
    <h1 className="hero-promise">The best things are<br />made beside you.</h1>
    <address className="hero-contact-info">
      <p>CONTACT ME</p>
      <a href="tel:+16479286925">647 928 6925</a>
      <a href="mailto:hello@madebeside.com">hello@madebeside.com</a>
    </address>
    <ProjectWheel />
    <img className="hero-signature" src="/hero-signature.png" alt="MADEBESIDE" width="1379" height="265" />
  </section>
}
