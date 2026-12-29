/* Sessions of a database client side by side: what each one sends, what comes back, and time running down through all of them. */
import type { SessionsPanel } from '../picture.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import { missing, mono, sans, union } from './shape.ts'

const LINE = 15
const PAD = 7
const GAP = 8
const HEAD = 26
/** The widest one session gets: a statement reads best in two or three lines. */
const MOST = 270

/** Code broken between words; what does not fit a line alone keeps it. */
const code = (t: string, max: number) => t.split(' ').reduce<string[]>((ls, w) => {
  const more = `${ls.at(-1)} ${w}`
  if (ls.length && mono(more, 11.5) <= max) ls[ls.length - 1] = more
  else ls.push(w)
  return ls
}, [])

export const layout: Layout<SessionsPanel> = (steps, width) => {
  const ts = union(steps.map((s) => s.ts), (t) => t.id)
  const all = steps.flatMap((s) => s.lines)
  const word = Math.max(...all.flatMap((l) => [...l.sql.split(' '), l.out ?? ''].map((w) => mono(w, 11.5))), ...steps.flatMap((s) => s.ts.map((t) => sans(t.name ?? t.id, 12.5))))
  const least = word + PAD * 2 + 4
  const w = Math.min(MOST, Math.max(least, (width - GAP * (ts.length - 1)) / ts.length))
  const left = Math.max(0, (width - w * ts.length - GAP * (ts.length - 1)) / 2)
  const x = (t: string) => left + ts.indexOf(t) * (w + GAP)
  // Lines of the same moment stand side by side; each moment is as high as its longest line.
  const ats = [...new Set(all.map((l) => l.at))].sort((a, b) => a - b)
  const deep = new Map(ats.map((at) => [at, Math.max(...all.filter((l) => l.at === at).map((l) => code(l.sql, w - PAD * 2 - 4).length + (l.out ? 1 : 0))) * LINE + 9]))
  const top = new Map<number, number>()
  let y = HEAD + 4
  for (const at of ats) { top.set(at, y); y += deep.get(at)! + 2 }
  const h = y + 4
  return {
    need: least * ts.length + GAP * (ts.length - 1), h,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const t of s.ts) {
        out.push({ k: 'rect', id: `t.${t.id}`, cls: 'db-session', x: x(t.id), y: 0.5, w, h: h - 1, r: 5 }, { k: 'path', id: `t.${t.id}.bar`, cls: 'db-lines', d: line([x(t.id), HEAD], [x(t.id) + w, HEAD]) })
        out.push({ k: 'text', id: `t.${t.id}.name`, cls: 'db-tx', x: x(t.id) + PAD + 2, y: HEAD / 2, t: t.name ?? t.id, tone: t.tone })
      }
      for (const l of s.lines) {
        const [lx, ly] = [x(l.t), top.get(l.at)!]
        const ws = code(l.sql, w - PAD * 2 - 4)
        const tall = (ws.length + (l.out ? 1 : 0)) * LINE + 8
        if (l.tone) out.push({ k: 'rect', id: `${l.id}.box`, cls: 'db-said', x: lx + 3, y: ly, w: w - 6, h: tall, r: 4, tone: l.tone })
        ws.forEach((t, i) => out.push({ k: 'text', id: `${l.id}.${i}`, cls: 'db-sql', x: lx + PAD + 2, y: ly + 4 + (i + 0.5) * LINE, t }))
        if (l.out) out.push({ k: 'text', id: `${l.id}.out`, cls: 'db-out', x: lx + PAD + 2, y: ly + 4 + (ws.length + 0.5) * LINE, t: l.out, tone: l.tone })
      }
      return out
    }),
  }
}

export const sessionsProblems = (p: SessionsPanel): string[] => [
  ...missing(p.lines.map((l) => l.t), p.ts.map((t) => t.id)).map((m) => `${p.id}: a line of ${m}, which has no session`),
  ...(p.ts.length > 3 ? [`${p.id}: ${p.ts.length} sessions; at most 3`] : []),
  ...(new Set(p.lines.map((l) => `${l.t}.${l.at}`)).size < p.lines.length ? [`${p.id}: two lines of one session at the same moment`] : []),
]
