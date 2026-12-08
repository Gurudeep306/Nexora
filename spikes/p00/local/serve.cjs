// Static server for the spikes: serves <file>.br with Content-Encoding: br when the
// browser accepts it (as the real site's server does), and the right types.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib')
const root = process.argv[2], port = +process.argv[3]
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.data': 'application/octet-stream', '.json': 'application/json', '.css': 'text/css' }
const cache = new Map()
http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]))
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end() }
  const type = TYPES[path.extname(p)] || 'application/octet-stream'
  const br = /\bbr\b/.test(req.headers['accept-encoding'] || '')
  let body = fs.readFileSync(p)
  const h = { 'content-type': type, 'cache-control': 'no-store' }
  if (br) {
    if (!cache.has(p)) cache.set(p, zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }))
    body = cache.get(p); h['content-encoding'] = 'br'
  }
  h['content-length'] = body.length
  res.writeHead(200, h); res.end(body)
}).listen(port, () => console.log('serving', root, port))
