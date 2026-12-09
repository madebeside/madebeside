"use client"

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion"
import { useRef } from "react"
import { motion, useScroll, useTransform, type MotionValue } from "motion/react"

type Props = {
  text: string
  className?: string
  type?: "letter" | "word"
  textOpacity?: "none" | "soft" | "medium"
  as?: "p" | "h2"
}

function Ink({ text, progress, start, end, base }: { text:string; progress:MotionValue<number>; start:number; end:number; base:number }) {
  const opacity=useTransform(progress,[start,end],[base,1])
  return <motion.span style={{opacity,transition:"opacity .5s"}}>{text}</motion.span>
}

export function TextGradientScroll({text, className="", type="letter", textOpacity="soft", as:Tag="p"}:Props) {
  const ref=useRef<HTMLHeadingElement & HTMLParagraphElement>(null)
  const {scrollYProgress}=useScroll({target:ref,offset:["start 90%","end 74%"]})
  const reduced=usePrefersReducedMotion()
  const lines=text.split("\n")
  const total=text.trim().split(/\s+/).length
  const base={none:0,soft:.1,medium:.3}[textOpacity]
  let index=0
  return <Tag ref={ref} className={`gradient-scroll ${className}`}>
    <span className="sr-only">{lines.join(" ")}</span>
    {lines.map((line,i)=><span className="gradient-line" key={i} aria-hidden="true">{line.split(" ").map((word,j)=>{
      const start=index++/total
      const units=type==="word"?[word]:Array.from(word)
      return <span key={j}>{j>0 && " "}<span className="read-word">{reduced?word:units.map((unit,k)=>
        <Ink key={k} text={unit} progress={scrollYProgress} base={base} start={start+k/(total*units.length)} end={start+(k+1)/(total*units.length)} />
      )}</span></span>
    })}</span>)}
  </Tag>
}
