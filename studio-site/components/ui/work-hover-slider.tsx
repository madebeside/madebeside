"use client"

import { motion, useReducedMotion } from "motion/react"

export const work = [
  { label: "St Andrews Valley", image: "/work/standrews-poster.jpg", alt: "A portrait on the golf course at St Andrews Valley" },
  { label: "Cravin Sim Golf", image: "/work/video-2.webp", alt: "A golf club poised behind the ball" },
  { label: "Wedding photography", image: "/work/DSC03607-1200.webp", alt: "A couple framed by an ornate stone doorway" },
]
const open = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"
const closed = "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)"

export function WorkHoverSlider({ active, setActive }: { active: number; setActive: (index: number) => void }) {
  const reduced = useReducedMotion()
  return <section id="approach" className="work-slider" aria-labelledby="work-slider-title">
    <div>
      <h2 id="work-slider-title">How we work</h2>
      <div className="work-options">
        {work.map(({ label }, index) => <button key={label} type="button" aria-pressed={index === active}
          aria-controls="work-preview" onPointerEnter={() => setActive(index)}
          onFocus={() => setActive(index)} onClick={() => setActive(index)}>
          <span className="sr-only">{label}</span>
          <span aria-hidden="true">{label.split(" ").map((word, wi, words) => {
            const start = words.slice(0, wi).join(" ").length + (wi ? 1 : 0)
            return <span key={wi}>{wi > 0 && " "}<span className="work-word">
              {Array.from(word, (letter, ci) => <span className="work-letter" key={ci}>
                {[false, true].map(front => <motion.span key={String(front)} initial={false}
                  animate={{ y: front ? (index === active ? "0%" : "110%") : (index === active ? "-110%" : "0%") }}
                  transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : (start + ci) * 0.025, ease: [0.25, 0.46, 0.45, 0.94] }}>
                  {letter}
                </motion.span>)}
              </span>)}
            </span></span>
          })}</span>
        </button>)}
      </div>
    </div>
    <div className="work-preview" id="work-preview">
      {work.map(({ image, alt }, index) => <motion.img key={image} src={image} alt={alt}
        aria-hidden={active !== index} loading="lazy" initial={false}
        animate={{ clipPath: active === index ? open : closed }}
        style={{ zIndex: active === index ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.8, ease: [0.33, 1, 0.68, 1] }} />)}
    </div>
  </section>
}
