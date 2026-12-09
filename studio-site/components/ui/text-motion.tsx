"use client"
import { useRef } from "react"
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue, type HTMLMotionProps } from "motion/react"

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0, 1])
  return <span className="reveal-word" aria-hidden><span className="ghost">{word}</span><motion.span style={{opacity}}>{word}</motion.span></span>
}
export function MagicText({ text }: { text: string }) {
  const container = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({target: container, offset: ["start 0.9", "start 0.25"]})
  const reduced = useReducedMotion()
  const words = text.split(" ")
  return <p ref={container} className="magic-text">{reduced ? text : <><span className="sr-only">{text}</span>{words.map((word, i) =>
    <Word key={i} word={word} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />)}</>}</p>
}
export function TextSlideUp({children, duration = .5, delay = 0, by = "word", staggerDelay = .03, distance = 20, ...props}:
  Omit<HTMLMotionProps<"p">, "children"> & { children: string; duration?: number; delay?: number; by?: "character" | "word"; staggerDelay?: number; distance?: number }) {
  const reduced = useReducedMotion()
  const units = by === "word" ? children.split(" ") : Array.from(children)
  return <motion.p {...props}><span className="sr-only">{children}</span>{units.map((unit, i) =>
    <motion.span aria-hidden key={i} style={{display:"inline-block"}} initial={reduced ? false : {opacity: 0, y: distance}}
      whileInView={{opacity: 1, y: 0}} viewport={{once:true}} transition={{duration: reduced ? 0 : duration, delay: reduced ? 0 : delay + i * staggerDelay}}>
      {unit}{by === "word" && i < units.length - 1 && "\u00a0"}
    </motion.span>)}</motion.p>
}
