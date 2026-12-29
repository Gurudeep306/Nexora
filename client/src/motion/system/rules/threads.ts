/*
  Threads that share variables: the reader's own lines read, run in any order one line at a time, and every order tried.
  Nothing is guessed: "possible" and "never" come from walking through all states. No eval, no drawing.

    start x = 0, S = 1
    A: P(S); x = x + 1; V(S)
    B:
    while (x == 0)
    critical section
    remainder section
    repeat
*/
export type Expr = { op: 'n'; n: number } | { op: 'v'; v: string } | { op: '!' | '-'; a: Expr } | { op: string; a: Expr; b: Expr }
export type Line = { text: string } & (
  | { k: 'set'; v: string; e: Expr; /** Part of a statement that was cut into its machine steps. */ part?: 'load' | 'work' | 'store' }
  | { k: 'while'; e: Expr }
  /** while (TestAndSet(v)): reads and writes in one step. */
  | { k: 'tas'; v: string }
  | { k: 'P' | 'V'; v: string }
  | { k: 'print'; t: string }
  | { k: 'cs' }
  | { k: 'rest' }
  | { k: 'put' | 'take' }
)
export interface Thread { name: string; lines: Line[]; again: boolean }
export interface Program {
  threads: Thread[]
  /** In the order they were first named; `own`: seen by this thread alone. */
  vars: { name: string; start: number; own?: number }[]
  sems: { name: string; start: number }[]
  /** Places in the buffer; 0 when there is none. */
  room: number
}
export interface State {
  pc: number[]
  val: Record<string, number>
  /** Who waits at each semaphore, the front first. */
  queue: Record<string, number[]>
  /** Everything printed. */
  out: string
  /** Numbers of the items in the buffer, the oldest first. */
  items: number[]
  made: number
}

const WORDS = ['critical section', 'remainder section', 'repeat', 'put', 'take']
const MOST_LINES = 12

/* ------------------------------------------------------------- reading */

function tokens(s: string): string[] {
  const t = s.match(/\s+|\d+|[A-Za-z_]\w*(?:\[\d\])?|&&|\|\||[=!<>]=|[-+*%()!<>]/g) ?? []
  if (t.join('') !== s) throw new Error(`“${s}”: there is a sign in it that is not known here.`)
  return t.filter((x) => x.trim())
}
const LEVELS = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '%']]
function expression(text: string): Expr {
  const t = tokens(text)
  let i = 0
  const bad = () => new Error(`“${text}” cannot be read. Write it like x + 1 or flag[0] && turn == 1.`)
  const atom = (): Expr => {
    const x = t[i++]
    if (x === '(') {
      const e = level(0)
      if (t[i++] !== ')') throw bad()
      return e
    }
    if (x === '!' || x === '-') return { op: x, a: atom() }
    if (x && /^\d+$/.test(x)) return { op: 'n', n: Number(x) }
    if (x === 'true' || x === 'false') return { op: 'n', n: x === 'true' ? 1 : 0 }
    if (x && /^[A-Za-z_]/.test(x)) return { op: 'v', v: x }
    throw bad()
  }
  const level = (l: number): Expr => {
    if (l === LEVELS.length) return atom()
    let a = level(l + 1)
    while (LEVELS[l].includes(t[i])) a = { op: t[i++], a, b: level(l + 1) }
    return a
  }
  const e = level(0)
  if (i < t.length) throw bad()
  return e
}
/** Names an expression reads, each once for every time it is read. */
export function reads(e: Expr): string[] {
  if (e.op === 'v') return [(e as { v: string }).v]
  return [...('a' in e ? reads(e.a) : []), ...('b' in e ? reads(e.b) : [])]
}
export function value(e: Expr, get: (v: string) => number): number {
  if (e.op === 'n') return (e as { n: number }).n
  if (e.op === 'v') return get((e as { v: string }).v)
  const a = value((e as { a: Expr }).a, get)
  if (!('b' in e)) return e.op === '!' ? Number(!a) : -a
  const b = value(e.b, get)
  switch (e.op) {
    case '||': return Number(a || b ? 1 : 0)
    case '&&': return Number(a && b ? 1 : 0)
    case '==': return Number(a === b)
    case '!=': return Number(a !== b)
    case '<': return Number(a < b)
    case '>': return Number(a > b)
    case '<=': return Number(a <= b)
    case '>=': return Number(a >= b)
    case '+': return a + b
    case '-': return a - b
    case '*': return a * b
    default: return b ? ((a % b) + b) % b : 0
  }
}
const write = (e: Expr, inner = false): string => {
  if (e.op === 'n') return String((e as { n: number }).n)
  if (e.op === 'v') return (e as { v: string }).v
  if (!('b' in e)) return `${e.op}${write((e as { a: Expr }).a, true)}`
  const s = `${write(e.a, true)} ${e.op} ${write(e.b, true)}`
  return inner ? `(${s})` : s
}
const swap = (e: Expr, from: string, to: string): Expr =>
  e.op === 'v' ? ((e as { v: string }).v === from ? { op: 'v', v: to } : e) : ({ ...e, ...('a' in e ? { a: swap(e.a, from, to) } : {}), ...('b' in e ? { b: swap(e.b, from, to) } : {}) } as Expr)

function statement(text: string): Line {
  const s = text.replace(/\s+/g, ' ').trim()
  const low = s.toLowerCase()
  let m: RegExpMatchArray | null
  if (low === 'critical section') return { k: 'cs', text: low }
  if (low === 'remainder section') return { k: 'rest', text: low }
  if (low === 'put' || low === 'take') return { k: low, text: low === 'put' ? 'put an item' : 'take an item' }
  if ((m = s.match(/^(?:P|wait)\s*\(\s*([A-Za-z_]\w*)\s*\)$/))) return { k: 'P', v: m[1], text: `P(${m[1]})` }
  if ((m = s.match(/^(?:V|signal)\s*\(\s*([A-Za-z_]\w*)\s*\)$/))) return { k: 'V', v: m[1], text: `V(${m[1]})` }
  if ((m = s.match(/^print\s+(\w{1,3})$/))) return { k: 'print', t: m[1], text: `print ${m[1]}` }
  if ((m = s.match(/^while\s*\(\s*TestAndSet\s*\(\s*([A-Za-z_]\w*)\s*\)\s*\)$/i))) return { k: 'tas', v: m[1], text: `while (TestAndSet(${m[1]}))` }
  if ((m = s.match(/^while\s*\((.+)\)$/))) return { k: 'while', e: expression(m[1]), text: `while (${m[1].trim()})` }
  if ((m = s.match(/^([A-Za-z_]\w*(?:\[\d\])?)\s*=(?!=)\s*(.+)$/))) return { k: 'set', v: m[1], e: expression(m[2]), text: `${m[1]} = ${m[2]}` }
  throw new Error(`“${s}” is not known here. Use x = x + 1, P(S), V(S), while (x == 0), print A, ${WORDS.slice(0, 3).join(', ')}.`)
}

/** `cut`: a statement that reads and writes shared memory becomes load, work, store. */
export function readProgram(text: string, cut = false, most = 3): Program {
  const starts = new Map<string, number>()
  const threads: Thread[] = []
  for (const raw of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (/^start\b/i.test(raw)) {
      for (const part of raw.slice(5).split(',').filter((p) => p.trim())) {
        const m = part.match(/^\s*([A-Za-z_]\w*(?:\[\d\])?)\s*=\s*(-?\d{1,3}|true|false)\s*$/)
        if (!m) throw new Error(`“${part.trim()}”: write a start value like x = 0.`)
        starts.set(m[1], m[2] === 'true' ? 1 : m[2] === 'false' ? 0 : Number(m[2]))
      }
      continue
    }
    const m = raw.match(/^([A-Za-z]\w*)\s*:\s*(.*)$/)
    if (m) {
      if (m[1].length > 9) throw new Error(`“${m[1]}” is too long; a thread's name has up to 9 letters.`)
      if (threads.some((t) => t.name === m[1])) throw new Error(`Two threads are called ${m[1]}.`)
      threads.push({ name: m[1], lines: [], again: false })
    }
    const t = threads.at(-1)
    if (!t) throw new Error('Begin with a thread’s name and a colon, like A: x = x + 1.')
    for (const s of (m ? m[2] : raw).split(';').map((x) => x.trim()).filter(Boolean)) {
      if (t.again) throw new Error(`${t.name}: “repeat” is the last line, nothing comes after it.`)
      if (/^repeat$/i.test(s)) t.again = true
      else t.lines.push(statement(s))
    }
  }
  if (threads.length < 2 || threads.length > most) throw new Error(`Write 2 to ${most} threads, each beginning with its name and a colon.`)
  const empty = threads.find((t) => !t.lines.length)
  if (empty) throw new Error(`${empty.name} has nothing to do.`)

  const sems = new Map<string, number>()
  const vars = new Map<string, Set<number>>()
  const seen = (v: string, i: number) => vars.set(v, (vars.get(v) ?? new Set()).add(i))
  threads.forEach((t, i) => t.lines.forEach((l) => {
    if (l.k === 'P' || l.k === 'V') sems.set(l.v, starts.get(l.v) ?? 0)
    if (l.k === 'tas') seen(l.v, i)
    if (l.k === 'set') seen(l.v, i)
    if (l.k === 'set' || l.k === 'while') reads(l.e).forEach((v) => seen(v, i))
  }))
  const both = [...sems.keys()].find((s) => vars.has(s))
  if (both) throw new Error(`${both} is a semaphore: only P(${both}) and V(${both}) may touch it.`)
  const below = [...sems].find(([, n]) => n < 0)
  if (below) throw new Error(`${below[0]} starts at ${below[1]}. A semaphore cannot start below 0.`)
  const buffer = threads.some((t) => t.lines.some((l) => l.k === 'put' || l.k === 'take'))
  const room = buffer ? starts.get('buffer') ?? 3 : 0
  if (buffer && (room < 1 || room > 6)) throw new Error('The buffer may have 1 to 6 places.')
  const unused = [...starts.keys()].find((v) => !sems.has(v) && !vars.has(v) && !(buffer && v === 'buffer'))
  if (unused) throw new Error(`${unused} has a start value, but no thread uses it.`)
  const shared = (v: string) => starts.has(v) || (vars.get(v)?.size ?? 0) > 1
  const own: Program['vars'] = []
  if (cut) {
    if ([...vars.keys()].some((v) => /^R\d$/.test(v))) throw new Error('R1, R2 and R3 are the registers of the threads; choose another name.')
    threads.forEach((t, i) => {
      const R = `R${i + 1}`
      t.lines = t.lines.flatMap((l): Line[] => {
        if (l.k !== 'set') return [l]
        const from = reads(l.e).filter(shared)
        if (new Set(from).size > 1) throw new Error(`“${l.text}” reads two shared variables. Use two statements, one for each.`)
        if (from.length + Number(shared(l.v)) < 2) return [l]
        if (!own.some((v) => v.name === R)) own.push({ name: R, start: 0, own: i })
        const e = swap(l.e, from[0], R)
        const work: Line[] = e.op === 'v' ? [] : [{ k: 'set', v: R, e, text: `${R} = ${write(e)}`, part: 'work' }]
        return [{ k: 'set', v: R, e: { op: 'v', v: from[0] }, text: `${R} = ${from[0]}`, part: 'load' }, ...work, { k: 'set', v: l.v, e: { op: 'v', v: R }, text: `${l.v} = ${R}`, part: 'store' }]
      })
    })
  }
  const long = threads.find((t) => t.lines.length > MOST_LINES)
  if (long) throw new Error(`${long.name} has ${long.lines.length} steps; the picture has room for ${MOST_LINES}.`)
  const all = [...[...vars].map(([name, who]) => ({ name, start: starts.get(name) ?? 0, own: shared(name) ? undefined : [...who][0] })), ...own]
  if (all.length + sems.size > 8) throw new Error('That is more than 8 variables; the picture has no room for more.')
  return { threads, vars: all, sems: [...sems].map(([name, start]) => ({ name, start })), room }
}

/* ------------------------------------------------------------- running */

export const begin = (p: Program): State => ({
  pc: p.threads.map(() => 0), out: '', items: [], made: 0,
  val: Object.fromEntries([...p.vars, ...p.sems].map((v) => [v.name, v.start])),
  queue: Object.fromEntries(p.sems.map((s) => [s.name, []])),
})
export const blockedAt = (s: State, i: number): string | null => Object.keys(s.queue).find((k) => s.queue[k].includes(i)) ?? null
export const done = (p: Program, s: State, i: number) => s.pc[i] >= p.threads[i].lines.length
export const canMove = (p: Program, s: State, i: number) => !done(p, s, i) && blockedAt(s, i) === null
/** The line this thread stands at. */
export const at = (p: Program, s: State, i: number): Line | undefined => p.threads[i].lines[s.pc[i]]
export const inside = (p: Program, s: State) => p.threads.flatMap((_, i) => (blockedAt(s, i) === null && ['cs', 'put', 'take'].includes(at(p, s, i)?.k ?? '') ? [i] : []))

export interface Move {
  who: number
  line: Line
  /** It stays where it is: the condition holds, or it was put to sleep. */
  stays?: boolean
  woke?: number
  /** The value found, before the line changed it. */
  was?: number
  now?: number
  item?: number
  /** put into a full buffer, take from an empty one. */
  wrong?: 'full' | 'empty'
}
/** One line of thread `i`; null when it cannot move. */
export function step(p: Program, s: State, i: number): { s: State; m: Move } | null {
  if (!canMove(p, s, i)) return null
  const line = at(p, s, i)!
  const n: State = { ...s, pc: [...s.pc], val: { ...s.val }, queue: s.queue, items: s.items }
  const next = (j: number) => {
    n.pc[j]++
    if (p.threads[j].again && n.pc[j] >= p.threads[j].lines.length) n.pc[j] = 0
  }
  const m: Move = { who: i, line }
  const get = (v: string) => s.val[v]
  switch (line.k) {
    case 'set':
      m.was = s.val[line.v]
      m.now = n.val[line.v] = value(line.e, get)
      if (Math.abs(m.now) > 9999) throw new Error('The numbers grow above 9999; the picture has no room for them.')
      break
    case 'while':
      if (value(line.e, get)) return { s: n, m: { ...m, stays: true } }
      break
    case 'tas':
      m.was = s.val[line.v]
      m.now = n.val[line.v] = 1
      if (m.was) return { s: n, m: { ...m, stays: true } }
      break
    case 'P':
      m.was = s.val[line.v]
      m.now = --n.val[line.v]
      if (m.now < 0) {
        n.queue = { ...s.queue, [line.v]: [...s.queue[line.v], i] }
        return { s: n, m: { ...m, stays: true } }
      }
      break
    case 'V':
      m.was = s.val[line.v]
      m.now = ++n.val[line.v]
      if (m.now <= 0) {
        const [first, ...others] = s.queue[line.v]
        n.queue = { ...s.queue, [line.v]: others }
        m.woke = first
        next(first)
      }
      break
    case 'print':
      n.out += line.t
      break
    case 'put':
      if (s.items.length >= p.room) m.wrong = 'full'
      else n.items = [...s.items, (m.item = n.made = s.made + 1)]
      break
    case 'take':
      if (!s.items.length) m.wrong = 'empty'
      else {
        m.item = s.items[0]
        n.items = s.items.slice(1)
      }
      break
  }
  next(i)
  return { s: n, m }
}
/** Runs an order of threads (their numbers); those who cannot move are passed over. */
export function play(p: Program, order: number[]): { s: State; m?: Move }[] {
  const out: { s: State; m?: Move }[] = [{ s: begin(p) }]
  for (const i of order) {
    const r = step(p, out.at(-1)!.s, i)
    if (r) out.push(r)
  }
  return out
}

/* ------------------------------------------------------- every order */

export const LIMIT = 12000
const endless = (p: Program) => p.threads.some((t) => t.again)
/** What tells two states apart. A program that repeats prints for ever, so there its output is left out. */
const key = (p: Program, s: State) => JSON.stringify([s.pc, Object.values(s.val), Object.values(s.queue), s.items.length, endless(p) ? 0 : s.out])

interface Node { s: State; to: { who: number; k: string; wrong?: Move['wrong'] }[]; from?: string; who?: number }
/** Every state that some order reaches, the nearest first. A thread that only looks again gives no arrow. */
export function explore(p: Program, limit = LIMIT): Map<string, Node> {
  const s0 = begin(p)
  const k0 = key(p, s0)
  const all = new Map<string, Node>([[k0, { s: s0, to: [] }]])
  const line = [k0]
  for (let h = 0; h < line.length; h++) {
    const from = line[h]
    const node = all.get(from)!
    p.threads.forEach((_, i) => {
      const r = step(p, node.s, i)
      if (!r) return
      const k = key(p, r.s)
      if (k === from && !r.m.wrong) return
      node.to.push({ who: i, k, wrong: r.m.wrong })
      if (all.has(k)) return
      all.set(k, { s: r.s, to: [], from, who: i })
      line.push(k)
    })
    if (all.size > limit) throw new Error('These threads have more states than can be tried here. Use fewer lines, or fewer threads.')
  }
  return all
}
/** The shortest order that leads to a state. */
export function orderTo(all: Map<string, Node>, k: string): number[] {
  const out: number[] = []
  for (let n = all.get(k)!; n.from !== undefined; n = all.get(n.from)!) out.unshift(n.who!)
  return out
}

export interface Result { text: string; orders: bigint; order: number[]; stuck: boolean }
/** Every way a program without `repeat` can end, how many orders end so, and one of them. */
export function results(p: Program, name: (s: State, stuck: boolean) => string): Result[] {
  const all = explore(p)
  const memo = new Map<string, Map<string, bigint>>()
  const open = new Set<string>()
  const ways = (k: string): Map<string, bigint> => {
    const old = memo.get(k)
    if (old) return old
    if (open.has(k)) throw new Error('These threads can go round for ever, so their orders cannot be counted.')
    open.add(k)
    const { to } = all.get(k)!
    const got = new Map<string, bigint>()
    if (!to.length) got.set(k, 1n)
    for (const t of to) for (const [e, n] of ways(t.k)) got.set(e, (got.get(e) ?? 0n) + n)
    open.delete(k)
    memo.set(k, got)
    return got
  }
  const out = new Map<string, Result>()
  for (const [k, n] of ways([...all.keys()][0])) {
    const s = all.get(k)!.s
    const stuck = p.threads.some((_, i) => !done(p, s, i))
    const text = name(s, stuck)
    const old = out.get(text)
    if (old) old.orders += n
    else out.set(text, { text, orders: n, order: orderTo(all, k), stuck })
  }
  return [...out.values()]
}

export interface Broken { order: number[]; /** Where the round begins that can go on for ever. */ round?: number; who?: number }
export interface Checked {
  states: number
  /** Two at once in the critical section. */
  two: Broken | null
  /** Nobody is inside, somebody wants in, and nobody who is still trying will ever get in. */
  stuck: Broken | null
  /** One that has asked is passed by again and again. */
  passed: Broken | null
  /** put into a full buffer, or take from an empty one. */
  wrong: Broken | null
}
/** The three demands on a critical section, tried on every state. */
export function checkAll(p: Program): Checked {
  const all = explore(p)
  const keys = [...all.keys()]
  const n = p.threads.length
  const isIn = (s: State, i: number) => inside(p, s).includes(i)
  const rests = (s: State, i: number) => done(p, s, i) || (at(p, s, i)!.k === 'rest' && blockedAt(s, i) === null)
  const two = keys.find((k) => inside(p, all.get(k)!.s).length > 1)
  let wrong: Broken | null = null
  for (const k of keys) {
    const t = all.get(k)!.to.find((x) => x.wrong)
    if (t) {
      wrong = { order: [...orderTo(all, k), t.who] }
      break
    }
  }
  const has = p.threads.map((t) => t.lines.findIndex((l) => ['cs', 'put', 'take'].includes(l.k)))
  // Still on the way in: before its critical section.
  const tries = (s: State, i: number) => !rests(s, i) && !isIn(s, i) && has[i] >= 0 && s.pc[i] < has[i]
  const stuck = keys.find((k) => {
    const s0 = all.get(k)!.s
    const who = p.threads.flatMap((_, i) => (tries(s0, i) ? [i] : []))
    if (!who.length || inside(p, s0).length || p.threads.some((_, i) => !who.includes(i) && !rests(s0, i))) return false
    const seen = new Set([k])
    const line = [k]
    for (const c of line) for (const t of all.get(c)!.to) {
      if (!who.includes(t.who) || seen.has(t.k)) continue
      if (inside(p, all.get(t.k)!.s).length) return false
      seen.add(t.k)
      line.push(t.k)
    }
    return true
  })
  return {
    states: all.size, wrong,
    two: two === undefined ? null : { order: orderTo(all, two) },
    stuck: stuck === undefined ? null : { order: [...orderTo(all, stuck), ...lastLooks(p, all.get(stuck)!.s, p.threads.flatMap((_, i) => (tries(all.get(stuck)!.s, i) ? [i] : [])))], who: p.threads.findIndex((_, i) => tries(all.get(stuck)!.s, i)) },
    passed: n > 1 ? starved(p, all, isIn) : null,
  }
}
/** Those who are stuck go on until each of them has looked and nothing changes any more. */
function lastLooks(p: Program, s: State, who: number[]): number[] {
  const out: number[] = []
  for (const waiting = new Set(who); waiting.size && out.length < 12; ) {
    const i = [...waiting][0]
    waiting.delete(i)
    const r = step(p, s, i)
    if (!r) continue
    out.push(i)
    if (!r.m.stays) waiting.add(i)
    s = r.s
  }
  return out
}
/** A round in which one that stands at its first wait stays there while another goes in. */
function starved(p: Program, all: Map<string, Node>, isIn: (s: State, i: number) => boolean): Broken | null {
  let best: Broken | null = null
  p.threads.forEach((t, i) => {
    const gate = t.lines.findIndex((l) => ['while', 'tas', 'P'].includes(l.k))
    const door = t.lines.findIndex((l) => l.k === 'cs')
    if (gate < 0 || door < gate) return
    // Its request counts once it stands in the line of a semaphore; at a while it has asked.
    const waits = (s: State) => s.pc[i] >= gate && s.pc[i] < door && (t.lines[gate].k !== 'P' || s.pc[i] > gate || blockedAt(s, i) !== null)
    /** It looks, and must go on waiting. */
    const looks = (s: State) => blockedAt(s, i) !== null || (['while', 'tas'].includes(at(p, s, i)!.k) && !!step(p, s, i)?.m.stays)
    for (const [k, node] of all) {
      if (!waits(node.s)) continue
      const start = orderTo(all, k)
      if (best && start.length >= best.round!) continue
      // From here, without a move of `i`: into the critical section and back to this very state.
      const from = new Map<string, { k: string; who: number } | null>([[`0${k}`, null]])
      const line: [string, boolean][] = [[k, false]]
      let end: string | null = null
      for (const [c, went] of line) {
        for (const x of all.get(c)!.to) {
          if (x.who === i || !waits(all.get(x.k)!.s)) continue
          const here = all.get(x.k)!.s
          const w = went || (isIn(here, x.who) && looks(here))
          const id = `${Number(w)}${x.k}`
          if (from.has(id)) continue
          from.set(id, { k: `${Number(went)}${c}`, who: x.who })
          line.push([x.k, w])
          if (w && x.k === k) end = id
        }
        if (end) break
      }
      if (!end) continue
      const round: number[] = []
      for (let id = end, c = from.get(id); c; id = c.k, c = from.get(id)) {
        // Where the other one has just gone in, it looks once.
        if (id[0] === '1' && c.k[0] === '0' && blockedAt(node.s, i) === null) round.unshift(i)
        round.unshift(c.who)
      }
      best = { order: [...start, ...round], round: start.length, who: i }
    }
  })
  return best
}

/** Two ready-made orders: one after the other, and turn by turn. */
export function simple(p: Program, how: 'one' | 'turns', most: number): number[] {
  const out: number[] = []
  let s = begin(p)
  let last = how === 'one' ? 0 : -1
  while (out.length < most) {
    const who = p.threads.map((_, i) => (last + i + (how === 'one' ? 0 : 1)) % p.threads.length).find((i) => {
      const r = step(p, s, i)
      // Looking again changes nothing: let another one go.
      return r && (key(p, r.s) !== key(p, s) || how === 'turns')
    })
    if (who === undefined) break
    const was = key(p, s)
    s = step(p, s, who)!.s
    out.push(who)
    last = who
    if (key(p, s) === was && !p.threads.some((_, i) => { const r = step(p, s, i); return r && key(p, r.s) !== was })) break
  }
  return out
}
