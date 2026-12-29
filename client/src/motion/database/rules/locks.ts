/*
  Locks, worked out: which modes go together, a lock manager that lets requests in or makes them wait, the family of two-phase
  protocols, deadlocks and the rules that prevent them. Chapter 13 asks here. No drawing in this file.

    const s = parse('r1(A) r2(B) w1(B) w2(A) c1 c2')
    manage(s, { protocol: 'strict' }).stuck     // ['T1', 'T2']: they wait for each other
    judge(parseLocks('s1(A) r1(A) u1(A) c1'), 'T1')

  tests/database-concurrency.test.js compares it with content/gate-notes/_checks/dbms/_lib_locks.py, which works from the definitions.
*/
import { circle, parse, program, transactions, type Schedule, type Step } from './schedule.ts'

/** A schedule that names its locks: "s1(A) r1(A) c1 u1(A)". Only unlocks may follow a commit or an abort. */
export function parseLocks(text: string): Schedule {
  const END = 'zz'
  const s = parse(text.replace(/\b(?:c|commit) ?(\d+)\b/gi, `r$1(${END}c)`).replace(/\b(?:a|abort) ?(\d+)\b/gi, `r$1(${END}a)`), 'rwsxu').map((o): Step => (o.item?.startsWith(END) ? { id: `${o.item[2]}${o.t.slice(1)}`, t: o.t, act: o.item[2] as 'c' | 'a' } : o))
  const over = new Set<string>()
  for (const o of s) {
    if (over.has(o.t) && o.act !== 'u') throw new Error(`${o.t} has ended already. Only unlocks may come after its commit or abort.`)
    if (!o.item) over.add(o.t)
  }
  return s
}

/* ------------------------------------------------------------ modes */

export type Mode = 'IS' | 'IX' | 'S' | 'SIX' | 'X'
export const MODES: Mode[] = ['IS', 'IX', 'S', 'SIX', 'X']
/** What a lock on an object allows: at once on all of it, and on parts that still get a lock of their own. */
const GIVES: Record<Mode, { all: string; part: string }> = { IS: { all: '', part: 'r' }, IX: { all: '', part: 'rw' }, S: { all: 'r', part: '' }, SIX: { all: 'r', part: 'rw' }, X: { all: 'rw', part: '' } }
const clash = (a: string, b: string) => (a.includes('w') && b !== '') || (b.includes('w') && a !== '')
/** Two parts can still be kept apart further down. Anything that holds for all of the object cannot. */
export const compatible = (a: Mode, b: Mode) => {
  const [p, q] = [GIVES[a], GIVES[b]]
  return !clash(p.all, q.all) && !clash(p.all, q.part) && !clash(p.part, q.all)
}
/** The weakest mode that the parent must be locked in. */
export const above = (m: Mode): Mode => (m === 'S' || m === 'IS' ? 'IS' : 'IX')
/** One mode that allows what both allow. */
export const both = (a: Mode, b: Mode): Mode => (a === b ? a : [a, b].includes('X') ? 'X' : [a, b].includes('SIX') || ([a, b].includes('S') && [a, b].includes('IX')) ? 'SIX' : a === 'IS' ? b : a)

/* --------------------------------------------------------- protocols */

/** none: no locks. each: a lock around each access. basic, strict, rigorous: the three two-phase protocols. */
export type Protocol = 'none' | 'each' | 'basic' | 'strict' | 'rigorous'
const lock = (t: string, item: string, mode: 'S' | 'X'): Step => ({ id: `${mode.toLowerCase()}${t.slice(1)}${item}`, t, act: mode === 'S' ? 's' : 'x', item })
const free = (t: string, item: string, n = ''): Step => ({ id: `u${t.slice(1)}${item}${n}`, t, act: 'u', item })

/** One step of the schedule with the locks asked for before it and the ones given back after it. */
export interface Group { t: string; steps: Step[] }
export interface Asking {
  protocol: Protocol
  /** Read with S first and ask for X only at the write. Otherwise X is asked for at once when a write will follow. */
  upgrade?: boolean
}
/** The locks that a protocol puts around the steps of a schedule. A schedule that names its locks stays as it is. */
export function withLocks(s: Schedule, { protocol, upgrade }: Asking): Group[] {
  if (protocol === 'none' || s.some((o) => 'sxu'.includes(o.act))) return s.map((o) => ({ t: o.t, steps: [o] }))
  const out: Group[] = []
  for (const [at, o] of s.entries()) {
    const mine = s.flatMap((q, i) => (q.t === o.t ? [{ q, i }] : []))
    const uses = (x: string) => mine.filter((m) => m.q.item === x)
    const writes = (x: string) => uses(x).some((m) => m.q.act === 'w')
    const steps: Step[] = []
    if (protocol === 'each') {
      if (o.item) {
        const n = `.${uses(o.item).findIndex((m) => m.i === at)}`
        const l = lock(o.t, o.item, o.act === 'w' ? 'X' : 'S')
        steps.push({ ...l, id: l.id + n }, o, free(o.t, o.item, n))
      } else steps.push(o)
      out.push({ t: o.t, steps })
      continue
    }
    // Where this transaction asks for a lock: the last of these places is its lock point.
    const asks = (x: string) => {
      const first = uses(x)[0].i
      const w = uses(x).find((m) => m.q.act === 'w')?.i
      return upgrade && w !== undefined && w !== first ? [first, w] : [first]
    }
    const all = [...new Set(mine.flatMap((m) => (m.q.item ? [m.q.item] : [])))]
    const point = Math.max(...all.flatMap(asks))
    const last = mine.at(-1)!.i
    if (o.item && asks(o.item).includes(at)) steps.push(lock(o.t, o.item, upgrade ? (o.act === 'w' ? 'X' : 'S') : writes(o.item) ? 'X' : 'S'))
    steps.push(o)
    for (const x of all) {
      const long = protocol === 'rigorous' || (protocol === 'strict' && writes(x))
      if (at === (long ? last : Math.max(point, uses(x).at(-1)!.i))) steps.push(free(o.t, x))
    }
    out.push({ t: o.t, steps })
  }
  return out
}

/* ------------------------------------------------------ lock manager */

export interface Lock { t: string; mode: 'S' | 'X' }
export type Prevent = 'wait-die' | 'wound-wait'
export interface Moment {
  /** lock: granted. wait: it stands in the queue. step: read, write, commit. free: given back. die: rolled back. again: starts again. */
  what: 'lock' | 'wait' | 'step' | 'free' | 'die' | 'again'
  t: string
  step?: Step
  /** Those it waits for, or because of whom it was rolled back. */
  by: string[]
  /** This request stood in the queue before. */
  woken?: boolean
  held: Record<string, Lock[]>
  queue: Record<string, Lock[]>
  /** Everything that has happened so far, without the work of those that were rolled back. */
  ran: Step[]
  waits: { a: string; b: string }[]
}
export interface Rules extends Asking {
  prevent?: Prevent
  /** The age of each transaction, smaller is older. Its number when left out. */
  ts?: Record<string, number>
  /** Whoever fits goes in, past those who stand in the queue. */
  jump?: boolean
  /** On a circle: stop there, or roll back the youngest of it. */
  circle?: 'stop' | 'youngest'
}
export interface Run {
  moments: Moment[]
  ran: Step[]
  /** The circle of the deadlock in which the run ended. */
  stuck: string[] | null
  /** Who was rolled back, in this order. */
  died: string[]
}

/** The steps arrive in the order of the schedule. Who waits is passed by the others and catches up when the lock comes. */
export function manage(s: Schedule, rules: Rules): Run {
  const groups = withLocks(s, rules)
  const age = (t: string) => rules.ts?.[t] ?? Number(t.slice(1))
  const held = new Map<string, Lock[]>()
  const queue = new Map<string, Lock[]>()
  const todo = new Map<string, Step[]>(transactions(s).map((t) => [t, []]))
  const asleep = new Map<string, Step>()
  const moments: Moment[] = []
  const died: string[] = []
  let ran: Step[] = []
  let stuck: string[] | null = null
  const of = (m: Map<string, Lock[]>, x: string) => m.get(x) ?? m.set(x, []).get(x)!
  const fits = (l: Lock, o: Lock) => l.t === o.t || compatible(l.mode, o.mode)
  /** Those in the way of a request: holders, and earlier ones in the queue. */
  const inTheWay = (x: string, l: Lock) => {
    const q = of(queue, x)
    // Who holds a lock on the item already and wants a stronger one goes before the queue.
    const place = rules.jump || of(held, x).some((o) => o.t === l.t) ? 0 : q.findIndex((o) => o.t === l.t)
    return [...new Set([...of(held, x).filter((o) => !fits(l, o)), ...q.slice(0, place < 0 ? q.length : place).filter((o) => !fits(l, o))].map((o) => o.t))]
  }
  const waits = () => [...asleep.values()].flatMap((o) => inTheWay(o.item!, { t: o.t, mode: o.act === 's' ? 'S' : 'X' }).map((b) => ({ a: o.t, b })))
  const copy = (m: Map<string, Lock[]>) => Object.fromEntries([...m].map(([x, l]) => [x, l.map((o) => ({ ...o }))]))
  const note = (what: Moment['what'], t: string, step?: Step, by: string[] = [], woken = false) => moments.push({ what, t, step, by, woken, held: copy(held), queue: copy(queue), ran: [...ran], waits: waits() })
  const grant = (o: Step, woken = false) => {
    const l = of(held, o.item!)
    const mine = l.find((q) => q.t === o.t)
    if (mine) mine.mode = o.act === 'x' ? 'X' : mine.mode
    else l.push({ t: o.t, mode: o.act === 's' ? 'S' : 'X' })
    ran.push(o)
    note('lock', o.t, o, [], woken)
  }
  /** After locks were given back: whoever stands first and fits gets in. */
  const wake = () => {
    for (;;) {
      const next = [...asleep.values()].find((o) => !inTheWay(o.item!, { t: o.t, mode: o.act === 's' ? 'S' : 'X' }).length)
      if (!next) return
      asleep.delete(next.t)
      queue.set(next.item!, of(queue, next.item!).filter((q) => q.t !== next.t))
      grant(next, true)
      go(next.t)
    }
  }
  const die = (t: string, by: string[]) => {
    died.push(t)
    asleep.delete(t)
    for (const m of [held, queue]) for (const [x, l] of m) m.set(x, l.filter((o) => o.t !== t))
    ran = ran.filter((o) => o.t !== t)
    todo.get(t)!.length = 0
    note('die', t, undefined, by)
  }
  /** Runs what stands ready for t, up to the next wait. */
  const go = (t: string) => {
    const list = todo.get(t)!
    while (list.length && !asleep.has(t) && !stuck) {
      const o = list.shift()!
      if (o.act === 's' || o.act === 'x') {
        const l: Lock = { t, mode: o.act === 's' ? 'S' : 'X' }
        const mine = of(held, o.item!).find((q) => q.t === t)
        if (mine && (mine.mode === 'X' || l.mode === 'S')) continue
        let by = inTheWay(o.item!, l)
        if (by.length && rules.prevent === 'wait-die' && by.some((b) => age(b) < age(t))) return void (die(t, by.filter((b) => age(b) < age(t))), wake())
        if (by.length && rules.prevent === 'wound-wait') {
          const young = by.filter((b) => age(b) > age(t))
          for (const y of young) die(y, [t])
          by = inTheWay(o.item!, l)
          if (!by.length) {
            grant(o)
            wake()
            continue
          }
        }
        if (!by.length) {
          grant(o)
          continue
        }
        const q = of(queue, o.item!)
        // An upgrade goes to the front: its S lock is in the way of everybody else.
        if (mine) q.unshift(l)
        else q.push(l)
        asleep.set(t, o)
        note('wait', t, o, by)
        const ring = circle(waits())
        if (ring && rules.circle === 'youngest') {
          const victim = [...ring].sort((a, b) => age(b) - age(a))[0]
          die(victim, ring.filter((r) => r !== victim))
          wake()
        } else if (ring) stuck = ring
      } else if (o.act === 'u') {
        if (!of(held, o.item!).some((q) => q.t === t)) throw new Error(`${t} gives back a lock on ${o.item} that it does not hold.`)
        held.set(o.item!, of(held, o.item!).filter((q) => q.t !== t))
        ran.push(o)
        note('free', t, o)
        wake()
      } else {
        ran.push(o)
        note('step', t, o)
      }
    }
  }
  for (const g of groups) {
    if (stuck) break
    if (died.includes(g.t)) continue
    todo.get(g.t)!.push(...g.steps)
    go(g.t)
  }
  // Who was rolled back starts again from its first step, when the others are through.
  for (const t of [...died]) {
    if (stuck) break
    note('again', t)
    todo.get(t)!.push(...groups.filter((g) => g.t === t).flatMap((g) => g.steps))
    go(t)
  }
  return { moments, ran, stuck, died }
}

/* -------------------------------------------------- judging a program */

export interface Verdict {
  /** Places where the item is used without the lock for it. */
  bare: number[]
  /** Places of a lock after the first unlock. */
  late: number[]
  twoPhase: boolean
  /** Every X lock is kept until the commit. */
  strict: boolean
  /** Every lock is kept until the commit. */
  rigorous: boolean
  /** Every lock is there before the first read or write. */
  conservative: boolean
  /** The place of the last lock. */
  point: number
  /** Locks held after each step. */
  count: number[]
}
/** A program that names its locks: does it keep the rules? `s` may hold other transactions; places count within t. */
export function judge(s: Schedule, t: string): Verdict {
  const p = program(s, t)
  const has = new Map<string, 'S' | 'X'>()
  const [bare, count, early]: [number[], number[], ('S' | 'X')[]] = [[], [], []]
  const end = p.findIndex((o) => o.act === 'c' || o.act === 'a')
  for (const [i, o] of p.entries()) {
    if (o.act === 's' && !has.has(o.item!)) has.set(o.item!, 'S')
    if (o.act === 'x') has.set(o.item!, 'X')
    if (o.act === 'u') {
      if (end < 0 || i < end) early.push(has.get(o.item!) ?? 'S')
      has.delete(o.item!)
    }
    if ((o.act === 'r' && !has.has(o.item!)) || (o.act === 'w' && has.get(o.item!) !== 'X')) bare.push(i)
    count.push(has.size)
  }
  const isLock = (o: Step) => o.act === 's' || o.act === 'x'
  const firstFree = p.findIndex((o) => o.act === 'u')
  const late = p.flatMap((o, i) => (isLock(o) && firstFree >= 0 && i > firstFree ? [i] : []))
  const point = p.findLastIndex(isLock)
  const firstUse = p.findIndex((o) => o.act === 'r' || o.act === 'w')
  const twoPhase = !bare.length && !late.length
  return { bare, late, twoPhase, strict: twoPhase && !early.includes('X'), rigorous: twoPhase && !early.length, conservative: twoPhase && (firstUse < 0 || point < firstUse), point, count }
}

/** An asks for a lock that B holds: what happens to whom. */
export const meet = (rule: Prevent, asks: number, holds: number): 'waits' | 'dies' | 'wounds' => (rule === 'wait-die' ? (asks < holds ? 'waits' : 'dies') : asks < holds ? 'wounds' : 'waits')
