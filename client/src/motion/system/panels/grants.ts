/* Processes above, boxes with sockets below. An arrow up says "has", a dashed arrow down says "wants". */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { GrantsPanel } from '../picture.ts'

const CARD = 44
const DROP = 104
const BOX = 40
const DOT = 9
const big = (t: string) => textWidth(t, 14, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)

export const layout: Layout<GrantsPanel> = (steps, width) => {
  const s0 = steps[0]
  const [P, K] = [s0.processes.length, s0.kinds.length]
  const cw = Math.max(58, ...steps.flatMap((s) => s.processes.map((p) => Math.max(big(p.name), p.sub ? small(p.sub) : 0) + 18)))
  const bw = s0.kinds.map((k) => Math.max(big(k.name) + 16, k.n * 24 + 14, 54))
  const most = Math.max(...bw)
  const need = Math.max(P * (cw + 12) - 12, K * (most + 12) - 12) + 6
  const step = (n: number, w: number) => Math.min(170, n > 1 ? (width - 6 - w) / (n - 1) : 0)
  const [ps, ks] = [step(P, cw), step(K, most)]
  const px = (i: number) => width / 2 + (i - (P - 1) / 2) * ps
  const kx = (i: number) => width / 2 + (i - (K - 1) / 2) * ks
  const top = 6
  const foot = top + CARD
  const box = foot + DROP
  /** Every kind has its own place under a card, so that arrows never lie on each other. */
  const port = (k: number, how: string) => (K > 1 ? (k - (K - 1) / 2) * ((cw - 26) / (K - 1)) : 0) + (how === 'has' ? -5 : 5)
  const socket = (k: number, i: number): Pt => [kx(k) + (i - (s0.kinds[k].n - 1) / 2) * 24, box + BOX / 2]
  return {
    need, h: box + BOX + 24,
    steps: steps.map((s) => {
      const out: Item[] = []
      const heads: Item[] = []
      const taps: Item[] = []
      s.kinds.forEach((k, i) => {
        out.push({ k: 'rect', id: `k.${k.id}`, cls: 'sy-box', x: kx(i) - bw[i] / 2, y: box, w: bw[i], h: BOX, r: 9, tone: k.tone })
        out.push({ k: 'text', id: `k.${k.id}.n`, cls: 'sy-box-n', x: kx(i), y: box + BOX + 13, t: k.name, anchor: 'middle' })
        for (let d = 0; d < k.n; d++) { const [x, y] = socket(i, d); out.push({ k: 'rect', id: `k.${k.id}.${d}`, cls: 'sy-socket', x: x - DOT, y: y - DOT, w: DOT * 2, h: DOT * 2, r: DOT }) }
        if (k.tap) taps.push({ k: 'tap', id: `t.${k.id}`, x: kx(i) - bw[i] / 2 - 5, y: box - 6, w: bw[i] + 10, h: BOX + 28, label: k.tap.label, set: k.tap.set })
      })
      const used = s.kinds.map(() => 0)
      const seen = new Map<string, number>()
      for (const a of s.arrows) {
        const name = `${a.how}.${a.p}.${a.k}`
        const nth = seen.get(name) ?? 0
        seen.set(name, nth + 1)
        // "wants" and "may" are one line that changes: a wish that becomes real.
        const id = a.how === 'has' ? `a.${name}.${nth}` : `w.${a.p}.${a.k}`
        const low: Pt = [px(a.p) + port(a.k, a.how), foot]
        let [from, to]: Pt[] = [low, [Math.max(kx(a.k) - bw[a.k] / 2 + 8, Math.min(kx(a.k) + bw[a.k] / 2 - 8, kx(a.k) + (px(a.p) - kx(a.k)) * 0.12 + 5)), box]]
        if (a.how === 'has') {
          const d = socket(a.k, used[a.k]++)
          ;[from, to] = [d, low]
          heads.push({ k: 'rect', id: `${id}.dot`, cls: 'sy-piece', x: d[0] - 6, y: d[1] - 6, w: 12, h: 12, r: 6, tone: a.tone })
        }
        const l = Math.hypot(to[0] - from[0], to[1] - from[1])
        const [ux, uy] = [(to[0] - from[0]) / l, (to[1] - from[1]) / l]
        const end: Pt = [to[0] - ux * 2, to[1] - uy * 2]
        const tip = (side: number): Pt => [end[0] - ux * 9 - uy * side, end[1] - uy * 9 + ux * side]
        out.push({ k: 'path', id, cls: a.how === 'has' ? 'sy-edge' : 'sy-wish', d: line(from, [end[0] - ux * 7, end[1] - uy * 7]), tone: a.how === 'may' ? 'gone' : a.tone })
        if (a.how !== 'may') heads.push({ k: 'path', id: `${id}.h`, cls: 'sy-edge-head', d: `${line(tip(4.5), end, tip(-4.5))}Z`, tone: a.tone })
      }
      s.processes.forEach((p, i) => {
        out.push({ k: 'rect', id: `p.${p.id}`, cls: 'sy-node', x: px(i) - cw / 2, y: top, w: cw, h: CARD, r: 12, tone: p.tone })
        out.push({ k: 'text', id: `p.${p.id}.n`, cls: 'sy-node-n', x: px(i), y: top + CARD / 2 + (p.sub ? -7 : 0.5), t: p.name, anchor: 'middle', tone: p.tone })
        if (p.sub) out.push({ k: 'text', id: `p.${p.id}.s`, cls: 'sy-node-s', x: px(i), y: top + CARD / 2 + 10, t: p.sub, anchor: 'middle', tone: p.tone })
        if (p.tap) taps.push({ k: 'tap', id: `t.${p.id}`, x: px(i) - cw / 2 - 5, y: top - 5, w: cw + 10, h: CARD + 10, label: p.tap.label, set: p.tap.set })
      })
      return [...out, ...heads, ...taps]
    }),
  }
}

export function problems(s: GrantsPanel): string[] {
  return s.kinds.flatMap((k, i) => (s.arrows.filter((a) => a.k === i && a.how === 'has').length > k.n ? [`more than ${k.n} pieces of ${k.name} are held`] : []))
}
