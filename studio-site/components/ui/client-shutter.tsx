"use client"

import { useRef, useState } from "react"
import { cubicBezier, motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import LogoCloudBlock from "./logo-cloud-3"

const count = 8
const ease = cubicBezier(.42, 0, 0, 1)

function Slat({ index, progress, image }: { index: number; progress: MotionValue<number>; image: string }) {
  const middle = (count - 1) / 2
  const start = .12 + Math.abs(index - middle) / middle * .16
  const interval = [start, start + .42]
  const y = useTransform(progress, interval, ["0%", index % 2 === 0 ? "-104%" : "104%"], { ease })
  const scaleX = useTransform(progress, interval, [1, .82], { ease })
  return <motion.div className="client-slat" style={{ y, scaleX, width: `${100 / count}%` }}>
    <div style={{
      left: `${-index * 100}%`, width: `${count * 100}%`,
      backgroundImage: `linear-gradient(to top,rgba(0,0,0,.65),transparent 68%),url("${image}")`,
    }} />
  </motion.div>
}

export function ClientShutter({ cover }: { cover: { image: string; label: string } }) {
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: .4 })
  const scale = useTransform(progress, [.1, .85], [1.18, 1], { ease })
  const [revealed, setRevealed] = useState(false)
  useMotionValueEvent(scrollYProgress, "change", p => setRevealed(p > .42))

  return <div ref={track} className="client-shutter">
    <div className="client-stage">
      <motion.div style={{ scale }}>
        <LogoCloudBlock revealed={revealed} />
      </motion.div>
        <div className="client-slats" aria-hidden="true">
          {Array.from({ length: count }, (_, index) => <Slat key={index} index={index} progress={progress} image={cover.image} />)}
        </div>
        <div className="client-cover-title" aria-hidden="true">
          <motion.span animate={{ y: revealed ? "-112%" : "0%" }} initial={false}
            transition={{ duration: revealed ? .45 : .9, ease: [.42, 0, 0, 1] }}>{cover.label}</motion.span>
        </div>
    </div>
  </div>
}
