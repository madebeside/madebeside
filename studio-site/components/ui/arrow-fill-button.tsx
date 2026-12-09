// Arrow fill interaction from Hyperiux Vault.
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react"
import { ArrowRight } from "lucide-react"

type Props = ComponentPropsWithoutRef<"a"> & { btnText: string }
export default function ArrowFillButton({btnText, href, className="", ...props}:Props) {
  const [pressed,setPressed] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(()=>()=>window.clearTimeout(timer.current),[])
  function release() {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(()=>setPressed(false),450)
  }
  return <a {...props} href={href} data-pressed={pressed} className={`arrow-fill ${className}`}
    onPointerDown={e=>{ props.onPointerDown?.(e); if(e.pointerType!=="mouse"){clearTimeout(timer.current); setPressed(true)} }}
    onPointerUp={e=>{props.onPointerUp?.(e); release()}} onPointerCancel={e=>{props.onPointerCancel?.(e);release()}}>
    <span className="arrow-copy">{btnText}</span><span className="arrow-flood" aria-hidden="true"/>
    <span className="arrow-copy arrow-copy-filled" aria-hidden="true">{btnText}</span>
    <span className="arrow-circle" aria-hidden="true"><ArrowRight/><ArrowRight/></span>
  </a>
}
