import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

// Dev-only helper: lets a browser tab POST captured JSON (store data, measured styles)
// to /__capture?name=foo, which is written to .capture/foo.json. Used for the
// side-by-side comparison scripts in tools/. Never included in the production build.
function captureEndpoint() {
  const dir = path.resolve(__dirname, '.capture')
  return {
    name: 'capture-endpoint',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__capture', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Headers', 'content-type')
        res.setHeader('Access-Control-Allow-Private-Network', 'true')
        if (req.method === 'OPTIONS') return res.end()
        const name = new URL(req.url, 'http://x').searchParams.get('name') || 'capture'
        if (!/^[\w.-]+$/.test(name)) { res.statusCode = 400; return res.end('bad name') }
        let body = ''
        req.on('data', (c) => (body += c))
        req.on('end', () => {
          fs.mkdirSync(dir, { recursive: true })
          const file = path.join(dir, name + '.json')
          if (new URL(req.url, 'http://x').searchParams.get('merge') && fs.existsSync(file)) {
            body = JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), ...JSON.parse(body) })
          }
          fs.writeFileSync(file, body)
          res.end('saved ' + name)
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), captureEndpoint()],
  server: {
    port: 5180,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
