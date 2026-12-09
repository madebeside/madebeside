import { checkHomepage } from "../check-homepage.mjs"

const events = new Set(["boot", "render", "script", "promise", "video", "video-timeout", "gallery-image"])
const origins = new Set(["https://madebeside.com", "https://www.madebeside.com"])

// Only fixed event codes go into Workers Logs. No messages, form values or URLs.
async function receiveError(request, env) {
  if (new URL(request.url).pathname !== "/_site/error") return new Response(null, { status: 404 })
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } })
  const origin = request.headers.get("origin")
  if (!origins.has(origin) || origin !== new URL(request.url).origin) return new Response(null, { status: 403 })
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "text/plain") return new Response(null, { status: 415 })
  const { success } = await env.ERROR_LIMIT.limit({ key: request.headers.get("cf-connecting-ip") || "unknown" })
  if (!success) return new Response(null, { status: 429, headers: { "Retry-After": "60" } })
  const declared = request.headers.get("content-length")
  if (declared !== null && !/^\d+$/.test(declared)) return new Response(null, { status: 400 })
  if (Number(declared) > 64) return new Response(null, { status: 413 })
  const reader = request.body?.getReader()
  if (!reader) return new Response(null, { status: 400 })
  const buffer = new Uint8Array(64)
  let length = 0
  let timedOut = false
  const deadline = setTimeout(() => {
    timedOut = true
    reader.cancel().catch(() => {})
  }, 5000)
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (timedOut) return new Response(null, { status: 408 })
      if (done) break
      if (length + value.length > buffer.length) {
        reader.cancel().catch(() => {})
        return new Response(null, { status: 413 })
      }
      buffer.set(value, length)
      length += value.length
    }
  } finally {
    clearTimeout(deadline)
    reader.releaseLock()
  }
  // Preserve any leading BOM so only the exact ASCII event name is accepted.
  const code = new TextDecoder("utf-8", { ignoreBOM: true }).decode(buffer.subarray(0, length))
  if (!events.has(code)) return new Response(null, { status: 400 })
  console.error({ event: "client-error", code })
  return new Response(null, { status: 204 })
}

export default {
  async fetch(request, env) {
    try {
      return await receiveError(request, env)
    } catch {
      console.error({ event: "error-collector-unavailable" })
      return new Response(null, { status: 503 })
    }
  },
  async scheduled() {
    try {
      await checkHomepage("https://www.madebeside.com/")
    } catch (error) {
      console.error({ event: "uptime-failure", reason: error.message })
      throw error
    }
  },
}
