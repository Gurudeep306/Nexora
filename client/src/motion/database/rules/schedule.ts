/*
  Schedules, worked out: reading one, conflicts, the precedence graph, serial orders, who reads from whom, and the classes of
  recoverability. Chapters 12 and 13 ask here, so nothing is typed by hand. No drawing in this file.

    const s = parse('r1(X) w2(X) w1(Y) c1 c2')
    conflicts(s)      // the pairs that may not change places
    cycle(s)          // the transactions of a circle, or null
    orders(s)         // every serial order it is conflict equivalent to

  tests/database-schedule.test.js compares it with content/gate-notes/_checks/dbms/_lib_schedule.py, which works from the definitions.
*/

/** r reads, w writes, c commits, a aborts. s, x and u ask for a shared lock, an exclusive lock, and unlock (chapter 13). */
export type Act = 'r' | 'w' | 'c' | 'a' | 's' | 'x' | 'u'
export interface Step {
  /** Stays the same when the step changes its place: "r1X", "r1X'" for the second time. */
  id: string
  /** "T1". */
  t: string
  act: Act
  /** The data item; commit and abort have none. */
  item?: string
}
export type Schedule = Step[]

const NEEDS_ITEM = 'rwsxu'
/** "r1(X) w2(Y) c1", also "R1(X); W2(Y)", "r1[X]" and "commit1". `acts`: what may stand in it. */
export function parse(text: string, acts = 'rwca'): Schedule {
  const seen = new Map<string, number>()
  const out: Schedule = []
  const rest = text.replace(/commit/gi, 'c').replace(/abort/gi, 'a').replace(/([a-z])_?\{?(\d+)\}?\s*[([]\s*([A-Za-z]\w*)\s*[)\]]|([ca])_?\(?T?_?(\d+)\)?/gi, (_all, a, n, item, end, m) => {
    const act = (a ?? end).toLowerCase() as Act
    if (!acts.includes(act) || (item && !NEEDS_ITEM.includes(act))) throw new Error(`“${_all.trim()}” is not a step here. Write r1(X), w2(X), c1 or a2.`)
    const key = `${act}${n ?? m}${item ?? ''}`
    const times = seen.get(key) ?? 0
    seen.set(key, times + 1)
    out.push({ id: key + "'".repeat(times), t: `T${n ?? m}`, act, ...(item ? { item } : {}) })
    return ''
  })
  const left = rest.replace(/[\s;,.]+/g, ' ').trim()
  if (left) throw new Error(`“${left.split(' ')[0]}” is not a step. Write r1(X), w2(X), c1 or a2.`)
  if (!out.length) throw new Error('Write at least one step, for example r1(X).')
  const over = new Set<string>()
  for (const s of out) {
    if (over.has(s.t)) throw new Error(`${s.t} has ended already. Nothing of it can come after its commit or abort.`)
    if (s.act === 'c' || s.act === 'a') over.add(s.t)
  }
  return out
}

/** "r1(X)", "c1". */
export const name = (s: Step) => `${s.act}${s.t.slice(1)}${s.item ? `(${s.item})` : ''}`
/** The same in TeX: "r_1(X)". */
export const tex = (s: Step) => `${s.act}_{${s.t.slice(1)}}${s.item ? `(${s.item})` : ''}`
const WORDS: Record<Act, string> = { r: 'R', w: 'W', c: 'commit', a: 'abort', s: 'lock-S', x: 'lock-X', u: 'unlock' }
/** What stands in the column of its transaction: "R(X)", "commit", "lock-S(X)". */
export const inColumn = (s: Step) => `${WORDS[s.act]}${s.item ? `(${s.item})` : ''}`
export const write = (s: Schedule) => s.map(name).join(' ')

/** The transactions, by number. */
export const transactions = (s: Schedule) => [...new Set(s.map((o) => o.t))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
export const items = (s: Schedule) => [...new Set(s.flatMap((o) => (o.item ? [o.item] : [])))].sort()
/** The steps of one transaction, in their order: its program. */
export const program = (s: Schedule, t: string) => s.filter((o) => o.t === t)
/** The schedule that runs the transactions one after another. */
export const serial = (s: Schedule, order: string[]) => order.flatMap((t) => program(s, t))
export const isSerial = (s: Schedule) => s.filter((o, i) => i && o.t !== s[i - 1].t).length === transactions(s).length - 1
/** Without the transactions that abort: what counts for serializability. A transaction without an end stays in. */
export const withoutAborted = (s: Schedule) => s.filter((o) => !s.some((e) => e.act === 'a' && e.t === o.t))

/* -------------------------------------------------------- conflicts */

const touches = (o: Step) => o.act === 'r' || o.act === 'w'
/** Two transactions, one item, at least one write. */
export const conflict = (a: Step, b: Step) => a.t !== b.t && touches(a) && touches(b) && a.item === b.item && (a.act === 'w' || b.act === 'w')
/** Every pair that conflicts, by place in the schedule, the earlier one first. */
export const conflicts = (s: Schedule): [number, number][] => s.flatMap((a, i) => s.flatMap((b, j): [number, number][] => (i < j && conflict(a, b) ? [[i, j]] : [])))
/** May these two neighbours change places? Not when they conflict, and never inside one transaction. */
export const mayswap = (a: Step, b: Step) => a.t !== b.t && !conflict(a, b)

export interface Edge {
  a: string
  b: string
  /** The items over which they conflict in this direction. */
  items: string[]
  /** The conflicts behind it, by place. */
  pairs: [number, number][]
}
/** The precedence graph: a → b when a step of a comes before a step of b that it conflicts with. */
export function precedence(s: Schedule): Edge[] {
  const out: Edge[] = []
  for (const [i, j] of conflicts(s)) {
    let e = out.find((x) => x.a === s[i].t && x.b === s[j].t)
    if (!e) out.push((e = { a: s[i].t, b: s[j].t, items: [], pairs: [] }))
    if (!e.items.includes(s[i].item!)) e.items.push(s[i].item!)
    e.pairs.push([i, j])
  }
  return out
}
/** A shortest circle in a graph as its nodes in order (the first is not written again), or null. Works for wait-for graphs too. */
export function circle(edges: { a: string; b: string }[]): string[] | null {
  let best: string[] | null = null
  for (const start of new Set(edges.map((e) => e.a))) {
    const paths: string[][] = [[start]]
    const seen = new Set<string>()
    search: while (paths.length) {
      const p = paths.shift()!
      for (const e of edges.filter((x) => x.a === p.at(-1))) {
        if (e.b === start) {
          if (!best || p.length < best.length) best = p
          break search
        }
        if (!seen.has(e.b)) {
          seen.add(e.b)
          paths.push([...p, e.b])
        }
      }
    }
  }
  return best
}
/** Every order of the nodes in which each arrow points forward; none when there is a circle. */
export function sorted(nodes: string[], edges: { a: string; b: string }[]): string[][] {
  if (!nodes.length) return [[]]
  return nodes.filter((n) => !edges.some((e) => e.b === n && nodes.includes(e.a))).flatMap((n) => sorted(nodes.filter((m) => m !== n), edges).map((o) => [n, ...o]))
}
export const cycle = (s: Schedule) => circle(precedence(s))
/** Every serial order to which the schedule is conflict equivalent. */
export const orders = (s: Schedule) => sorted(transactions(s), precedence(s))
export const serializable = (s: Schedule) => !cycle(s)

const samePrograms = (a: Schedule, b: Schedule) => a.length === b.length && transactions(a).every((t) => write(program(a, t)) === write(program(b, t)))
/** The same steps, and every conflicting pair in the same order. `against` is the first pair that stands the other way round in b. */
export function conflictEquivalent(a: Schedule, b: Schedule): { same: boolean; against?: [Step, Step] } {
  if (!samePrograms(a, b)) return { same: false }
  const at = new Map(b.map((o, i) => [o.id, i]))
  const bad = conflicts(a).find(([i, j]) => at.get(a[i].id)! > at.get(a[j].id)!)
  return bad ? { same: false, against: [a[bad[0]], a[bad[1]]] } : { same: true }
}
export interface Swap {
  /** The two neighbours, the earlier one first. */
  pair: [Step, Step]
  /** The schedule after they changed places, or as it was when they may not. */
  after: Schedule
  ok: boolean
}
/** From one schedule to another by changing neighbours; stops at the first pair that conflicts. Both must hold the same programs. */
export function swaps(from: Schedule, to: Schedule): Swap[] {
  const goal = new Map(to.map((o, i) => [o.id, i]))
  let now = [...from]
  const out: Swap[] = []
  for (;;) {
    const wrong = now.flatMap((o, i) => (i + 1 < now.length && goal.get(o.id)! > goal.get(now[i + 1].id)! ? [i] : []))
    if (!wrong.length) return out
    // A pair that may change places first, so that the walk stops only when a conflict is really in the way.
    const i = wrong.find((k) => mayswap(now[k], now[k + 1])) ?? wrong[0]
    const pair: [Step, Step] = [now[i], now[i + 1]]
    if (!mayswap(...pair)) return [...out, { pair, after: now, ok: false }]
    now = [...now.slice(0, i), pair[1], pair[0], ...now.slice(i + 2)]
    out.push({ pair, after: now, ok: true })
  }
}

/* --------------------------------------------------- who reads what */

export interface Read {
  /** The place of the read. */
  at: number
  /** The place of the write whose value it sees; null for the value from before the schedule. */
  from: number | null
}
/** The last write of an item before a place, without those of transactions that aborted by then. */
const lastWrite = (s: Schedule, item: string, before: number) => {
  for (let i = before - 1; i >= 0; i--) if (s[i].act === 'w' && s[i].item === item && !s.slice(i, before).some((e) => e.act === 'a' && e.t === s[i].t)) return i
  return null
}
export const reads = (s: Schedule): Read[] => s.flatMap((o, i) => (o.act === 'r' ? [{ at: i, from: lastWrite(s, o.item!, i) }] : []))
/** Who wrote each item last: the place of the write, or null when nobody did. */
export const finals = (s: Schedule) => Object.fromEntries(items(s).map((x) => [x, lastWrite(s, x, s.length)]))
/** Each read sees the same write, and the same write is the last for each item. */
export function viewEquivalent(a: Schedule, b: Schedule): boolean {
  const seen = (s: Schedule) => {
    const id = (i: number | null) => (i === null ? '-' : s[i].id)
    return JSON.stringify([reads(s).map((r) => `${s[r.at].id}<${id(r.from)}`).sort(), Object.entries(finals(s)).map(([x, i]) => `${x}:${id(i)}`)])
  }
  return samePrograms(a, b) && seen(a) === seen(b)
}
export const permutations = (a: string[]): string[][] => (a.length ? a.flatMap((x) => permutations(a.filter((y) => y !== x)).map((p) => [x, ...p])) : [[]])
/** Every serial order to which the schedule is view equivalent. */
export const viewOrders = (s: Schedule) => permutations(transactions(s)).filter((o) => viewEquivalent(s, serial(s, o)))
/** Writes of an item that their transaction has not read before. */
export const blind = (s: Schedule) => s.flatMap((o, i) => (o.act === 'w' && !s.slice(0, i).some((r) => r.act === 'r' && r.t === o.t && r.item === o.item) ? [i] : []))

/* ------------------------------------------------- recoverability */

/** Where a transaction commits or aborts; Infinity when the schedule does not show it. */
const end = (s: Schedule, t: string, act: 'c' | 'a') => {
  const i = s.findIndex((o) => o.t === t && o.act === act)
  return i < 0 ? Infinity : i
}
const open = (s: Schedule, t: string, at: number) => Math.min(end(s, t, 'c'), end(s, t, 'a')) > at
/** Reads of a value whose writer, another transaction, has not ended yet. */
export const dirtyReads = (s: Schedule) => reads(s).filter((r) => r.from !== null && s[r.from].t !== s[r.at].t && open(s, s[r.from].t, r.at)) as { at: number; from: number }[]
/** Writes over a value whose writer, another transaction, has not ended yet. */
export const dirtyWrites = (s: Schedule) =>
  s.flatMap((o, i) => {
    if (o.act !== 'w') return []
    const from = s.findLastIndex((w, k) => k < i && w.act === 'w' && w.item === o.item && w.t !== o.t && open(s, w.t, i))
    return from < 0 ? [] : [{ at: i, from }]
  })
/** Reads whose transaction commits although the one it read from has not committed before. */
export const tooEarly = (s: Schedule) =>
  reads(s).filter((r) => {
    if (r.from === null || s[r.from].t === s[r.at].t) return false
    const mine = end(s, s[r.at].t, 'c')
    return mine < Infinity && end(s, s[r.from].t, 'c') > mine
  }) as { at: number; from: number }[]
export interface Class { recoverable: boolean; cascadeless: boolean; strict: boolean }
/** Judged by the commits that the schedule shows; a transaction without an end commits after everything shown. */
export function classOf(s: Schedule): Class {
  const [recoverable, cascadeless] = [!tooEarly(s).length, !dirtyReads(s).length]
  return { recoverable, cascadeless, strict: cascadeless && !dirtyWrites(s).length }
}
/** Transaction t fails at the end of the schedule: who has read from it, directly or through others. `late`: has committed already. */
export function rollback(s: Schedule, t: string): { t: string; from: string; late: boolean }[] {
  const all = reads(s).filter((r) => r.from !== null).map((r) => ({ t: s[r.at].t, from: s[r.from!].t }))
  const out: { t: string; from: string; late: boolean }[] = []
  const queue = [t]
  for (const bad of queue)
    for (const r of all) {
      if (r.from !== bad || queue.includes(r.t)) continue
      queue.push(r.t)
      out.push({ ...r, late: end(s, r.t, 'c') < Infinity })
    }
  return out
}

/* ---------------------------------------------------------- counting */

/** Every way to mix the programs. Each program keeps its own order. */
export function mixes(programs: Schedule[]): Schedule[] {
  const some = programs.filter((p) => p.length)
  if (!some.length) return [[]]
  return some.flatMap((p) => mixes(some.map((q) => (q === p ? p.slice(1) : q))).map((m) => [p[0], ...m]))
}
/** How many ways there are, without writing them down: (n1 + n2 + …)! / (n1! n2! …). */
export function countMixes(lengths: number[]): number {
  let [out, n] = [1, 0]
  for (const len of lengths) for (let k = 1; k <= len; k++) out = (out * ++n) / k
  return Math.round(out)
}
