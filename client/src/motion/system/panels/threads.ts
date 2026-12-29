/* Code of several threads side by side. The lines never move; the bar of a thread glides to the line it stands at. */
import { textWidth } from '../../layout.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import type { ThreadsPanel } from '../picture.ts'

const GAP = 10
const PAD = 8
const HEAD = 28
const ROW = 17
const LEAD = 7
const KEY = 30
const code = (t: string) => textWidth(t, 12, true, 500)
const tag = (t: string) => textWidth(t, 11, true, 600) + 10
const word = (t: string) => textWidth(t, 12, false, 600)

/** A long line goes on in the next row, a little further in. */
function wrap(text: string, w: number): string[] {
  const out = ['']
  for (const part of text.split(' ')) {
    const last = out[out.length - 1]
    const more = last ? `${last} ${part}` : part
    if (last && code(more) > w) out.push(`  ${part}`)
    else out[out.length - 1] = more
  }
  return out
}
const longest = (text: string) => Math.max(...text.split(' ').map((p, i) => code(p) + (i ? 15 : 0)))

export const layout: Layout<ThreadsPanel> = (steps, width) => {
  const cols = steps[0].cols
  const tags = Math.max(0, ...steps.flatMap((s) => s.cols.flatMap((c) => c.lines.map((_, l) => c.marks.filter((m) => m.name && m.line === l).reduce((a, m) => a + tag(m.name!) + 3, 0)))))
  const keys = steps.some((s) => s.cols.some((c) => c.key))
  const keyW = (i: number) => Math.max(0, ...steps.map((s) => word(s.cols[i].key?.text ?? ''))) + 16
  const wants = cols.map((c, i) => Math.max(...c.lines.map(code), word(c.name), keyW(i) - PAD * 2) + PAD * 2 + tags)
  const least = cols.map((c, i) => Math.max(...c.lines.map(longest), word(c.name), keyW(i) - PAD * 2) + PAD * 2 + tags)
  const room = width - GAP * (cols.length - 1)
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  // Room enough: a little more for each. Too little: the long ones give way first.
  let ws = wants.map((w) => Math.max(w, 104))
  if (sum(ws) > room) {
    let [lo, hi] = [0, Math.max(...ws)]
    for (let k = 0; k < 24; k++) {
      const cap = (lo + hi) / 2
      if (sum(wants.map((w, i) => Math.max(least[i], Math.min(w, cap)))) > room) hi = cap
      else lo = cap
    }
    ws = wants.map((w, i) => Math.max(least[i], Math.min(w, lo)))
  } else {
    const more = Math.min(60, (room - sum(ws)) / cols.length)
    ws = ws.map((w) => w + more)
  }
  const need = sum(least) + GAP * (cols.length - 1)
  const used = sum(ws) + GAP * (cols.length - 1)
  const x0 = Math.max(0, (width - used) / 2)
  const xs = ws.map((_, i) => x0 + sum(ws.slice(0, i)) + GAP * i)
  const text = cols.map((c, i) => c.lines.map((l) => wrap(l, ws[i] - PAD * 2 - tags)))
  // Every column has the same grid of rows only within itself; the box is as tall as the longest.
  const tops = text.map((ls) => ls.reduce<number[]>((a, _, k) => [...a, k ? a[k - 1] + ls[k - 1].length * ROW + LEAD : HEAD + LEAD], []))
  const ends = text.map((ls, i) => tops[i].at(-1)! + ls.at(-1)!.length * ROW + LEAD + (cols[i].again ? ROW + 4 : 0))
  const bodyH = Math.max(...ends) + 2
  const h = bodyH + (keys ? KEY + 8 : 0)

  return {
    need, h,
    steps: steps.map((s) => {
      const out: Item[] = []
      s.cols.forEach((c, i) => {
        const [x, w] = [xs[i], ws[i]]
        out.push({ k: 'rect', id: `b.${c.id}`, cls: 'sy-code-box', x, y: 0, w, h: bodyH, r: 9, tone: c.tone })
        out.push({ k: 'text', id: `n.${c.id}`, cls: 'sy-place-n', x: x + PAD + 2, y: HEAD / 2 + 2, t: c.name, tone: c.tone })
        for (const m of c.marks) {
          const on = m.line < c.lines.length
          if (m.name || !on) continue
          out.push({ k: 'rect', id: `m.${m.id}`, cls: 'sy-line', x: x + 4, y: tops[i][m.line] - 3, w: w - 8, h: text[i][m.line].length * ROW + 6, r: 5, tone: m.tone })
        }
        c.lines.forEach((_, l) => {
          const here = c.marks.find((m) => m.line === l && !m.name)
          text[i][l].forEach((t, r) => out.push({ k: 'text', id: `t.${c.id}.${l}.${r}`, cls: 'sy-code', x: x + PAD + 2 + (r ? 14 : 0), y: tops[i][l] + r * ROW + ROW / 2, t: r ? t.trim() : t, tone: here?.tone }))
          let tx = x + w - 6
          for (const m of c.marks.filter((k) => k.name && k.line === l).reverse()) {
            const tw = tag(m.name!)
            tx -= tw
            out.push({ k: 'rect', id: `m.${m.id}`, cls: 'sy-card', x: tx, y: tops[i][l], w: tw, h: ROW, r: 4, tone: m.tone })
            out.push({ k: 'text', id: `m.${m.id}.t`, cls: 'sy-tag-t', x: tx + tw / 2, y: tops[i][l] + ROW / 2 + 0.5, t: m.name!, anchor: 'middle', tone: m.tone })
            tx -= 3
          }
        })
        if (c.again) out.push({ k: 'text', id: `r.${c.id}`, cls: 'nt-row-n', x: x + PAD + 2, y: ends[i] - ROW / 2 - 1, t: 'then again' })
        if (c.key) {
          const live = !!c.key.set
          const y = bodyH + 8
          out.push({ k: 'rect', id: `k.${c.id}`, cls: 'sy-key', x, y, w, h: KEY, r: 7, tone: live ? undefined : 'gone' })
          out.push({ k: 'text', id: `k.${c.id}.t`, cls: 'sy-key-t', x: x + w / 2, y: y + KEY / 2, t: c.key.text, anchor: 'middle', tone: live ? undefined : 'gone' })
          if (live) out.push({ k: 'tap', id: `k.${c.id}.tap`, x, y, w, h: KEY, label: c.key.label, set: c.key.set })
        }
      })
      return out
    }),
  }
}

export function problems(s: ThreadsPanel): string[] {
  return s.cols.flatMap((c) => c.marks.filter((m) => m.line < 0 || m.line > c.lines.length).map((m) => `${c.name} has no line ${m.line} (${m.id})`))
}
