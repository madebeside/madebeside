import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion"
import { useLayoutEffect, useRef, type CSSProperties } from "react"
import { gsap } from "gsap"
import { CustomEase } from "gsap/CustomEase"
import { motion, useInView } from "motion/react"
import { AppleHelloEnglishEffect } from "@/components/ui/apple-hello-effect"

gsap.registerPlugin(CustomEase)
const helloEase = CustomEase.create("hello-sweep", ".62,.02,.17,1")

export function Rise({ lines }: { lines: string[] }) {
  const reduced = usePrefersReducedMotion()
  let i = 0
  return <motion.span className="rise" initial={reduced ? false : "hidden"} whileInView="shown" viewport={{once:true, amount:.01}}>
    <span className="sr-only">{lines.join(" ")}</span>
    {lines.map(line => <span className="rise-line" key={line} aria-hidden="true">{line.split(" ").map((word,j) =>
      <span key={j}>{j > 0 && " "}<span className="rise-mask"><motion.span custom={i++}
        variants={{ hidden:{ y:"112%" }, shown:(index:number) => ({ y:0, transition:{ ease:[.625,.05,0,1], duration:1.65, delay:reduced ? 0 : index * .165 } }) }}>{word}</motion.span></span></span>)}</span>)}
  </motion.span>
}

// Each printed letter takes its opacity from the shared scroll position of its paragraph.
export function ReadText({ text, measured = true }: { text: string; measured?: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = usePrefersReducedMotion()
  useLayoutEffect(() => {
    if (!measured || reduced) return
    const node = ref.current!
    let frame = 0
    function read() {
      frame = 0
      const box = node.getBoundingClientRect()
      const revealStart = window.innerHeight * .73
      const progress = Math.max(0, Math.min(1, (revealStart - box.top) / Math.max(1,box.height + window.innerHeight * .10)))
      node.style.setProperty("--read", String(progress))
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(read) }
    read()
    window.addEventListener("scroll",schedule,{passive:true})
    window.addEventListener("resize",schedule)
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll",schedule); window.removeEventListener("resize",schedule) }
  }, [measured, reduced, text])
  let pos = 0
  const count = text.replace(/\s/g,"").length
  return <p ref={ref} className="read-text" style={{"--letters":count, ...(reduced ? {"--read":1} : {})} as CSSProperties}>
    <span className="sr-only">{text}</span><span aria-hidden="true">
    {text.split(" ").map((word,i) => <span key={i}>{i > 0 && " "}<span className="read-word">{Array.from(word).map(letter =>
      <span key={pos} style={{"--i": pos++} as CSSProperties}>{letter}</span>)}</span></span>)}</span>
  </p>
}

export function Hello() {
  const group=useRef<HTMLDivElement>(null)
  const mark=useRef<HTMLImageElement>(null)
  const ink=useRef<HTMLSpanElement>(null)
  const visible=useInView(group,{once:true,amount:.4})
  const reduced=usePrefersReducedMotion()
  useLayoutEffect(()=>{
    if (!visible || reduced) return
    const logo=mark.current!
    const text=ink.current!
    const ctx=gsap.context(()=>{
      const sweep={remaining:1}
      const paint=()=>{
        const x=sweep.remaining*(group.current!.clientWidth+6)
        gsap.set(logo,{x,xPercent:0,y:-3*Math.sin(Math.PI*sweep.remaining)})
        // The logo travels right to left. Expose only ink past its trailing edge.
        const covered=(logo.offsetLeft+x+logo.offsetWidth-text.offsetLeft)/text.offsetWidth
        text.style.setProperty("--wipe",Math.max(0,Math.min(1,covered))*100+"%")
      }
      paint()
      gsap.to(sweep,{remaining:0,duration:2.64,ease:helloEase,onUpdate:paint})
    },group)
    return ()=>{ctx.revert();text.style.removeProperty("--wipe")}
  },[visible,reduced])
  return <div className="hello-lockup" ref={group} aria-label="Hello">
    <img ref={mark} src="/hero-mark.png" alt="" />
    <span ref={ink} aria-hidden="true" className="hello-ink">({(visible || reduced) && <AppleHelloEnglishEffect speed={reduced ? 0 : .75}/>})</span>
  </div>
}
