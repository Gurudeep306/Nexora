/* What the figures of chapter 13 share: the schedule so far, the lock table, who waits for whom, and the words for each move of a run. */
import type { TablePanel } from '../../network/picture.ts'
import { db, type AnyPanel, type GraphPanel, type SchedulePanel, type Tone } from '../picture.ts'
import type { Lock, Moment, Run } from '../rules/locks.ts'
import { cycle, inColumn, items, orders, precedence, tooEarly, transactions, type Schedule, type Step } from '../rules/schedule.ts'

export const and = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : (a[0] ?? 'nobody'))
export const data = (s: Step[]) => s.filter((o) => 'rwca'.includes(o.act))
const list = (l: Lock[] = []) => l.map((o) => `${o.t} ${o.mode}`).join(', ')

/** The schedule as far as it has come. */
export function track(ts: string[], ops: Step[], tone: (o: Step, i: number) => Tone | undefined = () => undefined, names: Record<string, string> = {}): SchedulePanel {
  return { id: 's', kind: 'schedule', ts: ts.map((t) => ({ id: t, name: names[t] ?? t })), ops: ops.map((o, i) => ({ id: o.id, t: o.t, text: inColumn(o), tone: tone(o, i) })) }
}
export const lockTable = (xs: string[], m?: Moment, now?: string): TablePanel => ({
  id: 'l', kind: 'table', title: 'Lock table', beside: true, cols: ['Item', 'Held by', 'Waiting'],
  rows: xs.map((x) => ({ id: x, cells: [x, list(m?.held[x]) || 'free', list(m?.queue[x]) || '-'], tone: x === now ? 'now' : undefined })),
})
/** Arrows from the one who waits to the one it waits for, or from the earlier to the later one of a conflict. */
export const graph = (title: string, ts: string[], edges: { a: string; b: string }[], ring: string[] = []): GraphPanel => ({
  id: 'g', kind: 'graph', title, beside: true, nodes: ts.map((t) => ({ id: t, tone: ring.includes(t) ? 'bad' : undefined })),
  edges: edges.map((e) => ({ a: e.a, b: e.b, tone: ring.length && ring[(ring.indexOf(e.a) + 1) % ring.length] === e.b && ring.includes(e.a) ? 'bad' : undefined })),
})

/* ------------------------------------------------------------ values */

export type Values = Record<string, number>
export interface Money {
  start: Values
  /** What a write adds to the value its transaction has read, by step id: "w1A": 500. */
  add: Values
}
/** The database and everybody's own copy after these steps. */
export function values(ran: Step[], m: Money): { base: Values; copy: Record<string, Values> } {
  const base = { ...m.start }
  const copy: Record<string, Values> = {}
  const before: Record<string, [string, number][]> = {}
  for (const o of ran) {
    const mine = (copy[o.t] ??= {})
    if (o.act === 'r') mine[o.item!] = base[o.item!]
    if (o.act === 'w') {
      (before[o.t] ??= []).unshift([o.item!, base[o.item!]])
      base[o.item!] = mine[o.item!] = (mine[o.item!] ?? base[o.item!]) + (m.add[o.id] ?? 0)
    }
    if (o.act === 'a') for (const [x, v] of before[o.t] ?? []) base[x] = v
  }
  return { base, copy }
}
const valueTable = (xs: string[], ts: string[], ran: Step[], m: Money, now?: Step, names: Record<string, string> = {}): TablePanel => {
  const v = values(ran, m)
  const at = now?.act === 'w' ? 1 : now?.act === 'r' ? 2 + ts.indexOf(now.t) : -1
  return {
    id: 'v', kind: 'table', title: 'Values', beside: true, cols: ['Item', 'Database', ...ts.map((t) => `${t} knows`)],
    rows: xs.map((x) => ({ id: x, cells: [names[x] ? `${x}: ${names[x]}` : x, String(v.base[x]), ...ts.map((t) => String(v.copy[t]?.[x] ?? '-'))], tones: [undefined, undefined, ...ts.map(() => undefined)].map((_, i) => (now?.item === x && i === at ? 'now' as const : undefined)) })),
  }
}

/* -------------------------------------------------------------- beats */

/** One step of a figure: what one transaction does in one go. */
interface Beat { t: string; kind: 'go' | 'wait' | 'die'; again: boolean; woken: boolean; locks: Step[]; step?: Step; frees: Step[]; by: string[]; end: Moment }
function beats(run: Run): Beat[] {
  const out: Beat[] = []
  let again = false
  for (const m of run.moments) {
    if (m.what === 'again') {
      again = true
      continue
    }
    const b = out.at(-1)
    const open = !again && b?.kind === 'go' && b.t === m.t
    if (open && ((m.what === 'step' && !b.step && !b.frees.length) || m.what === 'free' || (m.what === 'lock' && !b.step && !m.woken))) {
      if (m.what === 'step') b.step = m.step
      else if (m.what === 'free') b.frees.push(m.step!)
      else b.locks.push(m.step!)
      b.end = m
      continue
    }
    out.push({ t: m.t, kind: m.what === 'wait' || m.what === 'die' ? m.what : 'go', again, woken: !!m.woken, locks: m.what === 'lock' ? [m.step!] : [], step: m.what === 'step' ? m.step : undefined, frees: m.what === 'free' ? [m.step!] : [], by: m.by, end: m })
    if (m.what === 'wait') out.at(-1)!.locks = [m.step!]
    again = false
  }
  return out
}
const modeOf = (o: Step) => (o.act === 'x' ? 'X' : 'S')
const does = (o: Step, known: boolean) => (o.act === 'c' ? 'commits' : o.act === 'a' ? 'is rolled back' : `${o.act === 'r' ? 'reads' : 'writes'} ${known ? 'it' : o.item}`)

function words(b: Beat, was: Moment | undefined, o: Shown): [string, string] {
  const back = and(b.frees.map((f) => f.item!))
  const freed = !b.frees.length ? '' : b.step && 'ca'.includes(b.step.act) ? ` Its lock${b.frees.length > 1 ? 's are' : ' is'} given back: ${back}.` : o.each ? ' The lock is given back at once.' : ` It will ask for nothing more, so ${back} is given back.`
  if (b.kind === 'wait') {
    const x = b.locks[0].item!
    const holds = b.by.filter((t) => was?.held[x]?.some((l) => l.t === t && t !== b.t))
    return [`${b.t} has to wait for ${x}`, `It asks for lock-${modeOf(b.locks[0])}(${x}). ${holds.length ? `${and(holds)} ${holds.length > 1 ? 'hold' : 'holds'} a lock on ${x} that does not go with it.` : `${and(b.by)} came first and is still waiting.`}`]
  }
  if (b.kind === 'die') {
    if (o.prevent === 'wound-wait') return [`${b.by[0]} wounds ${b.t}`, `${b.by[0]} is older, and the older one never waits here. ${b.t} is rolled back, and its locks are free.`]
    if (o.prevent === 'wait-die') return [`${b.t} dies`, `${b.t} is younger than ${and(b.by)}, and a younger one may not wait here. It is rolled back, and its locks are free.`]
    return [`A deadlock: ${b.t} is the victim`, `${and([b.t, ...b.by].sort())} waited in a circle. One of them has to go: ${b.t} is the youngest and has the least work to lose.`]
  }
  const start = b.again ? `${b.t} starts again` : ''
  const old = b.again && o.prevent ? ' It keeps its old number, so it is older than all who come later.' : ''
  if (!b.locks.length) {
    if (!b.step) return [`${b.t} unlocks ${back}`, 'Others may have it from now on.']
    const why = b.step.act === 'c' ? `${b.t} has finished.` : b.step.act === 'a' ? 'Its writes are taken back.' : o.free ? (b.step.act === 'r' ? 'It keeps the value in its own memory.' : 'It writes what it has worked out from its own copy.') : was?.held[b.step.item!]?.some((l) => l.t === b.t) ? `It has the lock on ${b.step.item} already.` : 'This read asks for no lock at all.'
    return [`${start ? `${start}: it` : b.t} ${does(b.step, false)}`, why + freed + old]
  }
  const x = b.locks[0].item!
  const others = b.end.held[x]?.filter((l) => l.t !== b.t) ?? []
  const had = was?.held[x]?.some((l) => l.t === b.t)
  const why = b.woken ? `${x} is free for it now, so it gets lock-${modeOf(b.locks[0])}(${x}).` : had ? `It turns its S lock into an X lock: nobody else holds ${x}.` : others.length ? `${and(others.map((l) => l.t))} only ${others.length > 1 ? 'read' : 'reads'} ${x}. Two S locks go together.` : `${x} is free, so it gets lock-${modeOf(b.locks[0])}(${x}).`
  return [`${start ? `${start}: it` : b.woken ? `${b.t} goes on: it` : b.t} locks ${and(b.locks.map((l) => l.item!))}${b.step ? ` and ${does(b.step, b.step.item === x)}` : ''}`, why + freed + old]
}

/* --------------------------------------------------------------- play */

export interface Shown {
  /** Which panels stand beside the schedule. */
  show: ('locks' | 'waits' | 'values' | 'order')[]
  money?: Money
  /** What an item is, for the table of values. */
  names?: Record<string, string>
  /** Locks and unlocks stand in the schedule too. */
  fine?: boolean
  /** No locks are used at all. */
  free?: boolean
  /** A lock around each access. */
  each?: boolean
  prevent?: 'wait-die' | 'wound-wait'
}
/** Writes a run of the lock manager into a figure. `last` says how it ended. */
export function play(title: string, s: Schedule, run: Run, o: Shown, last: (n: ReturnType<typeof db>, panels: (extra?: AnyPanel) => AnyPanel[]) => void) {
  const n = db(title)
  const [ts, xs] = [transactions(s), items(s)]
  const at = (m?: Moment, now?: Step, side?: AnyPanel): AnyPanel[] => {
    const ran = m?.ran ?? []
    const more: AnyPanel[] = o.show.map((k) => (k === 'locks' ? lockTable(xs, m, now?.item) : k === 'values' ? valueTable(xs, ts, data(ran), o.money!, now, o.names) : k === 'order' ? conflictsOf(ts, ran) : graph('Who waits for whom', ts, m?.waits ?? [], run.stuck && m === run.moments.at(-1) ? run.stuck : [])))
    // The last step may put a picture of its own in the last place.
    if (side) more[more.length - 1] = side
    return [track(ts, o.fine ? ran : data(ran), (q) => (q.id === now?.id ? 'now' : undefined)), ...more]
  }
  const all = beats(run)
  let was: Moment | undefined
  for (const b of all) {
    const [name, why] = words(b, was, o)
    n.step(name, why, at(b.end, b.step ?? b.locks[0] ?? b.frees[0]))
    was = b.end
  }
  last(n, (side) => at(run.moments.at(-1), undefined, side))
  return n.done()
}
const conflictsOf = (ts: string[], ran: Step[]) => graph('Order of the conflicts', ts, precedence(data(ran)).map((e) => ({ a: e.a, b: e.b })), cycle(data(ran)) ?? [])
/** The end that asks: is it as good as one after another? */
export function verdict(n: ReturnType<typeof db>, run: Run, panels: () => AnyPanel[]) {
  if (run.stuck) return n.step(`Nobody can go on`, `${run.stuck.map((t, i) => `${t} waits for ${run.stuck![(i + 1) % run.stuck!.length]}`).join(', ')}. No lock will ever be given back: a deadlock.`, panels(), { result: `deadlock of ${and([...run.stuck].sort())}` })
  const d = data(run.ran)
  const ring = cycle(d)
  const early = tooEarly(d).find((r) => d.some((q) => q.act === 'a' && q.t === d[r.from].t))
  if (early) return n.step(`${d[early.at].t} cannot be taken back`, `It read ${d[early.at].item} from ${d[early.from].t} and has committed. Then ${d[early.from].t} was rolled back, and the value that ${d[early.at].t} used never was.`, panels(), { result: 'not recoverable' })
  return n.step(ring ? 'The conflicts run in a circle' : 'As good as one after the other', ring ? `${ring.map((t, i) => `${t} comes before ${ring[(i + 1) % ring.length]}`).join(', ')}. No serial order fits, so this schedule is not serializable.` : `The result is that of the order ${orders(d)[0].join(', ')}.`, panels(), { result: ring ? 'not serializable' : 'serializable' })
}
