/*
  Photographs notes animations, frame by frame, for checking by eye and for
  before/after sheets. Needs the client dev server (npm run client:dev, or
  BASE=http://localhost:<port>).

    node scripts/viz/shots.cjs <out dir> <subject/scene>[,<subject/scene>…] [--width 598] [--frames last|all|0,3,5] [--dark]

  Writes <out>/<subject>-<scene>-f<k>.png (one per chosen frame).
*/
const path = require('path')
const fs = require('fs')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.join(__dirname, '..', '..', 'client')] }))

const args = process.argv.slice(2)
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`)
  return i >= 0 ? args[i + 1] : d
}
const valued = new Set(['--width', '--frames'])
const plain = args.filter((a, i) => !a.startsWith('--') && !valued.has(args[i - 1]))
const [out, list] = plain
const width = Number(opt('width', 598))
const which = opt('frames', 'last')
const dark = args.includes('--dark')
const base = process.env.BASE || 'http://localhost:5199'

;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: Math.max(1000, width + 80), height: 900 }, deviceScaleFactor: 2, colorScheme: dark ? 'dark' : 'light' })
  if (dark) await p.addInitScript(() => localStorage.setItem('nexora:appearance', 'dark'))
  for (const item of list.split(',')) {
    const [subject, scene] = item.split('/')
    await p.goto(`${base}/viz-lab?scene=${subject}/${scene}&frames=1&w=${width}`, { waitUntil: 'networkidle' })
    await p.waitForSelector('[data-ready="yes"]', { timeout: 60000 })
    await p.waitForTimeout(400)
    const frames = await p.$$('section[data-scene] [data-frame]')
    const pick = which === 'all' ? frames.map((_, i) => i) : which === 'last' ? [frames.length - 1] : which.split(',').map(Number).filter((i) => i < frames.length)
    for (const k of pick) await frames[k].screenshot({ path: path.join(out, `${subject}-${scene}-f${k}.png`) })
    console.log(item, frames.length, 'frames')
  }
  await b.close()
})()
