"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"
import { frames, number } from "@/lib/frames"


export function PhotographyStrip() {
  const [index, onChange] = useState(3)
  const stage = useRef<HTMLElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [dragging, setDragging] = useState(false)
  const reduced = useReducedMotion()
  const last = frames.length - 1
  const go = useCallback((i: number) => onChange(Math.max(0, Math.min(last, i))), [onChange, last])
  useEffect(() => {
    const el = stage.current!
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    read()
    const observer = new ResizeObserver(read)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const fullH = Math.min(430, Math.max(180, box.w * .20))
  const cardW = fullH * .75
  const gap = Math.max(5, Math.round(cardW * .038))
  const step = cardW + gap
  const xFor = (i: number) => box.w / 2 - (i * step + cardW / 2)
  const x = useMotionValue(0)
  const target = xFor(index)
  const spring = reduced ? {duration: 0} : {type: "spring" as const, stiffness: 260, damping: 34, mass: .9}
  useEffect(() => {
    if (dragging) return
    const run = animate(x, target, reduced ? {duration: 0} : {type: "spring", stiffness: 260, damping: 34, mass: .9})
    return () => run.stop()
  }, [target, dragging, reduced, x])
  const trackArea = useRef<HTMLDivElement>(null)
  const wheelUntil = useRef(0)
  useEffect(() => {
    const el = trackArea.current!
    let acc = 0
    function wheel(e: WheelEvent) {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (e.ctrlKey || (delta > 0 && index === last) || (delta < 0 && index === 0)) return
      e.preventDefault()
      if (e.timeStamp < wheelUntil.current) return
      acc += delta
      if (Math.abs(acc) < 60) return
      go(index + Math.sign(acc))
      wheelUntil.current = e.timeStamp + 420
      acc = 0
    }
    el.addEventListener("wheel", wheel, {passive: false})
    return () => el.removeEventListener("wheel", wheel)
  }, [index, go, last])
  return <section ref={stage} className="photo-portfolio" aria-labelledby="photography-title">
    <h3 id="photography-title">Wedding photography</h3>
    <div className="film-area" role="group" aria-label="Photograph selection" aria-roledescription="carousel" tabIndex={0}
      onKeyDown={e => {
        const keys: Record<string, number> = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:last}
        if (e.key in keys) {e.preventDefault(); go(keys[e.key])}
      }}>
      <div className="strip-window" ref={trackArea} style={{height:fullH}}>
        <motion.div className="film-track" style={{x, gap, cursor:dragging ? "grabbing" : "grab"}} drag="x" dragMomentum={false} dragElastic={.08}
          dragConstraints={{left:xFor(last), right:xFor(0)}} onDragStart={() => setDragging(true)}
          onDragEnd={(_, info) => {setDragging(false); const thrown = x.get() + info.velocity.x * .12; go(Math.round((box.w / 2 - thrown - cardW / 2) / step))}}>
          {frames.map((frame, i) => <motion.button className="frame" key={frame.file} aria-current={i === index} tabIndex={i === index ? 0 : -1}
            aria-label={"Select frame " + number(i + 1) + ", " + frame.title} onClick={() => go(i)}
            style={{width:cardW}} initial={false} animate={{height:i === index ? fullH : fullH / 2}} transition={spring}>
            <img src={frame.image} alt={frame.alt} draggable={false} />

          </motion.button>)}
        </motion.div>
      </div>
      <span className="sr-only" aria-live="polite">{frames[index].title}</span>
    </div>
  </section>
}

