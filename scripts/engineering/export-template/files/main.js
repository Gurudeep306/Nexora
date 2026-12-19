// Runs this project with Node: the pages in public/ and the server in server.js.
// Exported from How Software Works (NexoraGuru). `npm start`, then open http://localhost:3000
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { __dispatch } from './nexora-server.js'
import './server.js'

const here = fileURLToPath(new URL('.', import.meta.url))
const PUBLIC = join(here, 'public')
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' }

/** a file in public/ for this path ("/" is index.html), or null */
async function publicFile(path) {
  const clean = normalize(decodeURIComponent(path)).replace(/^([/\\])+/, '').replace(/[/\\]+$/, '')
  if (clean.startsWith('..')) return null
  for (const candidate of [clean || 'index.html', join(clean, 'index.html')]) {
    try {
      return { body: await readFile(join(PUBLIC, candidate)), type: TYPES[extname(candidate)] ?? 'application/octet-stream' }
    } catch {
      // try the next one
    }
  }
  return null
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const body = Buffer.concat(chunks)
    const path = req.url.split('?')[0]
    if (req.method === 'GET' || req.method === 'HEAD') {
      const file = await publicFile(path)
      if (file) {
        res.writeHead(200, { 'Content-Type': file.type, 'Content-Length': file.body.length })
        return res.end(req.method === 'HEAD' ? undefined : file.body)
      }
    }
    const headers = []
    for (let i = 0; i < req.rawHeaders.length; i += 2) headers.push([req.rawHeaders[i], req.rawHeaders[i + 1]])
    const out = await __dispatch({ method: req.method, url: req.url, headers, body: body.toString('base64') })
    res.statusCode = out.status
    for (const [n, v] of out.headers) res.appendHeader(n, v)
    res.end(Buffer.from(out.body, 'base64'))
  })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT ?? 3000)
  createServer().listen(port, () => console.log(`Running on http://localhost:${port}`))
}
