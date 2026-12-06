/**
 * Checks how every notes animation looks, frame by frame, at the narrowest
 * width a lesson gives it on a computer (598 px, at a 1280 px window; set in
 * VizLab.tsx) (docs/gate/notes-pipeline/animations.md, "Drawn to
 * be read"). It starts the client's dev server, opens /viz-lab with every
 * frame of every scene, and measures the drawing in a real browser:
 *
 *   small-text   text smaller than 12 px on screen
 *   overlap      two labels on top of each other
 *   crossed      an arrow or line running through a label
 *   clipped      something drawn outside the view (cut off)
 *   sparse       the drawing fills less than 45% of the figure's width
 *
 *   node scripts/gate-notes/viz-audit.mjs os                 # every OS scene
 *   node scripts/gate-notes/viz-audit.mjs os os-mem-split    # one scene (or a,b,c, or os-mem-*)
 *   node scripts/gate-notes/viz-audit.mjs dl --json out.json # full report
 *   node scripts/gate-notes/viz-audit.mjs os --width 328     # as on a 360 px phone
 *
 * Exit code 1 when any scene has a problem.
 */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const client = path.join(root, 'client')
const require = createRequire(path.join(client, 'package.json'))
const { createServer } = await import(require.resolve('vite'))
const { chromium } = require('playwright')

const args = process.argv.slice(2)
const jAt = args.indexOf('--json')
const jsonOut = jAt >= 0 ? args[jAt + 1] : null
const wAt = args.indexOf('--width')
const figWidth = wAt >= 0 ? Number(args[wAt + 1]) : 598
const [subject, only] = args.filter((a, i) => !a.startsWith('--') && !(jAt >= 0 && i === jAt + 1) && !(wAt >= 0 && i === wAt + 1))
if (!subject) {
  console.error('usage: viz-audit.mjs <subject> [scene] [--json file]')
  process.exit(2)
}
const MIN_PX = 12

const server = await createServer({ root: client, configFile: path.join(client, 'vite.config.ts'), server: { port: 0, strictPort: false, hmr: false }, logLevel: 'silent' })
await server.listen()
const port = server.config.server.port ?? server.httpServer.address().port
const browser = await chromium.launch()
let bad = 0
const report = {}
try {
  // In batches: a few hundred scenes at once is too much for one page.
  const dir = path.join(root, 'content/gate-notes', subject, 'viz')
  // A scene name, a comma list of names, or a prefix ending in "*" (os-mem-*).
const all = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort()
const names = !only ? all : only.split(',').flatMap((n) => (n.endsWith('*') ? all.filter((a) => a.startsWith(n.slice(0, -1))) : [n]))
  const found = {}
  for (let b = 0; b < names.length; b += 20) {
    const batch = names.slice(b, b + 20)
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
    await page.goto(`http://localhost:${port}/viz-lab?scene=${subject}/${batch.join(',')}&frames=1&w=${figWidth}`, { waitUntil: 'networkidle', timeout: 180000 })
    await page.waitForSelector('[data-ready="yes"]', { timeout: 180000 })
    await page.waitForTimeout(800)
    const part = await page.evaluate((MIN_PX) => {
      const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
      const out = {}
      for (const sec of document.querySelectorAll('section[data-scene]')) {
        const name = sec.getAttribute('data-scene')
        const issues = new Map()
        const add = (kind, frame, what) => {
          const k = `${kind}|${what}`
          if (!issues.has(k)) issues.set(k, { kind, what, frames: [] })
          issues.get(k).frames.push(frame)
        }
        for (const fr of sec.querySelectorAll('[data-frame]')) {
          const k = Number(fr.getAttribute('data-frame'))
          const svg = fr.querySelector('svg')
          if (!svg) continue
          const sr = svg.getBoundingClientRect()
          const texts = [...svg.querySelectorAll('g.nxv-el text')].filter((t) => t.textContent.trim() && getComputedStyle(t.closest('g.nxv-el')).opacity !== '0')
          const rects = texts.map((t) => ({ t, r: t.getBoundingClientRect(), s: t.textContent.trim().slice(0, 30) }))
          let minX = Infinity
          let maxX = -Infinity
          for (const el of svg.querySelectorAll('g.nxv-el')) {
            if (getComputedStyle(el).opacity === '0') continue
            const r = el.getBoundingClientRect()
            if (!r.width && !r.height) continue
            minX = Math.min(minX, r.left)
            maxX = Math.max(maxX, r.right)
            if (r.left < sr.left - 2 || r.right > sr.right + 2 || r.top < sr.top - 2 || r.bottom > sr.bottom + 2) add('clipped', k, (el.textContent || el.querySelector('*')?.tagName || '').trim().slice(0, 30))
          }
          for (const { r, s } of rects) if (r.height > 0 && r.height * 0.8 < MIN_PX) add('small-text', k, `"${s}" ${Math.round(r.height * 0.8)}px`)
          for (let i = 0; i < rects.length; i++)
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i].r
              const b = rects[j].r
              const small = Math.min(a.width * a.height, b.width * b.height)
              if (small > 0 && inter(a, b) > small * 0.2) add('overlap', k, `"${rects[i].s}" / "${rects[j].s}"`)
            }
          // Lines and arrows: sample points along them; a point inside a label (not its own) crosses it.
          for (const p of svg.querySelectorAll('g.nxv-el path, g.nxv-el line')) {
            const g = p.closest('g.nxv-el')
            if (getComputedStyle(g).opacity === '0' || g.querySelector('rect, circle, ellipse, polygon')) continue
            let len = 0
            try {
              len = p.getTotalLength()
            } catch {
              continue
            }
            if (len < 20) continue
            const m = p.getScreenCTM()
            if (!m) continue
            for (const { t, r, s } of rects) {
              if (g.contains(t)) continue
              const box = { left: r.left + 2, right: r.right - 2, top: r.top + 2, bottom: r.bottom - 2 }
              let hits = 0
              for (let d = 4; d < len - 4; d += 3) {
                const q = p.getPointAtLength(d)
                const x = q.x * m.a + q.y * m.c + m.e
                const y = q.x * m.b + q.y * m.d + m.f
                if (x > box.left && x < box.right && y > box.top && y < box.bottom) hits++
              }
              if (hits >= 2) add('crossed', k, `line through "${s}"`)
            }
          }
          if (maxX > minX && (maxX - minX) / sr.width < 0.45) add('sparse', k, `uses ${Math.round(((maxX - minX) / sr.width) * 100)}% of the width`)
        }
        out[name] = [...issues.values()]
      }
      return out
    }, MIN_PX)
    Object.assign(found, part)
    await page.close()
  }
  for (const [name, issues] of Object.entries(found)) {
    report[name] = issues
    if (!issues.length) continue
    bad++
    console.log(`✗ ${name}`)
    for (const i of issues.slice(0, 12)) console.log(`    ${i.kind.padEnd(10)} ${i.what}  (frames ${i.frames.slice(0, 8).join(',')}${i.frames.length > 8 ? '…' : ''})`)
    if (issues.length > 12) console.log(`    … ${issues.length - 12} more`)
  }
  const n = Object.keys(found).length
  console.log(`\n${n} scenes checked, ${bad} with problems`)
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 1))
} finally {
  await browser.close()
  await server.close()
}
process.exit(bad ? 1 : 0)
