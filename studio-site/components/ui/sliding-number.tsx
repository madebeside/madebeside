"use client"

import { useRef, type CSSProperties } from "react"
import { useInView } from "motion/react"
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion"

/** Each column glides along a short reel. The units column rolls furthest. */
export function SlidingNumber({value, suffix=""}: {value:number; suffix?:string}) {
  const ref=useRef<HTMLSpanElement>(null)
  const visible=useInView(ref,{once:true,amount:.65})
  const reduced=usePrefersReducedMotion()
  const digits=String(value).split("")
  return <span className="sliding-number" ref={ref}>
    <span className="sr-only">{value}{suffix}</span>
    <span aria-hidden="true" className="rolling-line">
      {reduced ? value : digits.map((digit,i)=>{
        const steps=Number(digit)+(i===0?0:10)
        return <span className="rolling-place" key={i}>
          <span className="rolling-reel" style={{
            transform:`translateY(-${visible?steps:0}em)`,
            "--roll-duration":`${1.85+i*.24}s`
          } as CSSProperties}>
            {Array.from({length:steps+1},(_,n)=><span key={n}>{n%10}</span>)}
          </span>
        </span>
      })}
      {suffix}
    </span>
  </span>
}

