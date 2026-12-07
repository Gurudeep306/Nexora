// For the release pipeline's update test (.github/workflows/desktop-apps.yml):
// serves a folder over HTTPS on 127.0.0.1, the way GitHub serves the
// "desktop" release, so an installed app can update itself from this build.
//   node desktop/scripts/update-server.mjs <folder> <cert.pem> <key.pem> [port]
import { createServer } from 'node:https'
import { createReadStream, readFileSync, statSync } from 'node:fs'
import { join, normalize, sep } from 'node:path'

const [dir, cert, key, port = '8443'] = process.argv.slice(2)
const root = normalize(dir) + sep

createServer({ cert: readFileSync(cert), key: readFileSync(key) }, (req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'https://127.0.0.1').pathname).replace(/^\/+/, '')
  const file = normalize(join(root, name))
  console.log(`${new Date().toISOString()} ${req.method} /${name}`)
  let size = -1
  try {
    if (file.startsWith(root)) size = statSync(file).isFile() ? statSync(file).size : -1
  } catch {}
  if (size < 0) {
    res.writeHead(404).end('not found')
    return
  }
  res.writeHead(200, { 'content-length': size, 'content-type': 'application/octet-stream' })
  createReadStream(file).pipe(res)
}).listen(Number(port), '127.0.0.1', () => console.log(`serving ${root} on https://127.0.0.1:${port}`))
