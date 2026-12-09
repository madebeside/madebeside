import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react"
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion"
import { DitherHelixCarousel } from "@/components/ui/dither-helix-carousel"
import { ShinyButton } from "./ShinyButton"
import { SlideUpText } from "@/components/ui/slide-up-text"
import { StepStack } from "@/components/ui/step-stack"
import { CardDeal } from "@/components/ui/card-deal"
import { WarpGrid } from "@/components/ui/warp-grid"
import LogoCloudBlock from "@/components/ui/logo-cloud-3"
import { Rise, Hello, ReadText } from "./HomeMotion"

import { TextGradientScroll } from "@/components/ui/text-gradient-scroll"
import { SlidingNumber } from "@/components/ui/sliding-number"
import { ArrowLeft, ArrowRight } from "lucide-react"
import ArrowFillButton from "@/components/ui/arrow-fill-button"
import { Button, NeonLink } from "@/components/ui/neon-button"
import { ProjectFilm } from "./ProjectFilm"

const PrismSilkFooter = lazy(() => import("@/components/ui/prism-silk-footer"))

const photos = [
  ["/frames/1464822759023-fed622ff2c3b.webp","Mountain valley"], ["/frames/1507525428034-b723cf961d3e.webp","Open water"],
  ["/studio/falls.webp","Waterfall"], ["/studio/forest.webp","Pines beneath a granite cliff"], ["/studio/coast.webp","Coastal cliffs"],
  ["/frames/1473448912268-2022ce9509d8.webp","Forest river"], ["/frames/1509316785289-025f5b846b35.webp","Desert plateau"],
  ["/frames/1472396961693-142e6e269027.webp","Woodland"], ["/frames/1473116763249-2faaef81ccda.webp","Coastline"],
  ["/frames/1500530855697-b586d89ba3ee.webp","Open landscape"]
].map(([image,title])=>({image,title}))
const services = [
  ["Videography","video-camera","We plan the shoot, direct on set, and capture the footage your campaign needs."],
  ["Advertising","advertising","We shape campaign concepts, copy and visuals for ads across your chosen channels."],
  ["Editing","video-editing","We shape footage into a finished story with pacing, colour, and sound for each channel."],
  ["Strategy","content","We work with your team to define the audience, message, and plan behind each campaign."],
  ["Photography","photography","We photograph the people, places, and products that give your brand its own point of view."],
  ["Graphic Design","graphic-design","We design campaign graphics and brand materials for print, social, and digital channels."]
] as const
const steps = [
  ["First Conversation","We start with what you want to achieve."], ["Scope Check","We say no if it isn’t a fit."],
  ["Creative Direction","We agree on the story and how to tell it."], ["Production","We shoot, design, and edit the campaign."], ["Launch & Learn","We track the response and refine the work."]
]
const projectList=[
  ["Black & McDonald","linda-poster.webp","linda-preview.mp4"],["Altree Developments","altree-2.webp","altree-2.mp4"],
  ["Cravin Sim Golf","cravin-1.webp","cravin-1.mp4"],["St. Andrews","standrews-poster.webp","standrews-hero.mp4"]
]
const projectCaptions = ["Brand film", "Sounds of Luxury", "Indoor golf series", "Independent spec film"]
const projectPages = [null, "/portfolio/altree-developments/", "/portfolio/cravin-sim-golf/", "/portfolio/never-gets-old/"]
const projectItems = projectList.map(([title, poster, film], i) => ({
  title, src: "/work/" + poster, alt: "Film still from " + title,
  meta: projectCaptions[i], href: projectPages[i] ?? "/work/" + film,
}))
const excerpts = [
  "Made Beside can be an absolute game-changer for your brand.",
  "I observed them truly embed themselves naturally, as an extension of the client, bringing to life their client’s vision.",
  "As an EP, the most impressive detail was the fact that they observed a complicated ‘timeline’ with precision and came in UNDER!!!"
]
const serviceId = (i:number) => "service-"+services[i][0].toLowerCase().replace(/ /g,"-")
function Icon({ index }: { index:number }) {
  return <i aria-hidden="true" className="service-icon" style={{"--icon":`url("/studio/${services[index][1]}.webp")`} as CSSProperties}/>
}
function Projects({ close, initial }: { close:()=>void; initial:number }) {
  const dialog=useRef<HTMLDialogElement>(null)
  const [active,setActive]=useState(initial)
  useEffect(()=>{ const node=dialog.current!; node.showModal(); const overflow=document.body.style.overflow; document.body.style.overflow="hidden"; return ()=>{ node.close(); document.body.style.overflow=overflow } },[])
  const [name,poster,film]=projectList[active]
  return <dialog className="projects-dialog" ref={dialog} onClose={close} aria-labelledby="project-title" onClick={e=>{if(e.target===e.currentTarget) close()}}>
    <div><header><h2 id="project-title">{projectItems[active].href.startsWith("/portfolio/") ? <a href={projectItems[active].href} aria-label={"View "+name+" case study"}>{active===3 ? "Independent spec film" : "View case study"}</a> : "Projects"}</h2><button onClick={close} aria-label="Close projects">×</button></header>
    <ProjectFilm key={film} name={name} poster={poster} film={film}/>
    <div className="project-options">{projectList.map(([title],i)=><button key={title} aria-pressed={i===active} onClick={()=>setActive(i)}>{title}</button>)}</div></div>
  </dialog>
}
function Hero({ openProjects }: {openProjects:()=>void}) {
  const [menu,setMenu]=useState(false)
  const header=useRef<HTMLElement>(null)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if (!menu) return
    const outside=(event:PointerEvent)=>{if(!header.current?.contains(event.target as Node)) setMenu(false)}
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){setMenu(false);toggle.current?.focus()}}
    const desktop=matchMedia("(min-width:651px)")
    const resize=()=>{if(desktop.matches)setMenu(false)}
    document.addEventListener("pointerdown",outside)
    document.addEventListener("keydown",escape)
    desktop.addEventListener("change",resize)
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);desktop.removeEventListener("change",resize)}
  },[menu])
  return <section className="mb-hero" id="top">
    <header className="masthead" ref={header} onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node))setMenu(false)}}>
      <a href="#top" className="brand-lockup" aria-label="MadeBeside home"><img src="/hero-mark.png" alt=""/><img src="/studio/wordmark.webp" alt=""/></a>
      <button className="mobile-menu-toggle" type="button" aria-expanded={menu} aria-controls="main-navigation" ref={toggle} onClick={()=>setMenu(!menu)}>{menu?"Close":"Menu"}</button>
      <nav id="main-navigation" aria-label="Main navigation" data-open={menu}>
        <NeonLink href="#about" onClick={()=>setMenu(false)}>About</NeonLink>
        <Button onClick={()=>{if(menu)toggle.current?.focus();setMenu(false);openProjects()}}>Projects</Button>
        <NeonLink href="#services" onClick={()=>setMenu(false)}>Services</NeonLink>
      </nav>
      <ArrowFillButton btnText="Get started" href="mailto:hello@madebeside.com"/>
    </header>
    <h1><Rise lines={["The best things","are always"]}/><span className="sr-only">MadeBeside (you)</span></h1>
    <DitherHelixCarousel items={photos} rise={.92} className="photo-spiral"/>
    <div className="hero-sign" aria-hidden="true"><span className="hero-wordmask"><b>MadeBeside</b></span><small>(you)</small></div>
  </section>
}
function About() {
  const reduced=usePrefersReducedMotion()
  const go=(i:number)=>{ const el=document.getElementById(serviceId(i)); el?.focus({preventScroll:true}); el?.scrollIntoView({block:reduced?"center":"start",behavior:reduced?"instant":"smooth"}) }
  return <section className="about" id="about"><LogoCloudBlock/><Hello/>
    <TextGradientScroll as="h2" type="word" className="statement" text={"MadeBeside works right next to\nbrands, we build a clear voice to\nhelp communicate what matters."}/>
    <div className="pills">{[3,4,2,1,0,5].map(i=><ShinyButton key={i} label={services[i][0]} icon={<Icon index={i}/>} className="service-pill"
      fillColor={i%2?"#aa3700":"#3a1908"} accentColor="#ff720e" accentSoftColor="#ffbd86" onClick={()=>go(i)} />)}</div>
  </section>
}
const metrics = [
  { value:3, suffix:"", label:"Social films for Altree" },
  { value:3, suffix:"", label:"Social films for Cravin" },
  { value:1, suffix:"", label:"Independent golf spec film" }
]
function Testimonials() {
  const [index,setIndex]=useState(0)
  const change=(direction:number)=>setIndex(current=>(current+direction+excerpts.length)%excerpts.length)
  return <section className="testimonials" aria-labelledby="test-title"><h2 id="test-title"><Rise lines={["Testimonials"]}/></h2>
    <div className="proof-grid"><dl className="stats">{metrics.map(({value,suffix,label})=>
      <div key={label}><dt>{label}</dt><dd><SlidingNumber value={value} suffix={suffix}/></dd></div>)}</dl>
    <div className="quote-card"><div className="quote-toolbar">
      <button className="quote-index" onClick={()=>change(1)} aria-label={`Excerpt ${index+1} of ${excerpts.length}. Show next excerpt`}>0{index+1} / 03</button>

    </div>
    <div className="quote-body"><blockquote aria-live="polite"><ReadText key={index} text={"“"+excerpts[index]+"”"}/></blockquote><div className="quote-credit"><cite>Peter A Jaciw<small>Talent &amp; Executive Producer</small></cite>
      <div className="quote-arrows">
        <button onClick={()=>change(-1)} aria-label="Previous testimonial"><ArrowLeft aria-hidden="true"/></button>
        <button onClick={()=>change(1)} aria-label="Next testimonial"><ArrowRight aria-hidden="true"/></button>
      </div>
    </div></div></div></div>
  </section>
}
// Card strips share their parent's reveal progress, including the tinted copy.
function CardCopy({text}:{text:string}) {
  const words=text.split(" ")
  return <p className="card-copy" style={{"--words":words.length} as CSSProperties}>
    {words.map((word,i)=><span key={i} style={{"--i":i} as CSSProperties}>{word}{i<words.length-1?" ":""}</span>)}
  </p>
}
function StepFace({ index }: {index:number}) {
  const [name,copy]=steps[index]
  return <div className="step-face"><span className="step-number">0{index+1}</span><div className="step-copy"><h3>{name}</h3><CardCopy text={copy}/>
    <div className="step-ticks" aria-hidden="true">{steps.map((_,i)=><i key={i} className={i<=index?"on":""}/>)}</div></div></div>
}
const deck=steps.map(([name,copy],i)=>({label:`${i+1}. ${name}. ${copy}`,content:<StepFace index={i}/>}))
function Mission() {
  const reduced=usePrefersReducedMotion()
  return <section className="mission" id="mission">
    <div className="mission-backdrop" aria-hidden="true"><div className="mission-field"/></div>
    <div className="mission-intro"><span className="mission-label">Our Mission</span>
    <h2><SlideUpText split="characters" stagger={.03} inView>{"We create strategy\nthat actually performs."}</SlideUpText></h2></div>
    {reduced ? <div className="still-deck" tabIndex={0} role="region" aria-label="Our five process steps">{steps.map(([name],i)=><StepFace key={name} index={i}/>)}</div> :
    <StepStack className="process-deck" steps={deck} marquee="" length={3.4} tint="#ff971b" curl={110} bounce={0.5}/>}
  </section>
}
function ServiceFace({ index }: { index:number }) {
  const [title,,copy]=services[index]
  return <div className="service-face"><Icon index={index}/><h3>{title}</h3><CardCopy text={copy}/></div>
}
const serviceCards=services.map(([title,,copy],i)=>({id:serviceId(i),label:title+". "+copy,content:<ServiceFace index={i}/>}))
function Services() {
  const reduced=usePrefersReducedMotion()
  const heading=<TextGradientScroll as="h2" className="statement" text={"Actionable services that propel\nbrands to where they need to be."}/>
  return <section className="services" id="services" aria-label="Services">
    {reduced ? <>{heading}<div className="still-services">{serviceCards.map(card=>
      <article key={card.id} id={card.id} tabIndex={-1}>{card.content}</article>)}</div></> :
      <CardDeal cards={serviceCards} columns={3} tint="#e96723" aspect={.63} curl={100} headroom={.33} footroom={.09}
        className="service-deal"><div className="deal-heading">{heading}</div></CardDeal>}
  </section>
}
export function Homepage({initialYear = new Date().getFullYear()}: {initialYear?:number} = {}) {
  const [year,setYear]=useState(initialYear)
  useEffect(()=>setYear(new Date().getFullYear()),[])
  const [project,setProject]=useState<number|null>(null)
  return <>
    <main><Hero openProjects={()=>setProject(0)}/><About/><Testimonials/><Mission/><Services/>
      <section className="work-grid" id="projects" aria-labelledby="work-heading">
        <h2 id="work-heading">Projects</h2>
        <WarpGrid items={projectItems} onOpen={item=>setProject(projectItems.findIndex(project=>project.href===item.href))}/>
      </section>
    </main>
    {project !== null && project >= 0 && <Projects initial={project} close={()=>setProject(null)}/>}
    <Suspense fallback={<footer aria-label="Contact" style={{minHeight:760,padding:"5vw"}}><a href="mailto:hello@madebeside.com">hello@madebeside.com</a></footer>}>
    <PrismSilkFooter
      name="MadeBeside" brandHref="#top"
      logo={<img src="/hero-mark.png" alt="" width={30} height={30}/>}
      tagline="Toronto studio for film, photography and social content."
      preset="ember" fontFamily="Satoshi, Arial, sans-serif"
      palette={{paperTop:"#ffffff", paperLow:"#f4e6d9", glow:"#efbb97", ink:"#262626", muted:"#58473e",
        silk:["#de5214","#ff8143","#f6bf8c","#963507","#56250f"]}}
      grain={.32} grainSize={1.4}
      columns={[
        {title:"Studio", links:[{label:"About",href:"#about"},{label:"Projects",href:"#projects"},{label:"Testimonials",href:"#test-title"},{label:"Our mission",href:"#mission"}]},
        {title:"Services", links:[
          {label:"Videography",href:"/services/content-production/"},
          {label:"Campaign creative",href:"/services/campaign-creative-strategy/"},
          {label:"Ongoing content",href:"/services/ongoing-content/"},
          {label:"Strategy",href:"/services/campaign-creative-strategy/"},
          {label:"Photography",href:"/services/content-production/"},
          {label:"Social media management",href:"/services/social-media-management/"}
        ]},
        {title:"Contact", links:[{label:"hello@madebeside.com",href:"mailto:hello@madebeside.com"},{label:"647 928 6925",href:"tel:+16479286925"}]},
        {title:"Policies", links:["Privacy","Terms","Cookies","Refunds","Accessibility"].map(label=>({label,href:"/"+label.toLowerCase()+"/"}))}
      ]}
      socials={[]} credit={{label:"MadeBeside",href:"#top",heart:false}}
      copyright={`© ${year} MadeBeside. All rights reserved.`}
    />
    </Suspense>
  </>
}
