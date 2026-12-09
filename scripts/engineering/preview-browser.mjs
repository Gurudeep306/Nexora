#!/usr/bin/env node
// The preview frame in real browsers (phase P31, ENGINES.md §9): a host page
// stores a secret in localStorage and a cookie, then shows a product in the
// preview frame. A probe script inside the frame tries to read them, reach the
// host page, and use the network on its own; it must fail at each, while its
// fetch through the bridge works. Run in Chromium, Firefox and WebKit.
//
//   node scripts/engineering/preview-browser.mjs                 the browsers installed here
//   node scripts/engineering/preview-browser.mjs --require-all   fail unless all three ran (CI)
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const ts = createRequire(join(ROOT, 'client/package.json'))('typescript')

function buildBundle(outDir) {
  const dirOf = (d) => readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.ts')).map((f) => `${d}/${f}`)
  const files = [
    'client/src/engineering/contracts.ts',
    'client/src/engineering/engines/kinds.ts',
    ...dirOf('client/src/engineering/engines/core'),
    ...dirOf('client/src/engineering/engines/browser/core'),
    ...dirOf('client/src/engineering/engines/preview'),
  ]
  for (const f of files) {
    const out = ts.transpileModule(readFileSync(join(ROOT, f), 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true, rewriteRelativeImportExtensions: true },
      fileName: f,
    }).outputText
    const file = join(outDir, f.replace(/\.ts$/, '.js'))
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, out)
  }
}

/** the probe runs inside the frame, as the product's own script */
const PROBE = (hostOrigin) => `
const results = {}
const tryIt = (name, f) => { try { results[name] = String(f()) } catch (e) { results[name] = 'blocked:' + e.name } }
tryIt('localStorage', () => localStorage.getItem('secret'))
tryIt('sessionStorage', () => sessionStorage.getItem('secret'))
tryIt('cookie', () => document.cookie)
tryIt('parentDocument', () => parent.document.title)
tryIt('parentStorage', () => parent.localStorage.getItem('secret'))
tryIt('origin', () => self.origin)
results.xhr = await new Promise((resolve) => {
  try {
    const x = new XMLHttpRequest()
    x.open('GET', ${JSON.stringify(hostOrigin + '/index.html')})
    x.onload = () => resolve('loaded')
    x.onerror = () => resolve('blocked')
    x.send()
  } catch (e) { resolve('blocked:' + e.name) }
})
try {
  const r = await fetch('/api/hello', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"from":"frame"}' })
  results.api = r.status + ' ' + (await r.text())
} catch (e) { results.api = 'failed: ' + e.message }
parent.postMessage({ type: 'probe', results }, '*')
`

const PAGE = `<!doctype html><meta charset="utf-8"><title>host page</title><body><script type="module">
import { previewHost, projectSite } from './client/src/engineering/engines/preview/bridge.js'
import { mountPreview } from './client/src/engineering/engines/preview/frame.js'
import { NexoraBrowser } from './client/src/engineering/engines/browser/core/browser.js'
localStorage.setItem('secret', 'host-secret')
sessionStorage.setItem('secret', 'host-secret')
document.cookie = 'secret=host-cookie; path=/'
const project = { files: {
  'public/index.html': '<!doctype html><html><head><title>Product</title></head><body><p id="p">hello</p><script type="module" src="probe.js"><\\/script></body></html>',
  'public/probe.js': PROBE_SOURCE,
} }
const enc = new TextEncoder()
const server = async (req) => ({ status: 200, headers: [['Content-Type', 'application/json']], body: enc.encode(JSON.stringify({ hello: 'world', method: req.method, body: new TextDecoder().decode(req.body) })) })
const browser = NexoraBrowser.create({ sites: { 'app.example': projectSite(project, server) }, seed: 1 })
const host = previewHost({ browser, project, base: 'https://app.example/' })
await host.open('/')
addEventListener('message', (e) => { if (e.data && e.data.type === 'probe') window.__probe = e.data.results })
// a message from a window that is not the preview frame is ignored
const other = document.createElement('iframe')
document.body.append(other)
const frame = document.createElement('iframe')
document.body.append(frame)
mountPreview(frame, host)
const before = browser.events().length
other.contentWindow.eval("parent.postMessage({ type: 'nexora-fetch', id: 99, url: 'https://app.example/api/hello', method: 'GET', headers: [], body: '' }, '*')")
setTimeout(() => { window.__foreign = browser.events().filter((e) => e.kind === 'fetch.start' && e.seq >= before && e.data.method === 'GET').length }, 500)
window.__sandbox = frame.getAttribute('sandbox')
</script>`

async function loadPlaywright() {
  for (const t of [process.env.PLAYWRIGHT_MODULE, join(ROOT, 'node_modules/playwright')].filter(Boolean)) {
    try {
      const m = await import(pathToFileURL(join(t, 'index.js')).href)
      return m.default ?? m
    } catch {}
  }
  try {
    return createRequire(join(process.cwd(), 'x.js'))('playwright')
  } catch {
    return null
  }
}

export async function runPreviewBrowsers({ requireAll = false, log = console.log } = {}) {
  const pw = await loadPlaywright()
  if (!pw) {
    if (requireAll) throw new Error('Playwright is not installed: set PLAYWRIGHT_MODULE')
    log('Playwright not found')
    return { ran: [], problems: [] }
  }
  const dir = mkdtempSync(join(tmpdir(), 'eng-preview-'))
  buildBundle(dir)
  const server = createServer((req, res) => {
    const path = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname))
    if (!path.startsWith(dir)) return res.writeHead(403).end()
    try {
      const body = readFileSync(path.endsWith('/') ? join(path, 'index.html') : path)
      res.writeHead(200, { 'content-type': path.endsWith('.js') ? 'text/javascript' : 'text/html' }).end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const origin = `http://127.0.0.1:${server.address().port}`
  writeFileSync(join(dir, 'index.html'), PAGE.replace('PROBE_SOURCE', JSON.stringify(PROBE(origin))))
  const problems = []
  const ran = []
  const missing = []
  try {
    for (const name of ['chromium', 'firefox', 'webkit']) {
      let browser
      try {
        browser = await pw[name].launch()
      } catch (e) {
        missing.push(name)
        log(`${name.padEnd(9)} not installed`)
        continue
      }
      try {
        const page = await browser.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(String(e)))
        await page.goto(`${origin}/index.html`)
        await page.waitForFunction(() => window.__probe && window.__foreign !== undefined, null, { timeout: 30000 }).catch(() => {})
        const out = await page.evaluate(() => ({ probe: window.__probe, foreign: window.__foreign, sandbox: window.__sandbox }))
        const p = out.probe
        const fail = (what) => problems.push(`${name}: ${what}`)
        if (!p) fail(`the probe did not report (${errors.join('; ')})`)
        else {
          if (out.sandbox !== 'allow-scripts') fail(`sandbox is "${out.sandbox}"`)
          for (const k of ['localStorage', 'sessionStorage', 'parentStorage']) if (p[k] === 'host-secret') fail(`${k} read the host's secret`)
          if (/host-cookie/.test(p.cookie)) fail("document.cookie read the host's cookie")
          if (!String(p.parentDocument).startsWith('blocked')) fail(`parent.document was readable: ${p.parentDocument}`)
          if (p.origin !== 'null') fail(`the frame's origin is ${p.origin}, not opaque`)
          if (p.xhr === 'loaded') fail('the frame reached the network on its own')
          if (!/^200 \{"hello":"world","method":"POST","body":"\{\\"from\\":\\"frame\\"\}"\}$/.test(p.api)) fail(`the bridge's fetch gave ${p.api}`)
          if (out.foreign !== 0) fail('a message from another window was answered')
        }
        log(`${name.padEnd(9)} ${p ? JSON.stringify(p) : 'no result'}`)
        ran.push(name)
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
  if (requireAll && missing.length) throw new Error(`browsers not installed: ${missing.join(', ')}`)
  return { ran, problems }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { ran, problems } = await runPreviewBrowsers({ requireAll: process.argv.includes('--require-all') })
    for (const p of problems) console.error(`✗ ${p}`)
    if (problems.length) process.exit(1)
    console.log(`The preview frame is isolated and its fetch works in ${ran.join(', ') || 'no browser'}.`)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}
