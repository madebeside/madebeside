import assert from "node:assert/strict"
import test from "node:test"
import worker from "./cloudflare/worker.mjs"
import { checkHomepage } from "./check-homepage.mjs"

const origin = "https://madebeside.com"
const endpoint = origin + "/_site/error"
const allow = { ERROR_LIMIT: { limit: async () => ({ success: true }) } }
const post = (body, extra = {}) => new Request(endpoint, {
  method: "POST", body, headers: { Origin: origin, "Content-Type": "text/plain", ...extra },
})

test("collector accepts fixed codes and rejects unsupported requests", async () => {
  for (const [req, expected] of [
    [post("render"), 204],
    [post("arbitrary input"), 400],
    [post("a".repeat(65)), 413],
    [post("boot", { Origin: "https://example.com" }), 403],
    [post("boot", { "Content-Type": "application/json" }), 415],
    [new Request(endpoint), 405],
    [new Request(origin + "/unrelated"), 404],
  ]) assert.equal((await worker.fetch(req, allow)).status, expected)
})

test("collector throttles and fails closed if the limiter is unavailable", async () => {
  const limited = { ERROR_LIMIT: { limit: async () => ({ success: false }) } }
  const response = await worker.fetch(post("boot"), limited)
  assert.equal(response.status, 429)
  assert.equal(response.headers.get("retry-after"), "60")
  assert.equal((await worker.fetch(post("boot"), {})).status, 503)
})

test("monitor verifies branded HTML and propagates timeout and HTTP errors", async () => {
  const page = body => async () => new Response(body, { headers: { "content-type": "text/html" } })
  await checkHomepage(origin, page("<title>Made Beside | Work</title>"))
  await assert.rejects(checkHomepage(origin, page("<title>Parking page</title>")), /title/)
  await assert.rejects(checkHomepage(origin, async () => new Response(null, { status: 503 })), /503/)
  await assert.rejects(checkHomepage(origin, async (_url, { signal }) => {
    assert(signal instanceof AbortSignal)
    throw new DOMException("Timed out", "TimeoutError")
  }), { name: "TimeoutError" })
})
