"use client"
import { MenuGlyphs } from "./menu-glyphs"
import { ButtonSurface } from "./gradient-background"
import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { CustomEase } from "gsap/CustomEase"
import { useReducedMotion } from "motion/react"

gsap.registerPlugin(CustomEase)
const ease = CustomEase.create("sterlingGate", "0.65,0.01,0.05,0.99")
const links = [
  ["About us","#studio"], ["How we work","#approach"], ["Client perspective","#reviews"],
  ["Watch film","#film"], ["Contact us","mailto:hello@madebeside.com"]
] as const

function playLetterFlip(link: HTMLAnchorElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  if (link.getAnimations({ subtree: true }).some(animation => animation.id === "menu-letter-flip")) return

  const letters = link.querySelectorAll(".flip-cell")
  letters.forEach((cell, index) => {
    cell.animate({ transform: ["rotateX(0deg)", "rotateX(90deg)"] }, {
      id: "menu-letter-flip",
      delay: index * 26,
      duration: 380,
      easing: "cubic-bezier(.32,.12,.28,1)",
    })
  })
}

export function SterlingGateNavigation({onPlay}: {onPlay:()=>void}) {
  const [open,setOpen]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  const exit=useRef<gsap.core.Timeline|null>(null)
  const reduced=useReducedMotion()
  useLayoutEffect(()=>{
    if(!open) return
    const el=dialog.current!
    el.showModal()
    const oldOverflow=document.body.style.overflow
    document.body.style.overflow="hidden"
    const ctx=gsap.context(()=>{
      if(reduced) return
      gsap.timeline({defaults:{ease}})
        .from(".gate-scrim",{opacity:0,duration:.45},0)
        .from(".backdrop-layer",{xPercent:101,stagger:.12,duration:.575},0)
        .from(".gate-field",{clipPath:"inset(0 0 0 100%)",duration:.575},.24)
        .from(".gate-link",{yPercent:140,rotation:10,stagger:.05,duration:.66},.35)
        .from(".gate-close",{opacity:0,y:8,duration:.35},.42)
    },el)
    return ()=>{exit.current?.kill();exit.current=null;ctx.revert();document.body.style.overflow=oldOverflow}
  },[open,reduced])
  function close(after?:()=>void) {
    if(exit.current?.isActive()) return
    const el=dialog.current!
    function finish() {
      el.close();setOpen(false);trigger.current?.focus({preventScroll:true})
      if(after) requestAnimationFrame(after)
    }
    if(reduced){finish();return}
    exit.current=gsap.timeline({defaults:{ease,duration:.45},onComplete:finish})
      .to(el.querySelector(".gate-content"),{xPercent:105},0)
      .to(el.querySelector(".gate-scrim"),{opacity:0},0)
  }
  return <>
    <button ref={trigger} className="gate-toggle" aria-haspopup="dialog" aria-expanded={open} aria-controls="site-menu" onClick={()=>setOpen(true)}>
      <ButtonSurface /><span aria-hidden>+</span> Menu
    </button>
    {open && <dialog id="site-menu" aria-label="Site navigation" ref={dialog} className="gate-dialog" onCancel={e=>{e.preventDefault();close()}}>
      <div className="gate-scrim" onClick={()=>close()} />
      <div className="gate-content">
        <div className="backdrop-layer first"/><div className="backdrop-layer second"/><div className="backdrop-layer final"/>
        <div className="gate-field">
          <MenuGlyphs />
          <button autoFocus className="gate-close" onClick={()=>close()}><ButtonSurface /><span aria-hidden>+</span> Close</button>
          <nav aria-label="Main navigation"><ul>
            {links.map(([label,href])=><li key={href}>
              <a className="gate-link" href={href} aria-label={label}
                onPointerEnter={e => { if (e.pointerType !== "touch") playLetterFlip(e.currentTarget) }}
                onFocus={e => { if (e.currentTarget.matches(":focus-visible")) playLetterFlip(e.currentTarget) }}
                onClick={e=>{
                  if(href.startsWith("mailto:")){close();return}
                  e.preventDefault()
                  close(()=>{if(href==="#film"){onPlay();return}
                    location.hash=href
                    const target=document.getElementById(href.slice(1))
                    if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView()}
                  })
                }}><span aria-hidden="true">{label.split(" ").map((word, wordIndex) => {
                  return <span key={wordIndex}>{wordIndex > 0 && " "}<span className="flip-word">
                    {Array.from(word, (letter, index) => <span className="flip-cell" key={index}>
                      <span>{letter}</span><span>{letter}</span>
                    </span>)}
                  </span></span>
                })}</span></a>
            </li>)}
          </ul></nav>
        </div>
      </div>
    </dialog>}
  </>
}
export { SterlingGateNavigation as Component }

