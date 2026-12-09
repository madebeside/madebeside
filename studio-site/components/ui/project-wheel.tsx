import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

type Project = { label: string; poster: string; video?: string }

const projects: Project[] = [
  { label: "Black & McDonald", poster: "/work/linda-poster.png", video: "/work/linda-preview.mp4" },
  { label: "Sounds of Luxury", poster: "/work/altree-2.jpg", video: "/work/altree-2.mp4" },
  { label: "Never gets old", poster: "/work/standrews-poster.jpg", video: "/work/standrews-hero.mp4" },
  { label: "Cravin Sim Golf / 01", poster: "/work/cravin-1.webp", video: "/work/cravin-1.mp4" },
  { label: "POV Forest Hill Living", poster: "/work/altree-1.jpg", video: "/work/altree-1.mp4" },
  { label: "Wedding photography", poster: "/work/DSC03607-1200.webp" },
  { label: "Cravin Sim Golf / 02", poster: "/work/video-2.webp", video: "/work/video-2.mp4" },
  { label: "Altree Developments", poster: "/work/altree-3.jpg", video: "/work/altree-3.mp4" },
  { label: "Cravin Sim Golf / 03", poster: "/work/cravin-3.webp", video: "/work/cravin-3.mp4" },
]

function wrapped(index: number) {
  return ((index % projects.length) + projects.length) % projects.length
}

function FilmPreview({ project, playing }: { project: Project; playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (playing) video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [playing])

  return <>
    <img className="wheel-still" alt="" src={project.poster} draggable={false} />
    {project.video && <video ref={video} src={project.video} poster={project.poster}
      muted playsInline loop preload="metadata" className="wheel-film" />}
  </>
}

export function ProjectWheel() {
  const reduce = useReducedMotion()
  const listId = useId()
  const stage = useRef<HTMLDivElement>(null)
  const position = useRef(0)
  const velocity = useRef(0)
  const target = useRef<number | null>(null)
  const frame = useRef(0)
  const gesture = useRef<{ id: number; y: number; start: number; last: number; moved: boolean; option: number | null } | null>(null)
  const [rotation, setRotation] = useState(0)
  const [playing, setPlaying] = useState(false)
  const center = Math.round(rotation)
  const selected = wrapped(center)

  useEffect(() => {
    const node = stage.current
    if (!node) return
    let visible = false
    const sync = () => setPlaying(visible && !document.hidden && !reduce)
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(node)
    document.addEventListener("visibilitychange", sync)
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync) }
  }, [reduce])

  function commit(next: number) {
    position.current = next
    setRotation(next)
  }
  function stop() {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    target.current = null
    velocity.current = 0
  }
  function settle() {
    if (frame.current) return
    if (reduce) { commit(target.current ?? Math.round(position.current)); stop(); return }
    let previous = performance.now()
    const tick = (now: number) => {
      const step = Math.min(3, (now - previous) / (1000 / 60))
      previous = now
      if (target.current === null && Math.abs(velocity.current) > 0.0008) {
        commit(position.current + velocity.current * step)
        velocity.current *= Math.pow(0.9, step)
      } else {
        const end = target.current ?? Math.round(position.current)
        const delta = end - position.current
        if (Math.abs(delta) < 0.001) { commit(end); stop(); return }
        commit(position.current + delta * (1 - Math.pow(0.78, step)))
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }
  function select(next: number) {
    stop()
    target.current = next
    settle()
  }

  useEffect(() => {
    const node = stage.current
    if (!node) return
    let lastWheelTime = -Infinity
    let lastDelta = 0
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return
      event.preventDefault()
      const delta = event.deltaY
      const direction = Math.sign(delta)
      // Touchpads send a stream of pixel deltas, including a momentum tail.
      // Detented mice commonly send line deltas or repeated full pixel ticks.
      const discreteTick = event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
        (delta === lastDelta && (Math.abs(delta) === 100 || Math.abs(delta) === 120))
      const newGesture = event.timeStamp - lastWheelTime > 160 || direction !== Math.sign(lastDelta)
      lastWheelTime = event.timeStamp
      lastDelta = delta
      if (discreteTick || newGesture) select((target.current ?? Math.round(position.current)) + direction)
    }
    node.addEventListener("wheel", wheel, { passive: false })
    return () => { node.removeEventListener("wheel", wheel); stop() }
  }, [reduce])

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    stop()
    const option = (event.target as Element).closest<HTMLElement>("[data-turn]")?.dataset.turn
    gesture.current = { id: event.pointerId, y: event.clientY, start: position.current, last: position.current, moved: false, option: option === undefined ? null : Number(option) }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current
    if (!drag || event.pointerId !== drag.id) return
    const distance = event.clientY - drag.y
    if (!drag.moved && Math.abs(distance) < 4) return
    drag.moved = true
    const next = drag.start - distance * 0.02
    velocity.current = next - drag.last
    drag.last = next
    commit(next)
  }
  function pointerEnd(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current
    if (!drag || event.pointerId !== drag.id) return
    gesture.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (event.type === "pointerup" && !drag.moved && drag.option !== null) select(drag.option)
    else settle()
  }
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    const from = target.current ?? Math.round(position.current)
    const cycle = from - wrapped(from)
    const keys: Record<string, number> = { ArrowDown: from + 1, ArrowRight: from + 1, ArrowUp: from - 1, ArrowLeft: from - 1, Home: cycle, End: cycle + projects.length - 1 }
    if (!(event.key in keys)) return
    event.preventDefault()
    select(keys[event.key])
  }

  return <div className="project-wheel">
    <div className="wheel-card" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div key={selected} className="wheel-media"
          initial={reduce ? false : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.5 }}>
          <FilmPreview project={projects[selected]} playing={playing} />
        </motion.div>
      </AnimatePresence>
    </div>
    <div className="wheel-list" id="work" ref={stage} role="listbox" tabIndex={0} aria-label="Made Beside projects"
      aria-activedescendant={`${listId}-${center}`} data-lenis-prevent
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onKeyDown={keyDown}>
      <span className="wheel-marker" aria-hidden="true" />
      {Array.from({ length: 15 }, (_, slot) => {
        const turn = center + slot - 7
        const offset = turn - rotation
        const angle = offset * 14
        const radians = angle * Math.PI / 180
        const projectIndex = wrapped(turn)
        const duplicate = offset < -projects.length / 2 || offset >= projects.length / 2
        return <div key={turn} id={`${listId}-${turn}`} data-turn={turn} role="option" aria-hidden={duplicate || undefined}
          aria-posinset={projectIndex + 1} aria-setsize={projects.length} aria-selected={turn === center}
          className="wheel-label" style={{
            opacity: Math.cos(Math.min(Math.abs(offset) / 7, 1) * Math.PI / 2),
            transform: `translate(calc(var(--wheel-radius) * ${Math.cos(radians) - 1}),calc(var(--wheel-radius-y) * ${Math.sin(radians)})) translateY(-50%) rotate(${angle}deg) scale(${1 - Math.min(Math.abs(offset) * 0.04, 0.45)})`,
          }}>{projects[projectIndex].label}</div>
      })}
    </div>
  </div>
}
