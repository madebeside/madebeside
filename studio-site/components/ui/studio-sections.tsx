import { GlyphTide } from "./glyph-tide"
import { useLayoutEffect, useRef } from "react"
import { MotionConfig, useReducedMotion } from "motion/react"
import { Testimonial } from "./testimonial"

function StrategySpread() {
  const reduced = useReducedMotion()

  return <section className="strategy-spread" id="studio" aria-labelledby="agency-title">
    <GlyphTide className="strategy-glyphs" animate={!reduced} />
    <div className="agency-spread">
      <div className="agency-label"><img src="/hero-mark.png" alt="" />Made Beside</div>
      <p className="agency-descriptor">Full-stack marketing agency</p>
      <h2 id="agency-title" className="agency-title">
        <span>The <i>whole</i></span>{" "}<span>campaign.</span>
      </h2>
      <img className="agency-photo agency-portrait" src="/work/strategy-portrait.jpg"
        alt="Black-and-white studio portrait of a woman looking over her shoulder" />
      <img className="agency-photo agency-detail" src="/work/cravin-wide.webp"
        alt="A golf club poised behind the ball at Cravin Sim Golf" />
      <p className="agency-intro">One Made Beside team <em>plans, produces, and runs</em> your campaign. We start with your goals and audience, then shape the message, choose the channels, and build your content calendar.</p>
      <div className="agency-note agency-production">
        <h3>From script to final cut</h3>
        <p>We turn the plan into scripts and shot lists, direct the shoot, and edit the footage for each channel. We write the captions, emails, and ad copy that go with it.</p>
      </div>
      <div className="agency-note agency-campaigns">
        <h3>At launch &amp; after</h3>
        <p>We publish the posts, send the emails, and run your paid ads. Once they’re live, we track results, adjust the creative and ad spend, and use what we learn to plan the next round.</p>
      </div>
    </div>
  </section>
}

export function StudioSections() {
  const stack = useRef<HTMLDivElement>(null)
  // A tall panel pins only after its last line has scrolled into view.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const panel = entry.target as HTMLElement
        panel.style.setProperty("--panel-height", panel.offsetHeight + "px")
      }
    })
    for (const panel of stack.current!.children) observer.observe(panel)
    return () => observer.disconnect()
  }, [])
  return <MotionConfig reducedMotion="user">
    <div ref={stack} className="studio-stack">
      <StrategySpread />
      <section id="reviews" className="studio-review" aria-label="Client perspective">
        <Testimonial />
      </section>
    </div>
  </MotionConfig>
}
