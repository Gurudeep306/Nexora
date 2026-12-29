/* Cards in columns, and what leads to what: a descriptor to an open file, that to its inode, a name to the same inode. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { ChainPanel } from '../picture.ts'

const GAP = 10
const TOP = 24
const head = (t: string) => textWidth(t, 12, false, 600)
const name = (t: string) => textWidth(t, 13, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)

export const layout: Layout<ChainPanel> = (steps, width) => {
  const cols = steps[0].cols
  const all = cols.map((_, c) => steps.flatMap((s) => s.cols[c].cards))
  // On a phone everything stands closer.
  const [pad, least] = width < 420 ? [12, 14] : [18, 22]
  const ws = cols.map((c, i) => Math.max(head(c.name), ...all[i].map((k) => Math.max(name(k.name), ...(k.lines ?? []).map(small)) + pad), 30))
  const hs = all.map((ks) => 28 + 15 * Math.max(0, ...ks.map((k) => k.lines?.length ?? 0)))
  const sum = ws.reduce((a, b) => a + b, 0)
  const need = sum + least * (cols.length - 1)
  const gap = cols.length > 1 ? Math.min(96, Math.max(least, (width - sum) / (cols.length - 1))) : 0
  const x0 = Math.max(0, (width - sum - gap * (cols.length - 1)) / 2)
  const xs = ws.map((_, i) => x0 + ws.slice(0, i).reduce((a, b) => a + b, 0) + gap * i)
  const tall = cols.map((c, i) => c.slots * (hs[i] + GAP) - GAP)
  const body = Math.max(...tall)
  const y = (c: number, slot: number) => TOP + (body - tall[c]) / 2 + slot * (hs[c] + GAP)
  return {
    need, h: TOP + body + 1,
    steps: steps.map((s) => {
      const where = new Map(s.cols.flatMap((c, i) => c.cards.map((k) => [k.id, { c: i, y: y(i, k.slot) + hs[i] / 2 }] as const)))
      const out: Item[] = s.cols.map((c, i) => ({ k: 'text', id: `n.${c.id}`, cls: 'sy-place-n', x: xs[i] + ws[i] / 2, y: 9, t: c.name, anchor: 'middle' }))
      const taps: Item[] = []
      for (const l of s.links) {
        const [a, b] = [where.get(l.a)!, where.get(l.b)!]
        const right = b.c > a.c
        const [p, q]: Pt[] = [[right ? xs[a.c] + ws[a.c] : xs[a.c], a.y], [right ? xs[b.c] - 2 : xs[b.c] + ws[b.c] + 2, b.y]]
        const mid = (p[0] + q[0]) / 2
        const dir = right ? 1 : -1
        const e = q[0] - dir * 7
        out.push({ k: 'path', id: `l.${l.a}.${l.b}`, cls: 'sy-edge', d: `M${p[0]} ${p[1]}C${mid} ${p[1]} ${mid} ${q[1]} ${e} ${q[1]}`, tone: l.tone })
        out.push({ k: 'path', id: `l.${l.a}.${l.b}.h`, cls: 'sy-edge-head', d: `${line([q[0] - dir * 9, q[1] - 4.5], q, [q[0] - dir * 9, q[1] + 4.5])}Z`, tone: l.tone })
      }
      s.cols.forEach((c, i) => c.cards.forEach((k) => {
        const top = y(i, k.slot)
        const n = k.lines?.length ?? 0
        const m = xs[i] + ws[i] / 2
        const first = top + hs[i] / 2 - (n * 15) / 2 + 0.5
        out.push({ k: 'rect', id: `c.${k.id}`, cls: 'sy-node', x: xs[i], y: top, w: ws[i], h: hs[i], r: 8, tone: k.tone })
        out.push({ k: 'text', id: `c.${k.id}.n`, cls: 'sy-node-n', x: m, y: first, t: k.name, anchor: 'middle', tone: k.tone })
        k.lines?.forEach((t, j) => out.push({ k: 'text', id: `c.${k.id}.${j}`, cls: 'sy-node-s', x: m, y: first + 15.5 * (j + 1), t, anchor: 'middle', tone: k.tone }))
        if (k.tap) taps.push({ k: 'tap', id: `x.${k.id}`, x: xs[i] - 3, y: top - 3, w: ws[i] + 6, h: hs[i] + 6, label: k.tap.label, set: k.tap.set })
      }))
      return [...out, ...taps]
    }),
  }
}

export function problems(s: ChainPanel): string[] {
  const ids = s.cols.flatMap((c) => c.cards.map((k) => k.id))
  return [
    ...s.links.filter((l) => !ids.includes(l.a) || !ids.includes(l.b)).map((l) => `the arrow from ${l.a} to ${l.b} ends at nothing`),
    ...s.cols.filter((c) => c.cards.some((k) => k.slot >= c.slots) || new Set(c.cards.map((k) => k.slot)).size < c.cards.length).map((c) => `${c.name}: cards without a place of their own`),
  ]
}
