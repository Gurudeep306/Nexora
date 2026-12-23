/*
  Ink on the page while the teacher explains (docs/lecture/DESIGN.md): the
  marks a teacher makes on paper — a line under the heading, a bracket in the
  margin beside the paragraph being explained, corner marks round a figure,
  a ring round a word as it is said, a highlighter stroke over a quoted line.
  Shapes come from rough.js (hand-drawn, never perfectly straight) and are
  written on with GSAP's DrawSVG, so each one appears the way a pen moves.
  Ink lives in a layer over the page; the lesson's own markup is never touched.
*/
import type { RoughGenerator } from 'roughjs/bin/generator'

type Gsap = typeof import('gsap').gsap
let gsap: Gsap | null = null
let gen: RoughGenerator | null = null
let loading: Promise<void> | null = null

/** GSAP, its pen-drawing plugin and rough.js, loaded once on first use. */
export function loadInk(): Promise<void> {
  loading ??= Promise.all([import('gsap'), import('gsap/DrawSVGPlugin'), import('roughjs')]).then(([g, d, r]) => {
    g.gsap.registerPlugin(d.DrawSVGPlugin)
    gsap = g.gsap
    gen = r.default.generator()
  })
  return loading
}

const NS = 'http://www.w3.org/2000/svg'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
let layer: HTMLDivElement | null = null
const marks = new Set<SVGSVGElement>()
let seed = 1

function inkColour(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--color-accent-brand').trim()
  return v || 'currentColor'
}

function host(): HTMLDivElement {
  if (layer?.isConnected) return layer
  layer = document.createElement('div')
  layer.className = 'ink-layer'
  layer.setAttribute('aria-hidden', 'true')
  document.body.appendChild(layer)
  return layer
}

type Shape = 'underline' | 'circle' | 'bracket' | 'frame' | 'highlight'

/** Draw one mark around page box `r` (viewport rects); `speed` scales the pen. */
function draw(rects: DOMRect[], shape: Shape, speed = 1, delay = 0): void {
  if (!gsap || !gen || !rects.length) return
  const sx = window.scrollX
  const sy = window.scrollY
  const pad = 14
  const left = Math.min(...rects.map((r) => r.left)) - pad - 24
  const top = Math.min(...rects.map((r) => r.top)) - pad
  const right = Math.max(...rects.map((r) => r.right)) + pad
  const bottom = Math.max(...rects.map((r) => r.bottom)) + pad
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('class', `ink ink-${shape}`)
  Object.assign(svg.style, { left: `${left + sx}px`, top: `${top + sy}px`, width: `${right - left}px`, height: `${bottom - top}px` })
  const o = { stroke: inkColour(), roughness: 1.1, bowing: 1.2, seed: seed++, disableMultiStroke: false }
  const x = (v: number) => v - left
  const y = (v: number) => v - top
  const drawables = []
  for (const r of rects) {
    if (shape === 'underline') drawables.push(gen.line(x(r.left), y(r.bottom + 3), x(r.right), y(r.bottom + 2), { ...o, strokeWidth: 1.8 }))
    if (shape === 'highlight') drawables.push(gen.line(x(r.left - 2), y(r.top + r.height / 2), x(r.right + 2), y(r.top + r.height / 2), { ...o, strokeWidth: Math.max(10, r.height * 0.82), roughness: 1.6, disableMultiStroke: true }))
  }
  const all = rects.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity })
  if (shape === 'circle') drawables.push(gen.ellipse(x((all.l + all.r) / 2), y((all.t + all.b) / 2), all.r - all.l + 16, all.b - all.t + 12, { ...o, strokeWidth: 1.6, roughness: 1.4 }))
  if (shape === 'bracket') {
    const bx = x(all.l - 16)
    drawables.push(gen.linearPath([[bx + 7, y(all.t)], [bx, y(all.t + 2)], [bx, y(all.b - 2)], [bx + 7, y(all.b)]], { ...o, strokeWidth: 2 }))
  }
  if (shape === 'frame') {
    const k = 18
    const [l, t, r, b] = [x(all.l - 6), y(all.t - 6), x(all.r + 6), y(all.b + 6)]
    for (const pts of [
      [[l, t + k], [l, t], [l + k, t]],
      [[r - k, t], [r, t], [r, t + k]],
      [[r, b - k], [r, b], [r - k, b]],
      [[l + k, b], [l, b], [l, b - k]],
    ] as [number, number][][])
      drawables.push(gen.linearPath(pts, { ...o, strokeWidth: 2 }))
  }
  const paths: SVGPathElement[] = []
  for (const d of drawables)
    for (const p of gen.toPaths(d)) {
      const el = document.createElementNS(NS, 'path')
      el.setAttribute('d', p.d)
      el.setAttribute('fill', 'none')
      el.setAttribute('stroke', p.stroke)
      el.setAttribute('stroke-width', String(p.strokeWidth))
      el.setAttribute('stroke-linecap', 'round')
      el.setAttribute('stroke-linejoin', 'round')
      svg.appendChild(el)
      paths.push(el)
    }
  host().appendChild(svg)
  marks.add(svg)
  if (reduced()) return
  // The pen: each stroke written in turn, quick at first and easing off like a hand.
  const len = rects.reduce((n, r) => n + r.width, 0)
  const duration = Math.min(1.1, 0.35 + len / 1400) / speed
  gsap.fromTo(paths, { drawSVG: '0%' }, { drawSVG: '100%', duration: duration / Math.max(1, paths.length / 2), stagger: duration / Math.max(2, paths.length), ease: 'power2.inOut', delay: delay / speed })
}

/** The lines of an element's own words (not its buttons or marks), one box per line. */
function textLines(el: Element): DOMRect[] {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('button:not(.plb-word), [aria-hidden="true"], .sr-only') || !n.textContent?.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  const lines: DOMRect[] = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const r = document.createRange()
    r.selectNodeContents(n)
    for (const b of r.getClientRects()) {
      if (b.width < 2) continue
      const same = lines.find((l) => Math.abs(l.top - b.top) < b.height / 2)
      if (same) {
        const l = Math.min(same.left, b.left)
        const rt = Math.max(same.right, b.right)
        lines[lines.indexOf(same)] = new DOMRect(l, Math.min(same.top, b.top), rt - l, Math.max(same.height, b.height))
      } else lines.push(b)
    }
  }
  return lines.length ? lines : [el.getBoundingClientRect()]
}

/** Lines of an element's text (one rect per line), or its box. */
function lineRects(el: Element): DOMRect[] {
  const rs = [...el.getClientRects()].filter((r) => r.width > 2 && r.height > 2)
  return rs.length ? rs : [el.getBoundingClientRect()]
}

/** The marks for a place in the lesson as the teacher arrives at it. */
export function markPlace(el: HTMLElement, speed = 1) {
  if (/^H[2-4]$/.test(el.tagName)) draw(textLines(el), 'underline', speed)
  else if (el.matches('[data-block="viz"], figure, .nr-figure, table, .nb-lab')) draw([el.getBoundingClientRect()], 'frame', speed)
  else draw([el.getBoundingClientRect()], 'bracket', speed)
}

/** Words of `el` the teacher is saying now (bold terms, maths): ringed or underlined as they are said. */
export function markSaid(el: HTMLElement, sentence: string, done: Set<Element>, speed = 1) {
  const said = sentence.toLowerCase()
  let n = 0
  for (const w of el.querySelectorAll('strong, b, em, .katex')) {
    if (done.has(w) || n >= 3) continue
    const text = (w.textContent ?? '').trim().toLowerCase()
    if (text.length < 2 || !said.includes(text)) continue
    done.add(w)
    draw(lineRects(w), text.length <= 12 && w.getClientRects().length === 1 ? 'circle' : 'underline', speed, 0.25 + n * 0.45)
    n++
  }
}

/** A quoted run of words: a highlighter stroke across each of its lines. */
export function markQuote(el: HTMLElement, quote: string, speed = 1) {
  const needle = quote.trim().toLowerCase()
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const i = (n.textContent ?? '').toLowerCase().indexOf(needle)
    if (i < 0) continue
    const r = document.createRange()
    r.setStart(n, i)
    r.setEnd(n, i + needle.length)
    draw([...r.getClientRects()].filter((x) => x.width > 2), 'highlight', speed, 0.2)
    return
  }
}

/** Lift the ink: it fades as the teacher moves on. */
export function clearInk(now = false) {
  const old = [...marks]
  marks.clear()
  if (!old.length) return
  if (now || !gsap || reduced()) return old.forEach((m) => m.remove())
  gsap.to(old, { opacity: 0, duration: 0.35, ease: 'power1.out', onComplete: () => old.forEach((m) => m.remove()) })
}
