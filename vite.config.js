import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En tu computadora no está Netlify: esto guarda las cartas de prueba en la carpeta .netlify.
const cartasLocales = () => {
  const montar = async server => {
    const { setEnvironmentContext } = await import('@netlify/blobs')
    const { BlobsServer } = await import('@netlify/blobs/server')
    const token = 'local', almacen = new BlobsServer({ directory: '.netlify/cartas', token })
    const { port } = await almacen.start(), url = `http://localhost:${port}`
    setEnvironmentContext({ edgeURL: url, uncachedEdgeURL: url, siteID: 'local', deployID: 'local', token })
    server.httpServer?.once('close', () => almacen.stop())
    const crear = (await import('./netlify/functions/crear-carta.mjs')).default, leer = (await import('./netlify/functions/leer-carta.mjs')).default
    server.middlewares.use('/api/cartas', async (req, res) => {
      try {
        const partes = []; for await (const p of req) partes.push(p)
        const r = await (req.method === 'POST' ? crear : leer)(new Request(`http://${req.headers.host}${req.originalUrl}`, { method: req.method, headers: req.headers, body: req.method === 'POST' ? Buffer.concat(partes) : undefined }))
        res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()))
      } catch (e) { console.error(e); res.writeHead(500); res.end() }
    })
  }
  return { name: 'cartas-locales', configureServer: montar, configurePreviewServer: montar }
}

export default defineConfig({ base: './', plugins: [react(), cartasLocales()], build: { assetsInlineLimit: 0 } })
