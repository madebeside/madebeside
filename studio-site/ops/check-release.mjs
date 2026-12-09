import { readdirSync, readFileSync } from "node:fs"
import { basename, extname, join } from "node:path"
import { pathToFileURL } from "node:url"

const credentialFile = /^(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|\.npmrc|\.netrc|\.git|id_(?:rsa|ed25519|ecdsa)|credentials\.json)$|\.(?:pem|key|p12|pfx)$/i
const credentialPatterns = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,}|npm_[A-Za-z0-9]{36,}|sk_(?:live|test)_[A-Za-z0-9]{16,}|sk-(?:proj-)?[A-Za-z0-9_-]{32,})\b/,
  /(?:["']?(?:[\w-]*[_-])?(?:api[_-]?key|access[_-]?token|password|client[_-]?secret|private[_-]?key|auth[_-]?token)["']?\s*[:=]\s*["'])[^"'\s]{8,}["']/i,
  /(?:postgres(?:ql)?|mongodb(?:\+srv)?|mysql|redis):\/\/[^\/\s:@]+:[^\/\s@]+@/i,
]
const binaryMedia = new Set([".jpg", ".jpeg", ".png", ".webp", ".mp4", ".ico", ".otf", ".woff", ".woff2"])
const trusted = JSON.parse(readFileSync(new URL("./trusted-packages.json", import.meta.url), "utf8"))

export function checkDirect(manifest) {
  for (const name of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies })) {
    if (!Object.hasOwn(trusted, name)) throw new Error("Unreviewed direct dependency: " + name)
  }
}

export function inspectFile(path, content, publishable) {
  if (publishable && credentialFile.test(basename(path))) return "private file in the publish directory"
  if (credentialPatterns.some(pattern => pattern.test(content))) return "possible embedded credential"
}

export function checkLock(packages) {
  for (const [location, entry] of Object.entries(packages)) {
    if (!location) continue
    // Bundled dependencies are covered by their enclosing package's digest.
    if (entry.inBundle && !entry.resolved && location.includes("/node_modules/")) {
      const parent = location.slice(0, location.lastIndexOf("/node_modules/"))
      if (parent !== location && packages[parent]?.integrity) continue
    }
    const name = location.split("node_modules/").at(-1)
    const tarball = "https://registry.npmjs.org/" + name + "/-/" + name.split("/").at(-1) + "-" + entry.version + ".tgz"
    if (entry.resolved !== tarball || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(entry.integrity || "")) {
      throw new Error("Unverified dependency source or digest at " + location)
    }
  }
}

function scan(path, publishable) {
  let count = 0
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const file = join(path, entry.name)
    if (!publishable && entry.name === ".wrangler") continue
    if (!publishable && /^\.dev\.vars(?:\.|$)|^\.env(?:\.|$)/.test(entry.name)) continue
    if (entry.isSymbolicLink() || (publishable && credentialFile.test(entry.name))) {
      throw new Error("Review file before publication: " + file)
    }
    if (entry.isDirectory()) count += scan(file, publishable)
    else if (entry.isFile() && !binaryMedia.has(extname(entry.name).toLowerCase())) {
      const issue = inspectFile(file, readFileSync(file, "utf8"), publishable)
      if (issue) throw new Error(issue + " in " + file)
      count++
    }
  }
  return count
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkDirect(JSON.parse(readFileSync("package.json", "utf8")))
  checkLock(JSON.parse(readFileSync("package-lock.json", "utf8")).packages)
  const release = process.argv.includes("--dist")
  const paths = release ? ["dist"] : ["public", "components", "lib", "ops"]
  let count = 0
  for (const path of paths) count += scan(path, release || path === "public")
  if (!release) {
    for (const entry of readdirSync(".", { withFileTypes: true })) {
      if (!entry.isFile() || !(entry.name === ".npmrc" || /\.(?:[cm]?[jt]sx?|json|html|css)$/i.test(entry.name))) continue
      if (inspectFile(entry.name, readFileSync(entry.name, "utf8"), false)) throw new Error("Possible credential in " + entry.name)
      count++
    }
  }
  console.log("Checked locked dependency sources and scanned " + count + " text files. No credential patterns found.")
}
