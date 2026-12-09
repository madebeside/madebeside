(() => {
  const sent = new Set()
  const codes = new Set(["boot", "render", "script", "promise", "video", "video-timeout", "gallery-image"])
  const hosted = ["madebeside.com", "www.madebeside.com"].includes(location.hostname)
  function report(code) {
    if (!hosted || !codes.has(code) || sent.has(code)) return
    sent.add(code)
    fetch("/_site/error", {
      method: "POST", body: code, keepalive: true,
      credentials: "omit", signal: AbortSignal.timeout(5000),
    }).catch(() => {})
  }
  window.addEventListener("madebeside:error", event => report(event.detail))
  window.addEventListener("unhandledrejection", () => report("promise"))
  window.addEventListener("error", event => {
    if (event.target instanceof HTMLScriptElement && !document.querySelector("#root main")) {
      const root = document.getElementById("root")
      if (root) root.innerHTML = '<p role="alert">The homepage could not load. <a href="/">Try again</a> or <a href="mailto:hello@madebeside.com">email the studio</a>.</p>'
      report("boot")
    } else if (event instanceof ErrorEvent) {
      report("script")
    }
  }, true)
})()
