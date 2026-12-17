/*
  Pictures of the product for the landing and sign-in pages
  (client/public/landing/<name>-<light|dark>.webp, 2400 × 1500).

    node scripts/landing/capture.cjs [--base http://localhost:3100] [reader gate map engineering]

  Run against a local server signed in as the owner (CRAWL_USER / CRAWL_PASS,
  default vowner / secret123), with the client built. "engineering" is taken
  from the live site as a visitor (its hub times the visit itself). Each screen is taken in
  light and dark at 1440 × 900, twice the pixels, with the Dock and floating
  helpers hidden; Python's Pillow turns them into WebP.
*/
const path = require('path')
const fs = require('fs')
const os = require('os')
const { execFileSync } = require('child_process')
const CLIENT = path.join(__dirname, '..', '..', 'client')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), CLIENT] }))

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1] : d
}
const BASE = arg('base', 'http://localhost:3100')
const OUT = path.join(CLIENT, 'public', 'landing')

const SHOTS = {
  // A written lesson in the reader.
  reader: { url: '/courses/os/process-states' },
  // A real GATE question (CSE 2023, Q17) with its answer and solution open.
  gate: {
    url: '/gate/practice?subject=os&q=starvation',
    act: async (p) => {
      await p.getByRole('button', { name: /show solution/i }).first().click().catch(() => {})
      await p.waitForTimeout(2500)
    },
  },
  // The Courses map.
  map: { url: '/courses' },
  // Nexora Engineering's hub, from the live site as a visitor sees it: its
  // panel times the visit itself, so a test server would show test timings.
  engineering: { url: 'https://nexoraguru.in/engineering', live: true },
}
const names = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] || '').startsWith('--'))

;(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-landing-'))
  // A proxy in the environment (HTTPS_PROXY) is used for the live screens.
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], proxy })
  for (const name of names.length ? names : Object.keys(SHOTS)) {
    const s = SHOTS[name]
    if (!s) throw new Error(`Unknown screen "${name}" (${Object.keys(SHOTS).join(', ')})`)
    for (const scheme of ['light', 'dark']) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: 'reduce' })
      await ctx.addInitScript((m) => localStorage.setItem('nexora:appearance', m), scheme)
      // A live screen is taken as a visitor: nothing signs in there.
      if (!s.live) await ctx.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
      const p = await ctx.newPage()
      // The account's saved look would win over the mode asked for: answer with this mode, and save nothing.
      await p.route('**/api/settings', async (r) => {
        if (r.request().method() !== 'GET') return r.fulfill({ contentType: 'application/json', body: '{"ok":true}' })
        const j = await (await r.fetch()).json()
        for (const [k, v] of Object.entries(j.settings || {})) {
          try {
            const o = JSON.parse(v)
            if (o && typeof o === 'object' && 'appearance' in o) j.settings[k] = JSON.stringify({ ...o, appearance: scheme })
          } catch {
            /* not a look */
          }
        }
        r.fulfill({ contentType: 'application/json', body: JSON.stringify(j) })
      })
      await p.goto(s.live ? s.url : BASE + s.url, { waitUntil: 'networkidle' }).catch(() => {})
      await p.waitForTimeout(2500)
      if (s.act) await s.act(p)
      // The Dock and anything floating near the foot of the window.
      await p.evaluate(() => {
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el)
          if (cs.position === 'fixed' && el.getBoundingClientRect().top > innerHeight * 0.6) el.style.visibility = 'hidden'
        }
      })
      await p.waitForTimeout(400)
      const png = path.join(tmp, `${name}-${scheme}.png`)
      await p.screenshot({ path: png })
      await ctx.close()
      const webp = path.join(OUT, `${name}-${scheme}.webp`)
      execFileSync('python3', ['-c', `from PIL import Image;import sys;Image.open(sys.argv[1]).convert('RGB').resize((2400,1500),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=80,method=6)`, png, webp])
      console.log(`${path.relative(process.cwd(), webp)}  ${Math.round(fs.statSync(webp).size / 1024)} KB`)
    }
  }
  await b.close()
  fs.rmSync(tmp, { recursive: true, force: true })
})()
