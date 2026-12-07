// Checks an installed, running NexoraGuru app from the outside, on its own
// address (http://127.0.0.1:47821), against the real NexoraGuru server.
// Run by .github/workflows/desktop-apps.yml on a Mac and on Windows after
// installing the app:
//
//   node desktop/scripts/smoke.mjs <the app's built-in site folder>
//
// Every line printed is one check; any failure ends with exit code 1.
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.APP_URL || 'http://127.0.0.1:47821'
const siteDir = process.argv[2]
let failed = 0

function check(ok, what, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failed++
}

async function get(p, init = {}) {
  const r = await fetch(BASE + p, { redirect: 'manual', signal: AbortSignal.timeout(20_000), ...init })
  const body = Buffer.from(await r.arrayBuffer())
  return { status: r.status, type: r.headers.get('content-type') || '', body, text: body.toString('utf8') }
}

// 1. The start page: the site's current page, or its private-mode screen.
// Asked the way the window asks for a page (the server shows its private-mode
// screen only to requests that want a web page).
const home = await get('/', { headers: { Accept: 'text/html,application/xhtml+xml' } })
check([200, 403].includes(home.status) && home.type.startsWith('text/html') && home.text.includes('NexoraGuru'), 'the start page opens', `HTTP ${home.status}`)
check(home.status !== 502, 'the app reaches the NexoraGuru server')
if (home.text.includes('/assets/')) {
  check(home.text.includes('name="nexora-build"') && home.text.includes('/__nexora-app/app.js'), 'the app adds its update helper to the page')
}

// 2. Files built into the app: a real script from its own site folder.
if (siteDir) {
  const assets = fs.readdirSync(path.join(siteDir, 'assets')).filter((f) => f.endsWith('.js'))
  check(assets.length > 50, 'the app carries the site', `${assets.length} scripts`)
  const one = assets[0]
  const a = await get(`/assets/${one}`)
  const same = a.body.equals(fs.readFileSync(path.join(siteDir, 'assets', one)))
  check(a.status === 200 && /javascript/.test(a.type) && same, 'a built-in script is served unchanged', one)
  const fig = fs.existsSync(path.join(siteDir, 'gate-fig'))
  check(fig, 'the GATE figures are inside the app')
}

// 3. The app's own helpers.
const js = await get('/__nexora-app/app.js')
check(js.status === 200 && js.text.includes('__NEXORA_APP__'), 'the update helper script is served')
const ver = await get('/__nexora-app/version')
let build = null
try {
  build = JSON.parse(ver.text).build
} catch {}
check(ver.status === 200 && ver.type.includes('json'), 'the new-version check answers', build ? `site version ${build}` : 'no version while the site is private')

// 4. Data goes to the real server (signed out here, so any answer but "can't reach").
const api = await get('/api/auth/status')
check(api.status !== 502 && api.type.includes('json'), 'the sign-in check reaches the server', `HTTP ${api.status}`)
const sock = await get('/socket.io/?EIO=4&transport=polling')
check(sock.status !== 502, 'the live connection (messages, calls) reaches the server', `HTTP ${sock.status}`)

// 5. The guard: another website can't use the app's sign-in.
const foreign = await get('/api/auth/status', { headers: { Origin: 'https://evil.example' } })
check(foreign.status === 403, 'a request from another website is refused', `HTTP ${foreign.status}`)
const cross = await get('/api/auth/status', { headers: { 'Sec-Fetch-Site': 'cross-site' } })
check(cross.status === 403, 'a cross-site request is refused', `HTTP ${cross.status}`)

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed')
process.exit(failed ? 1 : 0)
