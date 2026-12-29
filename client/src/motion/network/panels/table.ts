/* A table; long cells wrap, and rows keep their place through the run. */
import { textWidth } from '../../layout.ts'
import type { TablePanel } from '../picture.ts'
import { line, type Item, type Layout } from './item.ts'

const LINE = 17
const textW = (t: string, head = false) => textWidth(t, 12.5, false, head ? 500 : 600)

export const layout: Layout<TablePanel> = (steps, width) => {
  const n = Math.max(...steps.map((s) => s.cols.length))
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const each = (c: number) => steps.flatMap((s) => [s.cols[c] ?? '', ...s.rows.map((r) => r.cells[c] ?? '')])
  const longest = Array.from({ length: n }, (_, c) => Math.max(...each(c).flatMap((t) => t.split(' ').map((w) => textW(w)))))
  // On a narrow stage the columns stand closer.
  const PAD = sum(longest) + 16 * n <= width ? 8 : 5
  const want = Array.from({ length: n }, (_, c) => Math.max(...each(c).map((t) => textW(t))) + PAD * 2)
  const least = longest.map((w) => w + PAD * 2)
  let ws = [...want]
  const over = sum(want) - width
  if (over > 0) {
    const spare = want.map((w, c) => w - least[c])
    ws = want.map((w, c) => w - (spare[c] * Math.min(1, over / (sum(spare) || 1))))
  } else ws = want.map((w) => w + Math.min(28, -over / n))
  const left = Math.max(0, (width - sum(ws)) / 2)
  const xs = ws.map((_, c) => left + sum(ws.slice(0, c)))
  /** Breaks between words only; every column is at least as wide as its longest word. */
  const cells = (t: string, c: number) => t.split(' ').reduce<string[]>((ls, w) => {
    const more = `${ls.at(-1)} ${w}`
    if (ls.length && textW(more) <= ws[c] - PAD * 2 + 0.5) ls[ls.length - 1] = more
    else ls.push(w)
    return ls
  }, [])
  const deep = (r: string[]) => Math.max(1, ...r.map((t, c) => cells(t, c).length)) * LINE + 9

  const headH = Math.max(...steps.map((s) => deep(s.cols)))
  const ids = [...new Set(steps.flatMap((s) => s.rows.map((r) => r.id)))]
  const hs = ids.map((id) => Math.max(...steps.flatMap((s) => s.rows.filter((r) => r.id === id).map((r) => deep(r.cells)))))
  // A row stands where its step puts it: rows may be sorted in front of the reader.
  const total = Math.max(...steps.map((s) => sum(s.rows.map((r) => hs[ids.indexOf(r.id)]))))

  return {
    need: sum(least),
    h: headH + total,
    steps: steps.map((s) => {
      const out: Item[] = []
      const taps: Item[] = []
      const words = (t: string, c: number, y: number, h: number, id: string, cls: string, tone?: TablePanel['rows'][number]['tone']) => {
        const ls = cells(t, c)
        ls.forEach((w, i) => { if (w) out.push({ k: 'text', id: `${id}.${i}`, cls, x: xs[c] + PAD, y: y + h / 2 + (i - (ls.length - 1) / 2) * LINE, t: w, tone }) })
      }
      s.cols.forEach((t, c) => words(t, c, 0, headH, `head.${c}`, 'nt-th'))
      let y = headH
      out.push({ k: 'path', id: 'line', cls: 'nt-rule', d: line([left, y], [left + sum(ws), y]) })
      for (const r of s.rows) {
        const h = hs[ids.indexOf(r.id)]
        out.push({ k: 'rect', id: r.id, cls: 'nt-tr', x: left, y: y + 1.5, w: sum(ws), h: h - 3, r: 5, tone: r.tone })
        r.cells.forEach((t, c) => {
          const tone = r.tones?.[c]
          if (tone) out.push({ k: 'rect', id: `${r.id}.${c}.box`, cls: 'nt-td', x: xs[c] + 2, y: y + 2.5, w: ws[c] - 4, h: h - 5, r: 5, tone })
          words(t, c, y, h, `${r.id}.${c}`, 'nt-td-t', tone ?? r.tone)
        })
        if (r.tap) taps.push({ k: 'tap', id: `${r.id}.tap`, x: left, y, w: sum(ws), h, label: r.tap.label, set: r.tap.set })
        y += h
      }
      return [...out, ...taps]
    }),
  }
}
