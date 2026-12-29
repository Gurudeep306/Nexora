/* A statement. Long lines break, at a clause where they can, and are indented. */
import { bits, type Bit } from '../../sql/lens/bits.ts'
import { tokens } from '../../sql/lens/tokens.ts'
import { textWidth } from '../layout.ts'
import type { Item, Layout } from '../network/panels/item.ts'
import type { SqlPanel } from './panels.ts'

const SIZE = 12.5
const LINE = 21
const PAD = 5
const BREAK: ReadonlySet<string> = new Set('from where group having order limit offset window union intersect except join left right full inner cross natural and or on set values returning'.split(' '))

interface Line { from: number; to: number; indent: number; /** Room above it for the empty lines so far. */ down: number }
/** An empty line takes less room than a written one. */
const EMPTY = 11

/** The lines on the stage: those of the text, cut where they are longer than `most` letters. */
export function lines(sql: string, most: number): Line[] {
  const ts = tokens(sql)
  const out: Line[] = []
  let [at, down] = [0, 0]
  for (const l of sql.split('\n')) {
    const [start, end] = [at, at + l.length]
    at = end + 1
    if (!l.trim()) {
      if (out.length) down += EMPTY
      continue
    }
    let from = start + l.search(/\S/)
    let indent = from - start
    const deeper = Math.min(indent + 2, Math.max(0, most - 14))
    indent = Math.min(indent, Math.max(0, most - 14))
    const last = start + l.trimEnd().length
    while (last - from > most - indent) {
      const room = from + most - indent
      const words = ts.filter((t) => t.from > from && t.from < last && /\s/.test(sql[t.from - 1]))
      const fit = words.filter((t) => sql.slice(from, t.from).trimEnd().length + from <= room)
      const low = Math.min(...fit.map((t) => t.depth))
      const clause = fit.filter((t) => t.k === 'word' && BREAK.has(t.v) && t.depth === low && !(t.v === 'join' && /\b(left|right|full|inner|cross|natural)\s+$/i.test(sql.slice(from, t.from))))
      const cut = (clause.at(-1) ?? fit.at(-1))?.from ?? room
      out.push({ from, to: from + sql.slice(from, cut).trimEnd().length, indent, down })
      from = cut
      indent = deeper
    }
    out.push({ from, to: last, indent, down })
  }
  return out
}

export const layout: Layout<SqlPanel> = (steps, width) => {
  const char = textWidth('0', SIZE, true, 500)
  const most = Math.max(16, Math.floor((width - PAD * 2) / char))
  const all = new Map<string, { ls: Line[]; bs: Bit[] }>()
  for (const s of steps) if (!all.has(s.text)) all.set(s.text, { ls: lines(s.text, most), bs: bits(s.text) })
  const longest = Math.max(...[...all.values()].flatMap(({ ls }) => ls.map((l) => l.to - l.from + l.indent)))
  // Another statement in its place is another thing: it fades in.
  const name = [...all.keys()]
  return {
    h: Math.max(...[...all.values()].map((x) => x.ls.length * LINE + (x.ls.at(-1)?.down ?? 0))) + 4,
    need: longest * char + PAD * 2,
    steps: steps.map((s) => {
      const { ls, bs } = all.get(s.text)!
      const n = name.indexOf(s.text) ? `${name.indexOf(s.text)}:` : ''
      const out: Item[] = []
      const x = (l: Line, i: number) => PAD + (l.indent + i - l.from) * char
      const count = new Map<string, number>()
      const next = (t: string) => count.set(t, (count.get(t) ?? -1) + 1).get(t)
      const lights = (s.lit ?? []).flatMap((m) =>
        ls.flatMap((l, row) => {
          const [a, b] = [Math.max(l.from, m.from), Math.min(l.to, m.to)]
          const inside = s.text.slice(a, b)
          if (a >= b || !inside.trim()) return []
          const from = a + inside.search(/\S/)
          const to = a + inside.trimEnd().length
          return [{ tone: m.tone ?? ('now' as const), x: x(l, from) - 4, y: row * LINE + l.down + 1.5, w: (to - from) * char + 8 }]
        }),
      )
      // The quiet ones lie under this step's.
      for (const l of [...lights].sort((a, b) => Number(a.tone === 'now') - Number(b.tone === 'now'))) out.push({ k: 'rect', id: `lit.${l.tone}.${next(l.tone)}`, cls: 'sq-lit', x: l.x, y: l.y, w: l.w, h: LINE - 3, r: 5, tone: l.tone })
      ls.forEach((l, row) => {
        for (const b of bs) {
          const [from, to] = [Math.max(l.from, b.from), Math.min(l.to, b.to)]
          if (from >= to) continue
          // Several spaces in a row shrink to one in SVG, so the words stand one by one. So do the signs of algebra: another face may draw them wider.
          for (const m of s.text.slice(from, to).matchAll(/[\u2200-\u22ff]|[^\s\u2200-\u22ff]+(?: [^\s\u2200-\u22ff]+)*/g)) out.push({ k: 'text', id: `t.${n}${from + m.index}`, cls: `sq-t ${b.cls}`, x: x(l, from + m.index), y: row * LINE + l.down + LINE / 2, t: m[0] })
        }
      })
      return out
    }),
  }
}

export function problems(p: SqlPanel): string[] {
  return (p.lit ?? []).some((l) => l.from < 0 || l.to > p.text.length || l.from >= l.to) ? ['a light lies outside the statement'] : []
}
