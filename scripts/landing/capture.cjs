/*
  Pictures of the product for the landing and sign-in pages
  (client/public/landing/<name>-<light|dark>.webp, 2400 × 1500).

    node scripts/landing/capture.cjs [--base http://localhost:3100] [--ink] [reader gate map engineering]

  Run against a local server signed in as the owner (CRAWL_USER / CRAWL_PASS,
  default vowner / secret123), with the client built. "engineering" is taken
  from the live site as a visitor (its hub times the visit itself). Each screen is taken in
  light and dark at 1440 × 900, twice the pixels, with the Dock and floating
  helpers hidden; Python's Pillow turns them into WebP.

  --ink takes the stills for the Nexora Ink landing (pages/landing/LandingInk.tsx)
  as <name>-ink-<light|dark>.webp, so the current landing keeps its own until
  the flip. The owner turns the site's Ink switch on for the run (and back after)
  and the screens are taken as a member (CRAWL_MEMBER, default landing_still,
  made if missing), so no staff menu shows. Screens from the live site are
  skipped there: visitors don't see Ink yet.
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
const INK = process.argv.includes('--ink')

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
  map: { url: '/courses?view=map' },
  // Nexora Engineering's hub, from the live site as a visitor sees it: its
  // panel times the visit itself, so a test server would show test timings.
  engineering: { url: 'https://nexoraguru.in/engineering', live: true },
}
const names = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] || '').startsWith('--base'))

;(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-landing-'))
  // A proxy in the environment (HTTPS_PROXY) is used for the live screens only.
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], proxy })
  // --ink: switch Ink on for everyone on this (local) server, remember what it was.
  const MEMBER = { username: process.env.CRAWL_MEMBER || 'landing_still', password: process.env.CRAWL_MEMBER_PASS || 'still-pass-123' }
  let inkWas = null
  const owner = INK ? await b.newContext() : null
  if (owner) {
    await owner.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
    const site = await (await owner.request.get(`${BASE}/api/site/status`)).json().catch(() => ({}))
    inkWas = site.ink || 'off'
    const put = await owner.request.put(`${BASE}/api/admin/site/ui-ink`, { data: { mode: 'on' }, headers: { Origin: BASE } })
    if (!put.ok()) throw new Error(`Could not turn Ink on (${put.status()}): sign in as the owner`)
    // Made once (in its own context: registering signs the new account in); later runs find it there.
    const probe = await b.newContext()
    await probe.request.post(`${BASE}/api/user/register`, { data: MEMBER, headers: { Origin: BASE } }).catch(() => {})
    const ok = (await probe.request.post(`${BASE}/api/user/login`, { data: MEMBER })).ok()
    await probe.close()
    if (!ok) throw new Error(`The member ${MEMBER.username} can't sign in: set CRAWL_MEMBER and CRAWL_MEMBER_PASS`)
  }
  for (const name of names.length ? names : Object.keys(SHOTS)) {
    const s = SHOTS[name]
    if (!s) throw new Error(`Unknown screen "${name}" (${Object.keys(SHOTS).join(', ')})`)
    if (INK && s.live) {
      console.log(`${name}: skipped with --ink (taken from the live site, where visitors don't see Ink yet)`)
      continue
    }
    for (const scheme of ['light', 'dark']) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: 'reduce' })
      await ctx.addInitScript((m) => localStorage.setItem('nexora:appearance', m), scheme)
      // A live screen is taken as a visitor: nothing signs in there.
      if (!s.live) await ctx.request.post(`${BASE}/api/user/login`, { data: INK ? MEMBER : { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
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
      // The pointer starts at the window's corner, where Ink's menu peeks out: rest it mid-page.
      await p.mouse.move(720, 450)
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
      const webp = path.join(OUT, `${name}${INK ? '-ink' : ''}-${scheme}.webp`)
      execFileSync('python3', ['-c', `from PIL import Image;import sys;Image.open(sys.argv[1]).convert('RGB').resize((2400,1500),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=80,method=6)`, png, webp])
      console.log(`${path.relative(process.cwd(), webp)}  ${Math.round(fs.statSync(webp).size / 1024)} KB`)
    }
  }
  if (owner) {
    const back = await owner.request.put(`${BASE}/api/admin/site/ui-ink`, { data: { mode: inkWas }, headers: { Origin: BASE } })
    if (!back.ok()) console.error(`Could not set the Ink switch back to "${inkWas}" (${back.status()}): do it in Admin → Site`)
    await owner.close()
  }
  await b.close()
  fs.rmSync(tmp, { recursive: true, force: true })
})()
