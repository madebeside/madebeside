import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

type NoiseProps = { patternSize?: number; patternScaleX?: number; patternScaleY?: number; patternRefreshInterval?: number; patternAlpha?: number; intensity?: number }

export function Noise({ patternSize = 100, patternScaleX = 1, patternScaleY = 1, patternRefreshInterval = 1, patternAlpha = 50, intensity = 1 }: NoiseProps) {
  const grainRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = grainRef.current
    const parent = canvas?.parentElement
    const ctx = canvas?.getContext("2d")
    if (!canvas || !parent || !ctx) return
    const tile = document.createElement("canvas")
    tile.width = tile.height = Math.max(1, patternSize)
    const tileCtx = tile.getContext("2d")
    if (!tileCtx) return
    const pixels = tileCtx.createImageData(tile.width, tile.height)
    let width = 0, height = 0, frame = 0, raf = 0, visible = false
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const draw = () => {
      for (let i = 0; i < pixels.data.length; i += 4) {
        const value = Math.random() * 255 * intensity
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
        pixels.data[i + 3] = patternAlpha
      }
      tileCtx.putImageData(pixels, 0, 0)
      const pattern = ctx.createPattern(tile, "repeat")
      if (!pattern) return
      const sx = Math.max(.001, patternScaleX), sy = Math.max(.001, patternScaleY)
      ctx.clearRect(0, 0, width, height)
      ctx.save()
      ctx.scale(sx, sy)
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, width / sx, height / sy)
      ctx.restore()
    }
    const resize = () => {
      width = parent.clientWidth
      height = parent.clientHeight
      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }
    const loop = () => {
      if (frame++ % patternRefreshInterval === 0) draw()
      raf = requestAnimationFrame(loop)
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      if (visible && !document.hidden && !motion.matches && patternRefreshInterval > 0) loop()
    }
    const observer = new ResizeObserver(resize)
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(parent)
    visibility.observe(parent)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    resize()
    return () => {
      observer.disconnect()
      visibility.disconnect()
      cancelAnimationFrame(raf)
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [patternSize, patternScaleX, patternScaleY, patternRefreshInterval, patternAlpha, intensity])
  return <canvas ref={grainRef} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" />
}

const tideLayers = [
  { rgb: "224 86 9", x: 45.93, y: 6 },
  { rgb: "250 143 61", x: 48.94, y: 62 },
  { rgb: "255 167 87", x: 45.66, y: 94 },
  { rgb: "242 105 21", x: 43.17, y: 35 },
].map(({ rgb, x, y }) => ({
  x, y,
  stops: [0.92, 0.77648, 0.46, 0.14352, 0].map((alpha, i) => `rgb(${rgb} / ${alpha}) ${i * 12.5}%`).join(","),
}))

export function tideWaves(t: number) {
  const spin = t * 0.82
  return tideLayers.map(({ x, y, stops }, i) => {
    const phase = i * Math.PI / 2
    const dx = Math.sin(spin * .6 + phase) - Math.sin(phase)
    const dy = Math.sin(spin * .8 - phase) - Math.sin(-phase)
    return `radial-gradient(150% 46% at ${x + dx * 24 * .57 * 1.6}% ${y + dy * 24 * .57 * .5}%,${stops})`
  }).join(",")
}

export function TideSurface({ className }: { className: string }) {
  return <span className={`tide-surface ${className}`} aria-hidden="true">
    <Noise patternSize={120} patternRefreshInterval={4} patternAlpha={38.25} />
  </span>
}

export function ButtonSurface() {
  return <TideSurface className="button-surface" />
}

const positions = { "bottom-middle": "50% 101%", "bottom-left": "0% 101%", "bottom-right": "100% 101%", "top-middle": "50% -1%", "top-left": "0% -1%", "top-right": "100% -1%", "left-middle": "-1% 50%", "right-middle": "101% 50%", center: "50% 50%" }
const angles = { "bottom-middle": 0, "bottom-left": 45, "bottom-right": 315, "top-middle": 180, "top-left": 135, "top-right": 225, "left-middle": 90, "right-middle": 270, center: 0 }
const sunset = [
  { color: "rgba(245,87,2,1)", stop: "10.5%" }, { color: "rgba(245,120,2,1)", stop: "16%" },
  { color: "rgba(245,140,2,1)", stop: "17.5%" }, { color: "rgba(245,170,100,1)", stop: "25%" },
  { color: "#ffbd98", stop: "40%" }, { color: "#ffe0cb", stop: "65%" },
  { color: "#ffffff", stop: "100%" }
]
type GradientProps = {
  gradientType?: "radial-gradient" | "linear-gradient" | "conic-gradient"; gradientSize?: string; gradientOrigin?: keyof typeof positions
  colors?: typeof sunset; customGradient?: string; enableNoise?: boolean; className?: string; style?: CSSProperties; children?: ReactNode
  noisePatternSize?: number; noisePatternScaleX?: number; noisePatternScaleY?: number; noisePatternRefreshInterval?: number; noisePatternAlpha?: number; noiseIntensity?: number
}
export function GradientBackground({ gradientType = "radial-gradient", gradientSize = "125% 125%", gradientOrigin = "bottom-middle",
  colors = sunset, enableNoise = true, className = "", style, children, customGradient, noisePatternSize, noisePatternScaleX,
  noisePatternScaleY, noisePatternRefreshInterval, noisePatternAlpha, noiseIntensity }: GradientProps) {
  const stops = colors.map(({color, stop}) => color + " " + stop).join(",")
  const position = positions[gradientOrigin]
  const geometry = gradientType === "radial-gradient" ? gradientSize + " at " + position :
    gradientType === "linear-gradient" ? angles[gradientOrigin] + "deg" : "from 0deg at " + position
  return <div className={"absolute inset-0 w-full h-full " + className} style={{ background: customGradient || gradientType + "(" + geometry + "," + stops + ")", ...style }}>
    {enableNoise && <Noise patternSize={noisePatternSize} patternScaleX={noisePatternScaleX} patternScaleY={noisePatternScaleY} patternRefreshInterval={noisePatternRefreshInterval} patternAlpha={noisePatternAlpha} intensity={noiseIntensity} />}
    {children}
  </div>
}

