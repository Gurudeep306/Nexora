/* Programs or database sessions side by side, each in its own window, with one time for all: what stands higher happened earlier. */
import type { SessionLine, SessionsPanel } from '../picture.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import { mono, missing, sans, union } from './shape.ts'

const SIZE = 11
const LINE = 15
const HEAD = 25
const GAP = 10
const PAD = 8
/** Room for the prompt sign before an order. */
const SIGN = 11

/** Mono text broken into lines; a word longer than the line stays whole. */
const wrap = (t: string, max: number) =>
  t.split(' ').reduce<string[]>((ls, w) => {
    const more = `${ls.at(-1)} ${w}`
    if (ls.length && mono(more, SIZE) <= max) ls[ls.length - 1] = more
    else ls.push(w)
    return ls
  }, [])

export const layout: Layout<SessionsPanel> = (steps, width) => {
  const who = union(steps.map((s) => s.who), (w) => w.id)
  const w = Math.min(360, (width - GAP * (who.length - 1)) / who.length)
  const left = (width - w * who.length - GAP * (who.length - 1)) / 2
  const x = (id: string) => left + who.indexOf(id) * (w + GAP)
  const room = w - PAD * 2 - SIGN
  const parts = (l: SessionLine) => ({ does: wrap(l.does, room), says: l.says ? wrap(l.says, room) : [] })
  const high = (l: SessionLine) => { const p = parts(l); return (p.does.length + p.says.length) * LINE + 11 }
  // An entry keeps its height while its answer is still missing, so nothing below it moves.
  const moment = (l: SessionLine) => l.at ?? l.id
  const most = new Map<number | string, number>()
  for (const l of steps.flatMap((s) => s.lines)) most.set(moment(l), Math.max(most.get(moment(l)) ?? 0, high(l)))
  const h = HEAD + 6 + Math.max(...steps.map((s) => [...new Set(s.lines.map(moment))].reduce<number>((a, m) => a + most.get(m)!, 0)))
  const word = Math.max(...steps.flatMap((s) => s.lines.flatMap((l) => [l.does, l.says ?? ''].flatMap((t) => t.split(' ')).map((t) => mono(t, SIZE)))), 40)
  return {
    need: (word + PAD * 2 + SIGN) * who.length + GAP * (who.length - 1), h: h + 2,
    steps: steps.map((s) => {
      const out: Item[] = []
      const texts: Item[] = []
      for (const p of s.who) {
        out.push({ k: 'rect', id: `${p.id}.win`, cls: 'db-win', x: x(p.id), y: 0, w, h, r: 5, tone: p.tone })
        out.push({ k: 'rect', id: `${p.id}.bar`, cls: 'db-headbar', x: x(p.id) + 0.5, y: 0.5, w: w - 1, h: HEAD - 1, r: 4 })
        texts.push({ k: 'text', id: `${p.id}.name`, cls: 'db-table', x: x(p.id) + PAD, y: HEAD / 2, t: p.name, tone: p.tone })
        if (p.note && sans(p.note, 11) + mono(p.name, 12) + PAD * 3 <= w) texts.push({ k: 'text', id: `${p.id}.note`, cls: 'db-said', x: x(p.id) + w - PAD, y: HEAD / 2, t: p.note, anchor: 'end' })
      }
      let y = HEAD + 5
      s.lines.forEach((l, li) => {
        const p = parts(l)
        const x0 = x(l.who)
        const all = most.get(moment(l))!
        if (l.tone) out.push({ k: 'rect', id: `${l.id}.lit`, cls: 'db-now', x: x0 + 1, y, w: w - 2, h: all - 3, r: 0, tone: l.tone })
        texts.push({ k: 'text', id: `${l.id}.sign`, cls: 'db-sign', x: x0 + PAD, y: y + 4 + LINE / 2, t: '>' })
        p.does.forEach((t, i) => texts.push({ k: 'text', id: `${l.id}.do.${i}`, cls: 'db-do', x: x0 + PAD + SIGN, y: y + 4 + (i + 0.5) * LINE, t }))
        p.says.forEach((t, i) => texts.push({ k: 'text', id: `${l.id}.say.${i}`, cls: l.wait ? 'db-said db-wait' : 'db-said', x: x0 + PAD + SIGN, y: y + 4 + (p.does.length + i + 0.5) * LINE, t, tone: l.tone === 'bad' ? 'bad' : undefined, from: i ? undefined : l.from }))
        if (!s.lines[li + 1] || moment(s.lines[li + 1]) !== moment(l)) y += all
      })
      return [...out, ...texts]
    }),
  }
}

export function sessionsProblems(p: SessionsPanel): string[] {
  const out = missing(p.lines.map((l) => l.who), p.who.map((w) => w.id)).map((m) => `${p.id}: a line of ${m}, which has no window`)
  if (p.who.length > 3) out.push(`${p.id}: ${p.who.length} windows; at most 3`)
  if (p.lines.length > 14) out.push(`${p.id}: ${p.lines.length} lines; at most 14`)
  return out
}
