"use client"

import { useEffect, useRef } from "react"
import type { MotionValue } from "motion/react"

const bayer = [
  0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,
  12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,
  3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,
  15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21,
]
function threshold(x: number, y: number) {
  let hash = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177)
  const noise = ((hash ^ (hash >>> 16)) >>> 0) / 4294967295
  return (bayer[(y & 7) * 8 + (x & 7)] + 0.5) / 64 * 0.75 + noise * 0.25
}

export function PixelTextFill({ text, progress }: { text: string; progress: MotionValue<number> }) {
  const wrapper = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const box = wrapper.current!
    const surface = canvas.current!
    const ctx = surface.getContext("2d")
    const mask = document.createElement("canvas")
    const ink = mask.getContext("2d")
    if (!ctx || !ink) return
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const glyphs: { left: number; right: number; top: number; bottom: number }[] = []
    let frame = 0
    let shown = progress.get()
    let disposed = false
    let width = 0, height = 0, dpr = 1
    function draw() {
      frame = 0
      const target = progress.get()
      shown += (target - shown) * 0.18
      if (Math.abs(target - shown) < 0.001) shown = target
      const paint = !preference.matches && shown < 1 && glyphs.length > 0
      box.dataset.painting = String(paint)
      surface.hidden = !paint
      if (!paint) return
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.globalCompositeOperation = "source-over"
      ctx!.fillStyle = "#391707"
      ctx!.fillRect(0, 0, width, height)
      const head = shown * (glyphs.length + 32)
      const cell = 2
      for (const [i, g] of glyphs.entries()) {
        const local = (head - i) / 32
        if (local <= 0) break
        if (local >= 1) {
          ctx!.fillStyle = "#fff"
          ctx!.fillRect(g.left, g.top, g.right-g.left, g.bottom-g.top)
          continue
        }
        ctx!.fillStyle = "#ffce90"
        for (let y = Math.floor(g.top/cell); y < g.bottom/cell; y++) {
          for (let x = Math.floor(g.left/cell); x < g.right/cell; x++) {
            const fromBottom = (g.bottom - (y + 0.5)*cell) / (g.bottom - g.top)
            if ((local - fromBottom) / 1.61 + 0.5 <= threshold(x,y)) continue
            const left = Math.max(x*cell,g.left), top = Math.max(y*cell,g.top)
            ctx!.fillRect(left,top,Math.min((x+1)*cell,g.right)-left,Math.min((y+1)*cell,g.bottom)-top)
          }
        }
        const settle = Math.max(0,(local-0.34)/0.66)
        if (settle > 0) {
          const crest = g.bottom - settle*settle*(3-2*settle)*(g.bottom-g.top)*1.35
          const gradient = ctx!.createLinearGradient(0,crest-1,0,crest+4)
          gradient.addColorStop(0,"rgba(255,255,255,0)")
          gradient.addColorStop(1,"white")
          ctx!.fillStyle = gradient
          ctx!.fillRect(g.left,g.top,g.right-g.left,g.bottom-g.top)
        }
      }
      ctx!.globalCompositeOperation = "destination-in"
      ctx!.drawImage(mask,0,0,width,height)
      if (shown !== target) schedule()
    }
    function schedule() { if (!frame && !disposed) frame = requestAnimationFrame(draw) }
    function measure() {
      if (disposed) return
      const copy = box.firstElementChild!
      const node = copy.firstChild!
      const rect = box.getBoundingClientRect()
      width = rect.width
      height = rect.height
      if (!width || !height) return
      dpr = Math.min(devicePixelRatio || 1,2)
      surface.width = mask.width = Math.ceil(width*dpr)
      surface.height = mask.height = Math.ceil(height*dpr)
      const style = getComputedStyle(copy)
      ink!.setTransform(dpr,0,0,dpr,0,0)
      ink!.font = style.fontWeight+" "+style.fontSize+" "+style.fontFamily
      ink!.letterSpacing = style.letterSpacing
      ink!.fillStyle = "white"
      const metrics = ink!.measureText("Hg")
      const range = document.createRange()
      glyphs.length = 0
      let line = "", lineY = -Infinity, lineX = 0, baseline = 0
      const flush = () => { if (line) ink!.fillText(line.trimEnd(),lineX,baseline) }
      for (let i=0; i<text.length; i++) {
        range.setStart(node,i)
        range.setEnd(node,i+1)
        const r = range.getBoundingClientRect()
        if (!r.width) continue
        const top = r.top - rect.top
        if (Math.abs(lineY-top) > 0.5) {
          flush()
          line = ""
          lineX = r.left-rect.left
          lineY = top
          baseline = top + (r.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent)/2
        }
        line += text[i].toUpperCase()
        if (text[i].trim()) glyphs.push({left:r.left-rect.left,right:r.right-rect.left,top:baseline-metrics.actualBoundingBoxAscent-2,bottom:baseline+metrics.actualBoundingBoxDescent+1})
      }
      flush()
      schedule()
    }
    measure()
    void document.fonts.ready.then(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    const unsubscribe = progress.on("change",schedule)
    preference.addEventListener("change",schedule)
    return () => {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      unsubscribe()
      preference.removeEventListener("change",schedule)
      delete box.dataset.painting
    }
  }, [text, progress])
  return <span className="pixel-copy" ref={wrapper} style={{display:"block"}}>
    <span>{text}</span><canvas ref={canvas} aria-hidden="true" hidden />
  </span>
}
