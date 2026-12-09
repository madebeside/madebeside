"use client"

import { forwardRef, Fragment, useEffect, useImperativeHandle, useRef, useState } from "react"
import { motion, useInView, type Transition } from "motion/react"
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

export interface SlideUpTextProps {
  children: string
  split?: "words" | "characters" | "lines"
  delay?: number
  stagger?: number
  from?: "first" | "last" | "center"
  transition?: Transition
  className?: string
  wordClass?: string
  charClass?: string
  autoStart?: boolean
  inView?: boolean
  once?: boolean
  onStart?: () => void
  onComplete?: () => void
}
export interface SlideUpTextRef { startAnimation(): void; reset(): void }

const tween: Transition = { type:"tween", duration:.5, ease:[.625,.05,0,1] }
const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined,{granularity:"grapheme"}) : null

export const SlideUpText = forwardRef<SlideUpTextRef, SlideUpTextProps>(function SlideUpText({
  children, split="words", delay=0, stagger=.1, from="first", transition=tween,
  className, wordClass, charClass, autoStart=true, inView=false, once=true, onStart, onComplete
}, ref) {
  const root=useRef<HTMLSpanElement>(null)
  const visible=useInView(root,{once,amount:.35})
  const reduced=usePrefersReducedMotion()
  const [playing,setPlaying]=useState(false)
  useEffect(()=>{
    if (autoStart && (!inView || visible)) setPlaying(true)
    else if (inView && !visible && !once) setPlaying(false)
  },[autoStart,inView,visible,once])
  useImperativeHandle(ref,()=>({startAnimation:()=>setPlaying(true),reset:()=>setPlaying(false)}))
  useEffect(()=>{if(playing) onStart?.()},[playing,onStart])
  const lines=children.split("\n").map(line=>(split==="lines"?[line]:line.split(" ")).map(word=>{
    if(split!=="characters") return [word]
    return segmenter?Array.from(segmenter.segment(word),part=>part.segment):Array.from(word)
  }))
  const count=lines.flat(2).length
  const last=from==="last"?0:count-1
  let index=0
  return <span className={cn("slide-up-text",className)} ref={root}>
    <span className="sr-only">{children.replace(/\n/g," ")}</span>
    {lines.map((words,line)=><span className="slide-line" aria-hidden="true" key={line}>
      {words.map((units,word)=><Fragment key={word}>{word>0 && " "}<span className={cn("slide-word",wordClass)}>
        {units.map(unit=>{
          const i=index++
          const order=from==="center"?Math.abs(i-(count-1)/2):from==="last"?count-1-i:i
          return <span className={cn("slide-mask",charClass)} key={i}><motion.span
            initial={reduced?false:{y:"140%"}} animate={{y:playing||reduced?0:"140%"}}
            transition={reduced?{duration:0}:{...transition,delay:delay+(transition.delay??0)+stagger*order}}
            onAnimationComplete={playing && i===last?onComplete:undefined}>{unit}</motion.span></span>
        })}
      </span></Fragment>)}
    </span>)}
  </span>
})
export default SlideUpText

