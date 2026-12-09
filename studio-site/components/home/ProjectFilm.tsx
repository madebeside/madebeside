import { useEffect, useRef, useState } from "react"

export function ProjectFilm({ name, film, poster }: { name: string; film: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const [attempt, setAttempt] = useState(0)
  function fail(reason: string) {
    window.dispatchEvent(new CustomEvent("madebeside:error", { detail: reason === "timed out" ? "video-timeout" : "video" }))
    console.error("MadeBeside project video:", film, reason)
    setState("failed")
  }
  useEffect(() => {
    if (state !== "loading") return
    const timer = window.setTimeout(() => fail("timed out"), 15000)
    return () => window.clearTimeout(timer)
  }, [state, attempt, film])
  return <div className="project-player">
    <video key={attempt} ref={video} src={"/work/"+film} poster={"/work/"+poster}
      controls playsInline preload="metadata" aria-label={name}
      onLoadedMetadata={()=>setState("ready")} onPlaying={()=>setState("ready")}
      onCanPlay={()=>setState("ready")} onWaiting={()=>setState("loading")}
      onError={()=>fail("media error " + (video.current?.error?.code ?? "unknown"))}/>
    {state === "loading" && <p role="status">Loading film…</p>}
    {state === "failed" && <p role="alert">This film couldn’t load. <button onClick={()=>{
      setState("loading"); setAttempt(value=>value+1)
    }}>Try again</button></p>}
  </div>
}
