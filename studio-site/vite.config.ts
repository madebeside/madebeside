import { defineConfig, type Connect } from 'vite'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
const policyPaths: Connect.NextHandleFunction = (req, res, next) => {
  const [path, query] = (req.url ?? '').split(/\?(.*)/s)
  const match = /^\/(privacy|terms|cookies|refunds|accessibility)(\/?)$/.exec(path)
  if (!match || !['GET', 'HEAD'].includes(req.method ?? '')) return next()
  const suffix = query === undefined ? '' : '?' + query
  if (!match[2]) {
    res.writeHead(308, { Location: path + '/' + suffix })
    return res.end()
  }
  req.url = path + 'index.html' + suffix
  next()
}
const notFound: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split('?')[0]
  if (path === '/' || path === '/index.html' || !['GET', 'HEAD'].includes(req.method ?? '')) return next()
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(req.method === 'HEAD' ? undefined : readFileSync(new URL('./public/404.html', import.meta.url)))
}

export default defineConfig({
  envPrefix: [],
  server: { fs: { deny: [
    '.dev.vars', '.dev.vars.*', '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
  ] } },
  appType: 'mpa',
  plugins: [react(), tailwind(), {
    name: 'static-not-found',
    configureServer(server) {
      server.middlewares.use(policyPaths)
      return () => { server.middlewares.use(notFound) }
    },
    configurePreviewServer(server) {
      server.middlewares.use(policyPaths)
      return () => { server.middlewares.use(notFound) }
    },
  }],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  build: { rolldownOptions: { output: { manualChunks: id =>
    /[\\/]node_modules[\\/]gsap[\\/]/.test(id) ? 'menu-motion' : undefined
  } } },
})
