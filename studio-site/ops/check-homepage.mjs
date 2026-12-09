/** Follow the studio's www redirect and check for branded HTML within ten seconds. */
export async function checkHomepage(address, fetchPage = fetch) {
  let url = new URL(address)
  const allowed = new Set([url.origin])
  if (url.origin === "https://www.madebeside.com") allowed.add("https://madebeside.com")
  const signal = AbortSignal.timeout(10000)
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await fetchPage(url, { redirect: "manual", cache: "no-store", signal })
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      await response.body?.cancel()
      const location = response.headers.get("location")
      if (!location) throw new Error("Homepage redirect missing its destination")
      url = new URL(location, url)
      if (!allowed.has(url.origin) || url.username || url.password) throw new Error("Unexpected homepage redirect")
      continue
    }
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html") || !response.body) {
      await response.body?.cancel()
      throw new Error("Homepage returned HTTP " + response.status + " without a healthy HTML response")
    }
    const reader = response.body.getReader()
    const prefix = new Uint8Array(65536)
    let used = 0
    try {
      while (used < prefix.length) {
        const { done, value } = await reader.read()
        if (done) break
        const part = value.subarray(0, prefix.length - used)
        prefix.set(part, used)
        used += part.length
      }
    } finally {
      await reader.cancel()
      reader.releaseLock()
    }
    if (!/<title[^>]*>[^<]*made\s*beside[^<]*<\/title>/i.test(new TextDecoder().decode(prefix.subarray(0, used)))) {
      throw new Error("Response is missing the MadeBeside page title")
    }
    return url.href
  }
  throw new Error("Too many homepage redirects")
}
