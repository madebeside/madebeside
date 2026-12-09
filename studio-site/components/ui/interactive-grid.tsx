"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface InteractiveGridProps extends React.ComponentProps<"svg"> {
  cellSize?: number
}

export function InteractiveGrid({cellSize = 40, className, ...props}: InteractiveGridProps) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const [size, setSize] = React.useState({columns: 0, rows: 0})
  const [active, setActive] = React.useState<number | null>(null)
  const side = Number.isFinite(cellSize) && cellSize > 0 ? cellSize : 40

  React.useEffect(() => {
    const svg = svgRef.current
    const parent = svg?.parentElement
    if (!svg || !parent) return

    const observer = new ResizeObserver(([entry]) => {
      const {width, height} = entry.contentRect
      setSize({columns: Math.ceil(width / side), rows: Math.ceil(height / side)})
      setActive(null)
    })
    observer.observe(svg)

    const clear = () => setActive(null)
    const move = (event: PointerEvent) => {
      const bounds = svg.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      if (x < 0 || y < 0 || x >= bounds.width || y >= bounds.height) {
        clear()
        return
      }
      setActive(Math.floor(y / side) * Math.ceil(bounds.width / side) + Math.floor(x / side))
    }
    parent.addEventListener("pointermove", move, {passive: true})
    parent.addEventListener("pointerleave", clear)
    parent.addEventListener("pointercancel", clear)
    return () => {
      observer.disconnect()
      parent.removeEventListener("pointermove", move)
      parent.removeEventListener("pointerleave", clear)
      parent.removeEventListener("pointercancel", clear)
    }
  }, [side])

  return <svg ref={svgRef} data-slot="interactive-grid" aria-hidden="true"
    className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} {...props}>
    {Array.from({length: size.columns * size.rows}, (_, index) => (
      <rect key={index} x={(index % size.columns) * side} y={Math.floor(index / size.columns) * side}
        width={side} height={side} fill="currentColor" stroke="currentColor" strokeOpacity={0.1}
        className={cn("transition-[fill-opacity] ease-out motion-reduce:transition-none",
          index === active ? "duration-0 [fill-opacity:0.15]" : "duration-1000 [fill-opacity:0]")} />
    ))}
  </svg>
}

export default InteractiveGrid
