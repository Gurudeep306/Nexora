/*
  Nexora Motion, compiler: a flow graph the reader can type, and the analyses of
  chapter 12 on it. Pure: no drawing here. content/gate-notes/_checks/cd/_lib12.py
  works the same sets out a second way and by walking paths;
  tests/compiler-flow.test.js compares them.
*/
import { readLine, type Line } from './program.ts'

export interface Block {
  name: string
  lines: Line[]
  to: string[]
}

/** `B1: i = 1; j = n -> B2 B3`, one block to a line. A block without an arrow ends the program. */
export function readGraph(src: string[], most = 6): Block[] {
  const rows = src.map((s) => s.trim()).filter(Boolean)
  if (!rows.length) throw new Error('Write at least one block, such as B1: x = 1 -> B2.')
  const out = rows.map((r): Block => {
    const m = /^([A-Za-z]\w*)\s*:\s*(.*?)\s*(?:(?:->|→)\s*([\w\s,]*))?$/.exec(r)
    if (!m) throw new Error(`Write a block as B1: x = 1; y = x -> B2. This is not one: ${r}`)
    return { name: m[1], lines: m[2].split(';').map((s) => s.trim()).filter(Boolean).map(readLine), to: [...new Set((m[3] ?? '').split(/[\s,]+/).filter(Boolean))] }
  })
  if (out.length > most) throw new Error(`Use at most ${most} blocks.`)
  for (const b of out) {
    if (out.filter((x) => x.name === b.name).length > 1) throw new Error(`Two blocks are called ${b.name}.`)
    if (b.lines.length > 5) throw new Error('Use at most 5 lines in a block.')
    const lost = b.to.find((t) => !out.some((x) => x.name === t))
    if (lost) throw new Error(`${b.name} leads to ${lost}, and there is no such block.`)
  }
  return out
}
export const preds = (g: Block[], name: string) => g.filter((b) => b.to.includes(name)).map((b) => b.name)

/** `a + b` as it stands in a set: a+b. */
export const tight = (e: string) => e.replace(/ /g, '')
const reads = (e: string): string[] => e.match(/[A-Za-z_]\w*/g) ?? []
export const allExprs = (g: Block[]) => [...new Set(g.flatMap((b) => b.lines.map((l) => l.expr).filter((e): e is string => !!e)))]

export interface Def {
  id: string
  name: string
  block: string
  line: number
}
export const allDefs = (g: Block[]): Def[] => g.flatMap((b) => b.lines.map((l, line) => ({ name: l.def, block: b.name, line })).filter((d): d is Omit<Def, 'id'> => !!d.name)).map((d, i) => ({ ...d, id: `d${i + 1}` }))

/** Four analyses of one shape: a direction, any path or all paths, and what one line adds and removes. */
export type Kind = 'live' | 'avail' | 'reach' | 'busy'
export const SHAPE: Record<Kind, { name: string; back: boolean; all: boolean }> = {
  live: { name: 'Live variables', back: true, all: false },
  avail: { name: 'Available expressions', back: false, all: true },
  reach: { name: 'Reaching definitions', back: false, all: false },
  busy: { name: 'Very busy expressions', back: true, all: true },
}
export const kindOf = (back: boolean, all: boolean) => (Object.keys(SHAPE) as Kind[]).find((k) => SHAPE[k].back === back && SHAPE[k].all === all)!

export const universe = (g: Block[], kind: Kind): string[] => (kind === 'live' ? [...new Set(g.flatMap((b) => b.lines.flatMap((l) => [...l.uses, ...(l.def ? [l.def] : [])])))].sort() : kind === 'reach' ? allDefs(g).map((d) => d.id) : allExprs(g))

/** What one block does to a set, line by line in the direction of the analysis. */
export function through(g: Block[], b: Block, kind: Kind, start: Iterable<string>): string[] {
  let now = new Set(start)
  const defs = allDefs(g)
  const exprs = allExprs(g)
  const lines = b.lines.map((l, i) => [l, i] as const)
  for (const [l, i] of SHAPE[kind].back ? lines.reverse() : lines) {
    if (kind === 'live') {
      if (l.def) now.delete(l.def)
      l.uses.forEach((u) => now.add(u))
    } else if (kind === 'reach') {
      if (l.def) now = new Set([...[...now].filter((d) => defs.find((x) => x.id === d)!.name !== l.def), defs.find((d) => d.block === b.name && d.line === i)!.id])
    } else {
      const kill = () => exprs.filter((e) => l.def && reads(e).includes(l.def)).forEach((e) => now.delete(e))
      if (kind === 'busy') kill()
      if (l.expr) now.add(l.expr)
      if (kind === 'avail') kill()
    }
  }
  return universe(g, kind).filter((x) => now.has(x))
}

export interface Visit {
  round: number
  block: string
  /** The blocks this one hears from: those after it when the analysis runs backwards. */
  from: string[]
  /** What arrives, and what leaves on the other side. */
  arrives: string[]
  leaves: string[]
  changed: boolean
}
export interface Solved {
  visits: Visit[]
  rounds: number
  IN: Record<string, string[]>
  OUT: Record<string, string[]>
}

/** Rounds over all blocks until one changes nothing. */
export function solve(g: Block[], kind: Kind): Solved {
  const { back, all } = SHAPE[kind]
  const full = universe(g, kind)
  const side = (all0: string[]) => Object.fromEntries(g.map((b) => [b.name, all0]))
  const near: Record<string, string[]> = side(all ? full : [])
  const far: Record<string, string[]> = side(all ? full : [])
  const visits: Visit[] = []
  let round = 0
  for (let moved = true; moved; ) {
    moved = false
    round++
    if (round > 40) throw new Error('This graph needs too many rounds.')
    for (const b of back ? [...g].reverse() : g) {
      const from = back ? b.to : preds(g, b.name)
      // Nothing comes in at the edge of the program: before the first block, or after a block without an arrow.
      const edge = back ? !b.to.length : b === g[0]
      const sets: string[][] = [...from.map((f) => far[f]), ...(edge ? [[]] : [])]
      const arrives = !sets.length ? (all ? full : []) : full.filter((x) => (all ? sets.every((s) => s.includes(x)) : sets.some((s) => s.includes(x))))
      const leaves = through(g, b, kind, arrives)
      const changed = arrives.join() !== near[b.name].join() || leaves.join() !== far[b.name].join()
      near[b.name] = arrives
      far[b.name] = leaves
      moved ||= changed
      visits.push({ round, block: b.name, from, arrives, leaves, changed })
    }
  }
  return { visits, rounds: round, IN: back ? far : near, OUT: back ? near : far }
}

/** A line whose expression is available just before it. */
export function reused(g: Block[]): { block: string; line: number; expr: string }[] {
  const { IN } = solve(g, 'avail')
  return g.flatMap((b) =>
    b.lines.flatMap((l, line) => (l.expr && through(g, { ...b, lines: b.lines.slice(0, line) }, 'avail', IN[b.name]).includes(l.expr) ? [{ block: b.name, line, expr: l.expr }] : [])),
  )
}

/* -------------------------------------------------------- one variable */

export interface Place {
  block: string
  /** Just before this line; the number of lines means the end of the block. */
  line: number
}
export interface Walk {
  place: Place
  /** What the walk meets there: a read, a write, the end of the program, or nothing. */
  meets: 'read' | 'write' | 'end' | 'pass'
}
/** Walk forward from a place in waves, one block in each, until x is read or written. */
export function walkFrom(g: Block[], x: string, at: Place): { live: boolean; waves: Walk[][] } {
  const seen = new Set<string>()
  let front: Place[] = [at]
  const waves: Walk[][] = []
  let live = false
  while (front.length) {
    const next: Place[] = []
    const wave: Walk[] = []
    for (const p of front) {
      const key = `${p.block} ${p.line}`
      if (seen.has(key)) continue
      seen.add(key)
      const b = g.find((y) => y.name === p.block)!
      const i = b.lines.findIndex((l, k) => k >= p.line && (l.uses.includes(x) || l.def === x))
      if (i >= 0) {
        const read = b.lines[i].uses.includes(x)
        live ||= read
        wave.push({ place: { block: b.name, line: i }, meets: read ? 'read' : 'write' })
        continue
      }
      wave.push({ place: { block: b.name, line: b.lines.length }, meets: b.to.length ? 'pass' : 'end' })
      next.push(...b.to.map((t) => ({ block: t, line: 0 })))
    }
    if (wave.length) waves.push(wave)
    front = next
  }
  return { live, waves }
}

/* ------------------------------------------------- constant propagation */

/** undefined: no path has come yet. 'x': not a constant. */
export type Value = number | 'x' | undefined
export type Env = Record<string, Value>
export const meet = (a: Value, b: Value): Value => (a === undefined ? b : b === undefined ? a : a === b ? a : 'x')

export function valueOf(l: Line, env: Env): Value {
  if (l.rhs === 'read()' || !l.rhs) return 'x'
  const [a, op, b] = l.rhs.split(' ')
  const v = (t: string): Value => (/^-?\d+$/.test(t) ? Number(t) : env[t])
  const p = v(a)
  if (op === undefined) return p
  const q = v(b)
  if (p === 'x' || q === 'x') return 'x'
  if (p === undefined || q === undefined) return undefined
  if ((op === '/' || op === '%') && q === 0) return 'x'
  return op === '+' ? p + q : op === '-' ? p - q : op === '*' ? p * q : op === '/' ? Math.floor(p / q) : ((p % q) + q) % q
}

export interface ConstVisit {
  round: number
  block: string
  from: string[]
  arrives: Env
  leaves: Env
  changed: boolean
}
export function constants(g: Block[]): { visits: ConstVisit[]; rounds: number; IN: Record<string, Env>; OUT: Record<string, Env> } {
  const names = universe(g, 'live')
  const none = (): Env => Object.fromEntries(names.map((n) => [n, undefined]))
  const IN = Object.fromEntries(g.map((b) => [b.name, none()]))
  const OUT = Object.fromEntries(g.map((b) => [b.name, none()]))
  const same = (a: Env, b: Env) => names.every((n) => a[n] === b[n])
  const visits: ConstVisit[] = []
  let round = 0
  for (let moved = true; moved; ) {
    moved = false
    round++
    for (const b of g) {
      const from = preds(g, b.name)
      // Before the first block nothing is known about any variable, so none is a constant.
      const arrives: Env = b === g[0] ? Object.fromEntries(names.map((n) => [n, 'x'])) : none()
      for (const f of from) for (const n of names) arrives[n] = meet(arrives[n], OUT[f][n])
      const leaves = { ...arrives }
      for (const l of b.lines) if (l.def) leaves[l.def] = valueOf(l, leaves)
      const changed = !same(arrives, IN[b.name]) || !same(leaves, OUT[b.name])
      IN[b.name] = arrives
      OUT[b.name] = leaves
      moved ||= changed
      visits.push({ round, block: b.name, from, arrives, leaves, changed })
    }
  }
  return { visits, rounds: round, IN, OUT }
}
