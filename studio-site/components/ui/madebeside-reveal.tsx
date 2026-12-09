import { useLayoutEffect, useRef } from "react"

const word = "MadeBeside"

export function MadeBesideReveal({ finish }: { finish: () => void }) {
  const sheet = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const canvas = sheet.current!
    const ctx = canvas.getContext("2d")
    const stamp = document.createElement("canvas")
    const ink = stamp.getContext("2d", { willReadFrequently: true })
    if (!ctx || !ink) { finish(); return }

    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const style = getComputedStyle(canvas)
    const orange = style.getPropertyValue("--wsp-paper").trim()
    const font = "800 400px " + style.getPropertyValue("--wsp-sans").trim()
    ink.font = font
    const metrics = ink.measureText(word)
    const baseline = Math.ceil(metrics.actualBoundingBoxAscent) + 4
    stamp.width = Math.ceil(metrics.width) + 8
    stamp.height = baseline + Math.ceil(metrics.actualBoundingBoxDescent) + 4
    ink.font = font
    ink.fillText(word, 4, baseline)

    // Find a solid stroke near the middle, using the actual rendered word.
    // Its measured width gives the zoom an endpoint inside the ink at any aspect ratio.
    const row = Math.floor(stamp.height / 2)
    const band = ink.getImageData(0, row - 4, stamp.width, 9).data
    let targetX = stamp.width / 2
    let distance = Infinity
    let run = 0
    for (let x = 0; x <= stamp.width; x++) {
      let solid = x < stamp.width
      for (let y = 0; solid && y < 9; y++) solid = band[(y * stamp.width + x) * 4 + 3] === 255
      if (solid) { run++; continue }
      const center = x - run / 2
      if (run >= 12 && Math.abs(center - stamp.width / 2) < distance) {
        targetX = center
        distance = Math.abs(center - stamp.width / 2)
      }
      run = 0
    }

    let frame = 0
    let progress = 0
    const paint = () => {
      const w = canvas.width
      const h = canvas.height
      const startScale = Math.min(w * 0.58 / stamp.width, h * 0.15 / stamp.height)
      const offset = (targetX - stamp.width / 2) * startScale
      const endScale = Math.max(w + 2 * Math.abs(offset), h) / 6
      const scale = startScale * Math.pow(endScale / startScale, progress ** 1.65)
      ctx.globalCompositeOperation = "source-over"
      ctx.fillStyle = orange
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = "destination-out"
      ctx.drawImage(stamp, w / 2 + offset - targetX * scale, h / 2 - row * scale, stamp.width * scale, stamp.height * scale)
    }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
      paint()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const start = performance.now()
    const tick = (now: number) => {
      progress = motion.matches ? 1 : Math.min(1, (now - start) / 2100)
      paint()
      if (progress === 1) finish()
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [finish])

  return <canvas ref={sheet} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%" }} />
}
