// The Map tab of a subject (client/src/components/courses/chapterMap.ts): the whole
// map on one screen for every course, on laptops, tablets and phones.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const tree = require('../content/courses/_tree.json')

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'components', 'courses', 'chapterMap.ts')).href)
// The site font's letter widths at its label weight, as parts of the text size.
const WIDTHS = new Map([
  [0.23, " ijl"],
  [0.24, ",:."],
  [0.25, "I"],
  [0.27, "'"],
  [0.32, "()"],
  [0.35, "ft/"],
  [0.36, "r"],
  [0.38, "1"],
  [0.44, "-"],
  [0.5, "s"],
  [0.51, "z"],
  [0.53, "x"],
  [0.54, "ackvy7"],
  [0.55, "eJL"],
  [0.57, "hnouF"],
  [0.59, "bdgpq25"],
  [0.6, "E8"],
  [0.61, "369"],
  [0.62, "#"],
  [0.63, "PTZ&"],
  [0.64, "BRS04"],
  [0.65, "+"],
  [0.67, "KY"],
  [0.68, "X"],
  [0.69, "AV"],
  [0.7, "DU"],
  [0.71, "H"],
  [0.72, "CN"],
  [0.73, "G"],
  [0.75, "OQ"],
  [0.8, "w"],
  [0.87, "m"],
  [0.88, "M"],
  [0.98, "W"],
].flatMap(([w, letters]) => [...letters].map((c) => [c, w])))
const measure = (text, px) => [...text].reduce((w, c) => w + (WIDTHS.get(c) ?? 0.7), 0) * px
const SCREENS = [
  { name: 'laptop', w: 1054, h: 480 },
  { name: 'small laptop', w: 900, h: 330 },
  { name: 'tablet', w: 700, h: 640 },
  { name: 'phone', w: 348, h: 524 },
  { name: 'small phone', w: 318, h: 420 },
]
// Nexora Engineering is hidden and has seventeen long chapter names: a phone is too small for it.
const subjects = tree.subjects.filter((s) => s.chapters.length >= 2 && s.id !== 'engineering')

/** Points along a path of M, C, H, V and Q. */
function walk(d) {
  const pts = []
  let at = [0, 0]
  for (const [, cmd, nums] of d.matchAll(/([MCHVQ])([^MCHVQ]*)/g)) {
    const v = nums.trim().split(/\s+/).map(Number)
    const from = at
    if (cmd === 'M') at = v
    else if (cmd === 'H') at = [v[0], from[1]]
    else if (cmd === 'V') at = [from[0], v[0]]
    else at = v.slice(-2)
    const mid = cmd === 'C' ? [v.slice(0, 2), v.slice(2, 4)] : cmd === 'Q' ? [v.slice(0, 2)] : []
    const ctrl = [from, ...mid, at]
    for (let i = 0; i <= 24; i++) {
      let p = ctrl
      while (p.length > 1) p = p.slice(1).map((q, k) => [p[k][0] + (q[0] - p[k][0]) * (i / 24), p[k][1] + (q[1] - p[k][1]) * (i / 24)])
      if (cmd !== 'M') pts.push(p[0])
    }
  }
  return pts
}

test('every course map fits its screen, with every chapter and link', async () => {
  const { layoutChapterMap, linesOf } = await load()
  assert.ok(subjects.length > 50)
  for (const screen of SCREENS)
    for (const s of subjects) {
      const where = `${s.id} on a ${screen.name}`
      const m = layoutChapterMap(s.chapters, s.links, { ...screen, measure })
      assert.ok(m.w <= screen.w && m.h <= screen.h, `${where}: ${m.w}×${m.h} is larger than ${screen.w}×${screen.h}`)
      assert.equal(m.boxes.length, s.chapters.length, where)
      assert.equal(m.links.length, s.links.length, where)
      for (const b of m.boxes) {
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= m.w && b.y + b.h <= m.h, `${where}: ${b.id} is outside the map`)
        const title = s.chapters.find((c) => c.id === b.id).title
        assert.ok(Number.isFinite(linesOf(title, b.w - 2 * m.padX, m.title, measure)), `${where}: "${title}" has a word wider than its box`)
        for (const o of m.boxes) if (o !== b) assert.ok(b.x + b.w <= o.x || o.x + o.w <= b.x || b.y + b.h <= o.y || o.y + o.h <= b.y, `${where}: ${b.id} covers ${o.id}`)
      }
      for (const l of m.links)
        for (const [x, y] of walk(l.d)) {
          assert.ok(x >= 0 && x <= m.w && y >= 0 && y <= m.h, `${where}: ${l.from}→${l.to} leaves the map`)
          const hit = m.boxes.find((b) => x > b.x + 1 && x < b.x + b.w - 1 && y > b.y + 1 && y < b.y + b.h - 1)
          assert.ok(!hit, `${where}: ${l.from}→${l.to} crosses ${hit?.id}`)
        }
    }
})

test('links that turn to the next row never share a line', async () => {
  const { layoutChapterMap } = await load()
  for (const screen of SCREENS)
    for (const s of subjects) {
      const m = layoutChapterMap(s.chapters, s.links, { ...screen, measure })
      const turns = []
      for (const l of m.links)
        for (const [, x, y1, y2] of l.d.matchAll(/Q\S+ \S+ (\S+) (\S+) V(\S+)/g))
          turns.push({ from: l.from, x, y1: +y1, y2: +y2 })
      for (const a of turns)
        for (const b of turns) assert.ok(a.from === b.from || a.x !== b.x || a.y1 >= b.y2 || b.y1 >= a.y2, `${s.id} on a ${screen.name}: ${a.from} and ${b.from} share a line`)
    }
})

test('a wide screen keeps a short course in one row, and text is never below 11px', async () => {
  const { layoutChapterMap } = await load()
  const algo = tree.subjects.find((s) => s.id === 'algo')
  assert.equal(new Set(layoutChapterMap(algo.chapters, algo.links, { w: 1054, h: 480, measure }).boxes.map((b) => b.y)).size, 1)
  for (const s of subjects) assert.ok(layoutChapterMap(s.chapters, s.links, { w: 328, h: 400, measure }).meta >= 11)
})
