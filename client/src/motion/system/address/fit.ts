/* Programs come and go, and each needs one hole that is large enough. The rule chooses it, or the reader. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type NetLesson, type PicksPanel, type SharedPanel, type StripsPanel } from '../picture.ts'
import { holes, readEvents, run, type Block, type Fit, type Moment } from '../rules/holes.ts'

export interface Told { total: number; runs: string[] }
const RULES: Record<Fit, [name: string, say: string]> = {
  first: ['First fit', 'The first hole that is large enough'],
  best: ['Best fit', 'The smallest hole that is large enough'],
  worst: ['Worst fit', 'The largest hole of all'],
  next: ['Next fit', 'Go on from the last place used'],
}
const ORDER: Fit[] = ['first', 'best', 'worst', 'next']
export const controls = (d: Told): Control[] => [
  { kind: 'text', key: 'run', label: 'Who comes, who ends', tries: d.runs, max: 90 },
  { kind: 'choice', key: 'pack', label: 'When no hole is large enough', options: [['no', 'turn it away'], ['yes', 'push all together']] },
  { kind: 'tap', key: 'rule', label: 'Rule', options: [...ORDER, 'mine'], value: 'first' },
]
const stamp = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)
const kb = (n: number) => `${n} KB`
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export function fit(d: Told, input: Input): NetLesson {
  const events = readEvents(input.run, d.total)
  const pack = input.pack === 'yes'
  const id = stamp(`${input.run}/${input.pack}`)
  const m = input.rule.match(/^mine(?::(\w+):(\d*))?$/)
  const rule: Fit | 'mine' = m ? 'mine' : (input.rule as Fit)
  const chosen = m && m[1] === id ? [...m[2]].map(Number) : []
  const { seen, asks, fits } = run(events, d.total, rule, { pack, mine: chosen })
  const come = events.filter((e) => e.size).length
  const inside = (list: Moment[]) => list.filter((x) => x.ev.size && !x.refused).length
  const strip = (blocks: Block[], o: { now?: string; holes?: 'seen' | 'tap' | number; need?: number; waits?: { name: string; size: number; bad?: boolean } } = {}): StripsPanel => ({
    id: 'mem', kind: 'strips',
    cols: [{
      id: 'm', name: `Memory, ${kb(d.total)}`, max: d.total,
      blocks: blocks.map((b) => ({ id: b.name, name: b.name, note: kb(b.size), from: b.at, to: b.at + b.size, tone: b.name === o.now ? ('now' as const) : undefined })),
      holes: holes(blocks, d.total).map((h) => {
        const ok = o.need !== undefined && h.size >= o.need
        const k = ok ? fits!.findIndex((x) => x.at === h.at) : -1
        return { id: String(h.at), from: h.at, to: h.at + h.size, note: kb(h.size), tone: ok ? ('seen' as const) : undefined, tap: ok && o.holes === 'tap' ? { label: `Put it into the hole of ${kb(h.size)} at ${h.at}`, set: { key: 'rule', value: `mine:${id}:${chosen.join('')}${k}` } } : undefined }
      }),
    }],
    waits: o.waits && { id: o.waits.name, name: o.waits.name, note: kb(o.waits.size), size: o.waits.size, tone: o.waits.bad ? 'bad' : 'now' },
  })
  const free = (blocks: Block[]): SharedPanel => {
    const hs = holes(blocks, d.total)
    return { id: 'free', kind: 'shared', cells: [{ id: 'all', name: 'free in all', v: kb(hs.reduce((a, h) => a + h.size, 0)), own: true }, { id: 'big', name: 'largest hole', v: kb(Math.max(0, ...hs.map((h) => h.size))), own: true }] }
  }
  const soFar = inside(seen)
  const picks = (): PicksPanel => ({
    id: 'rules', kind: 'picks', beside: true, title: 'How many get in? Tap a rule',
    rows: [
      ...ORDER.map((r) => { const got = inside(run(events, d.total, r, { pack }).seen); return { id: r, name: RULES[r][0], say: RULES[r][1], v: `${got} of ${come}`, share: got / come, tone: r === rule ? ('now' as const) : undefined, set: { key: 'rule', value: r } } }),
      { id: 'mine', name: 'You', say: rule === 'mine' ? 'Tap the hole it should take' : 'Choose the holes yourself', v: rule === 'mine' ? `${soFar} of ${come}` : 'play', share: rule === 'mine' ? soFar / come : 0, tone: rule === 'mine' ? ('now' as const) : undefined, set: { key: 'rule', value: 'mine' } },
    ],
  })
  const c = system('Which hole does it take')
  const at: number[] = []
  let step = 0
  const tell = (name: string, why: string, s: StripsPanel, blocks: Block[], result?: string) => { c.step(name, why, [s, picks(), free(blocks)], { result }); step++ }
  // The first arrivals fill an empty memory from the top: nothing to choose, so they are told together.
  let start = 0
  while (start < seen.length && seen[start].ev.size && seen[start].fits.length === 1 && holes(seen[start].before, d.total).length === 1) start++
  const end = `${soFar} of ${come} got in`
  const done = (i: number) => (asks === undefined && i === seen.length - 1 ? end : undefined)
  if (start) {
    const names = seen.slice(0, start).map((x) => x.ev.name)
    const s = seen[start - 1].after
    tell(`${list(names)} ${names.length > 1 ? 'move' : 'moves'} in`, names.length > 1 ? 'Memory is empty at first, so there is nothing to choose: one goes in behind the other.' : 'Memory is empty at first, so there is nothing to choose.', strip(s), s, done(start - 1))
  }
  seen.forEach((x, i) => {
    if (i < start) return
    const e = x.ev
    const all = holes(x.before, d.total)
    if (e.size === undefined) {
      const was = x.before.find((b) => b.name === e.name)
      const merged = was && holes(x.after, d.total).find((h) => h.at <= was.at && h.at + h.size >= was.at + was.size)!
      tell(was ? `${e.name} ends` : `${e.name} never got in`, was ? (merged!.size > was.size ? `Its ${kb(was.size)} are free again. A neighbour was free already, so they become one hole of ${kb(merged!.size)}.` : `Its ${kb(was.size)} are free again: a hole between those who stay.`) : 'It was turned away before, so nothing changes in memory.', strip(x.after), x.after, done(i))
      return
    }
    const waits = { name: e.name, size: e.size }
    const sizes = `The holes: ${list(all.map((h) => kb(h.size)))}.`
    if (x.refused || x.packed) {
      const F = all.reduce((a, h) => a + h.size, 0)
      const big = Math.max(0, ...all.map((h) => h.size))
      tell(`${e.name} needs ${kb(e.size)}: no hole is large enough`, F >= e.size ? `${kb(F)} are free, more than enough, but in pieces: the largest is ${kb(big)}. This is external fragmentation.` : `Only ${kb(F)} are free in all. Pushing blocks together would not help either.`, strip(x.before, { waits: { ...waits, bad: true } }), x.before, x.packed ? undefined : done(i))
      if (!x.packed) return
      tell('All blocks are pushed together', `Compaction: every program is copied to a lower address, and its base register gets the new value. The holes become one of ${kb(F)}. Nobody works while this happens.`, strip(x.packed, { waits }), x.packed)
      tell(`${e.name} moves in`, 'One large hole is left, and now it fits.', strip(x.after, { now: e.name }), x.after, done(i))
      return
    }
    const h = x.took!
    const rest = h.size - e.size
    const left = rest ? ` ${kb(rest)} of it stay free.` : ' It fits exactly.'
    const why = x.fits.length === 1 ? `Only the hole of ${kb(h.size)} is large enough.` : rule === 'first' ? `${sizes} From the top, the one of ${kb(h.size)} is the first that is large enough.` : rule === 'best' ? `${sizes} The one of ${kb(h.size)} is the smallest that is large enough.` : rule === 'worst' ? `${sizes} It takes the largest, ${kb(h.size)}.` : rule === 'next' ? `${sizes} Going on from the last place used, the first that is large enough has ${kb(h.size)}.` : `You chose the hole of ${kb(h.size)}.`
    tell(`${e.name} needs ${kb(e.size)}`, `${sizes} Yellow ones are large enough.`, { ...strip(x.before, { waits, need: undefined }), cols: strip(x.before, { waits }).cols.map((col) => ({ ...col, holes: col.holes!.map((q) => ({ ...q, tone: q.to - q.from >= e.size! ? (Number(q.id) === h.at ? ('now' as const) : ('seen' as const)) : undefined })) })) }, x.before)
    if (rule === 'mine' && x.fits.length > 1) at.push(step)
    tell(`${e.name} goes to address ${h.at}`, why + left, strip(x.after, { now: e.name }), x.after, done(i))
  })
  if (asks !== undefined) {
    const e = events[asks]
    const before = seen.at(-1)?.after ?? []
    tell(`${e.name} needs ${kb(e.size!)}. Which hole?`, 'Tap one of the yellow holes. Think of those who are still to come.', strip(before, { holes: 'tap', need: e.size, waits: { name: e.name, size: e.size! } }), before)
  }
  const lesson = c.done()
  if (chosen.length && at.length) Object.assign(lesson, { at: at[Math.min(chosen.length, at.length) - 1], on: true })
  return lesson
}

