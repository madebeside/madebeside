import { readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { build } from "vite"
import { pageMetadata } from "../../scripts/seo.mjs"

const site = new URL("../", import.meta.url)
const cache = new URL("../node_modules/.cache/madebeside-ssr/", import.meta.url)
await build({
  configFile: false, publicDir: false,
  plugins: [react()],
  resolve: {alias: {"@": fileURLToPath(site)}},
  build: {ssr: "prerender.tsx", outDir: fileURLToPath(cache), emptyOutDir: true,
    rolldownOptions: {output: {entryFileNames: "homepage.mjs", chunkFileNames: "[name]-[hash].mjs"}}},
})
const { renderHomepage } = await import(new URL("homepage.mjs", cache))
const file = new URL("dist/index.html", site)
const html = await readFile(file, "utf8")
const placeholder = /<div id="root"><p role="status">[^<]*<\/p><\/div>/
if (!placeholder.test(html)) throw new Error("Missing homepage render target")
const year = new Date().getFullYear()
const markup = await renderHomepage(year)
await writeFile(file, pageMetadata(html.replace(placeholder, () => '<div id="root" data-prerendered data-year="'+year+'">'+markup+'</div>'), "/"))
