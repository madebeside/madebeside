import { Component, type ErrorInfo, type ReactNode } from "react"

export class SiteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: Error, info: ErrorInfo) {
    window.dispatchEvent(new CustomEvent("madebeside:error", { detail: "render" }))
    console.error("MadeBeside rendering error", error, info.componentStack)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="site-error"><h1>We couldn’t load this page.</h1>
      <p><a href="/">Reload the homepage</a> or <a href="mailto:hello@madebeside.com">email the studio</a>.</p>
    </main>
  }
}
