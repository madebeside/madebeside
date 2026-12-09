import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import vm from "node:vm"
import { checkDirect, checkLock, inspectFile } from "./check-release.mjs"
import { checkHomepage } from "./check-homepage.mjs"
import worker from "./cloudflare/worker.mjs"

const origin = "https://madebeside.com"
const endpoint = origin + "/_site/error"
const allow = { ERROR_LIMIT: { limit: async () => ({ success: true }) } }
function submit(body, extra = {}) {
  return worker.fetch(new Request(endpoint, {
    method: "POST", headers: { Origin: origin, "Content-Type": "text/plain", ...extra },
    body, duplex: "half",
  }), allow)
}

test("anonymous visitors can report public errors using only exact allowed codes", async () => {
  assert.equal((await submit("boot")).status, 204)
  for (const input of ["", "💬", "rენდer", "a\u0000b", "\uFEFFboot", " boot\n", "const sum = 1 + 2;", "<b>sample</b>"]) {
    assert.equal((await submit(input)).status, 400)
  }
  assert.equal((await submit("a".repeat(64))).status, 400)
  assert.equal((await submit("💬".repeat(17))).status, 413)
  assert.equal((await submit("boot", { Origin: "" })).status, 403)
  assert.equal((await submit("boot", { "Content-Length": "invalid" })).status, 400)
  assert.equal((await worker.fetch(new Request(origin + "/account"), allow)).status, 404)
})

test("streaming bodies are bounded regardless of the declared size", async () => {
  const stream = new ReadableStream({ start(controller) {
    controller.enqueue(new Uint8Array(32))
    controller.enqueue(new Uint8Array(33))
    controller.close()
  } })
  assert.equal((await submit(stream, { "Content-Length": "1" })).status, 413)
})

test("incomplete request bodies reach a deadline", async () => {
  let cancelled = false
  const stream = new ReadableStream({ cancel() { cancelled = true } })
  assert.equal((await submit(stream)).status, 408)
  assert.equal(cancelled, true)
})

test("browser sends only allowlisted categories, once per visit, without credentials", () => {
  const listeners = new Map()
  const sent = []
  vm.runInNewContext(readFileSync("public/site-status.js", "utf8"), {
    window: { addEventListener: (event, fn) => listeners.set(event, fn) },
    location: { hostname: "madebeside.com" }, AbortSignal,
    fetch: async (url, options) => { sent.push([url, options.body, options.credentials]) },
  })
  for (const detail of ["arbitrary visitor text", {}, "🔒", "video", "video"]) listeners.get("madebeside:error")({ detail })
  assert.deepEqual(sent, [["/_site/error", "video", "omit"]])
})

test("release checks reject private files, synthetic credential literals and untrusted package sources", () => {
  for (const file of ["public/.env.production", "dist/.dev.vars", "dist/.npmrc", "public/signing.pem"]) {
    assert.ok(inspectFile(file, "", true))
  }
  assert.ok(inspectFile("client.js", "api" + "Key = " + JSON.stringify("synthetic-fixture"), true))
  assert.throws(() => checkLock({ "node_modules/demo": { resolved: "https://example.com/demo.tgz" } }))
  assert.throws(() => checkDirect({ dependencies: { "unreviewed-package-fixture": "1.0.0" } }), /Unreviewed/)
})

test("uptime checks only follow redirects to an allowed origin, with a bounded HTML read", async () => {
  let requests = 0
  await assert.rejects(checkHomepage(origin, async () => {
    requests++
    return Response.redirect("https://example.com")
  }), /Unexpected homepage redirect/)
  assert.equal(requests, 1)
  const beyondLimit = " ".repeat(65536) + "<title>MadeBeside</title>"
  await assert.rejects(checkHomepage(origin, async () => new Response(beyondLimit, {
    headers: { "content-type": "text/html" },
  })), /missing/)
})
