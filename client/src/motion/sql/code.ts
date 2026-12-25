/* A statement. Long lines break, at a clause where they can, and are indented. */
import { KEYWORDS } from '../../sql/lens/keywords.ts'
import { tokens } from '../../sql/lens/tokens.ts'
import { textWidth } from '../layout.ts'
import type { Item, Layout } from '../network/panels/item.ts'
import type { SqlPanel } from './panels.ts'

const SIZE = 12.5
const LINE = 21
const PAD = 5
const BREAK: ReadonlySet<string> = new Set('from where group having order limit offset window union intersect except join left right full inner cross natural and or on set values returning'.split(' '))

interface Bit { from: number; to: number; cls: string }
interface Line { from: number; to: number; indent: number }

export function bits(sql: string): Bit[] {
  const out: Bit[] = []
  const add = (from: number, to: number, cls: string) => {
    const last = out.at(-1)
    if (from >= to) return
    // Neighbours of one colour on one line are one piece of text.
    if (last && last.cls === cls && !sql.slice(last.to, from).trim() && !sql.slice(last.from, to).includes('\n')) last.to = to
    else out.push({ from, to, cls })
  }
  /** What stands between two words: spaces, or a comment. */
  const between = (from: number, to: number) => {
    for (const m of sql.slice(from, to).matchAll(/--[^\n]*|\/\*[^]*?\*\/|\S+/g)) {
      let at = from + m.index
      for (const l of m[0].split('\n')) {
        add(at, at + l.length, 'sq-quiet')
        at += l.length + 1
      }
    }
  }
  let at = 0
  for (const t of tokens(sql)) {
    between(at, t.from)
    add(t.from, t.to, t.k === 'word' ? (KEYWORDS.has(t.v) ? 'sq-key' : 'sq-name') : t.k === 'string' || t.k === 'number' ? 'sq-value' : t.k === 'quoted' ? 'sq-name' : 'sq-quiet')
    at = t.to
  }
  between(at, sql.length)
  return out
}

/** The lines on the stage: those of the text, cut where they are longer than `most` letters. */
export function lines(sql: string, most: number): Line[] {
  const ts = tokens(sql)
  const out: Line[] = []
  let at = 0
  for (const l of sql.split('\n')) {
    const [start, end] = [at, at + l.length]
    at = end + 1
    if (!l.trim()) continue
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
      out.push({ from, to: from + sql.slice(from, cut).trimEnd().length, indent })
      from = cut
      indent = deeper
    }
    out.push({ from, to: last, indent })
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
    h: Math.max(...[...all.values()].map((x) => x.ls.length)) * LINE + 4,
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
          return [{ tone: m.tone ?? ('now' as const), x: x(l, from) - 4, y: row * LINE + 1.5, w: (to - from) * char + 8 }]
        }),
      )
      // The quiet ones lie under this step's.
      for (const l of [...lights].sort((a, b) => Number(a.tone === 'now') - Number(b.tone === 'now'))) out.push({ k: 'rect', id: `lit.${l.tone}.${next(l.tone)}`, cls: 'sq-lit', x: l.x, y: l.y, w: l.w, h: LINE - 3, r: 5, tone: l.tone })
      ls.forEach((l, row) => {
        for (const b of bs) {
          const [from, to] = [Math.max(l.from, b.from), Math.min(l.to, b.to)]
          if (from >= to) continue
          // Several spaces in a row shrink to one in SVG, so the words stand one by one.
          for (const m of s.text.slice(from, to).matchAll(/\S+(?: \S+)*/g)) out.push({ k: 'text', id: `t.${n}${from + m.index}`, cls: `sq-t ${b.cls}`, x: x(l, from + m.index), y: row * LINE + LINE / 2, t: m[0] })
        }
      })
      return out
    }),
  }
}

export function problems(p: SqlPanel): string[] {
  return (p.lit ?? []).some((l) => l.from < 0 || l.to > p.text.length || l.from >= l.to) ? ['a light lies outside the statement'] : []
}
