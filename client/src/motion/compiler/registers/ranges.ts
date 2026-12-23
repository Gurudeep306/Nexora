/*
  Nexora Motion, compiler: registers for a straight piece of code. Each value
  lives from the line that writes it to the last line that reads it.
*/
import { liveAfter, liveBefore, type Line } from '../flow/program.ts'

/** One value: the name, the gap after which line it starts (0 = before the first), and the line that reads it last. */
export interface Range {
  name: string
  from: number
  to: number
}

/** The life of every value. A value nobody reads still takes a register on its own line. */
export function ranges(p: Line[], end: string[] = []): Range[] {
  const live = [liveBefore(p, end), ...liveAfter(p, end)]
  const out: Range[] = []
  const open = new Map<string, Range>()
  live.forEach((now, i) => {
    const def = i ? p[i - 1].def : null
    for (const [n, r] of open) if (!now.has(n) || n === def) {
      r.to = i
      open.delete(n)
    }
    for (const n of now) if (!open.has(n)) {
      const r = { name: n, from: i, to: p.length + 1 }
      open.set(n, r)
      out.push(r)
    }
    if (def && !now.has(def)) out.push({ name: def, from: i, to: i + 1 })
  })
  return out
}
/** How many values are held between line i and line i + 1, for i = 0 … n. */
export const held = (rs: Range[], n: number): number[] => Array.from({ length: n + 1 }, (_, i) => rs.filter((r) => r.from <= i && i < r.to).length)

/** Registers for the values in order of their start: the first one that is free. */
export function pack(rs: Range[]): number[] {
  const until: number[] = []
  return rs.map((r) => {
    let k = until.findIndex((t) => t <= r.from)
    if (k < 0) k = until.length
    until[k] = r.to
    return k
  })
}

export type Edge = [string, string]
/** Two names live at the same moment, or one written while the other is live, cannot share. */
export function interference(p: Line[], end: string[] = []): Edge[] {
  const seen = new Map<string, Edge>()
  const add = (a: string, b: string) => {
    if (a === b) return
    const e = [a, b].sort() as Edge
    seen.set(e.join(' '), e)
  }
  const first = [...liveBefore(p, end)]
  for (const a of first) for (const b of first) add(a, b)
  liveAfter(p, end).forEach((now, i) => {
    if (p[i].def) for (const b of now) add(p[i].def!, b)
  })
  return [...seen.values()]
}

export interface Colouring {
  /** The order in which nodes are taken off; `forced` when each had k neighbours or more. */
  off: { node: string; degree: number; forced: boolean }[]
  /** The colour of each node, 0 … k − 1, or −1 when none was left for it. */
  colour: Record<string, number>
}
/** Take off a node with fewer than k neighbours, again and again; colour on the way back. */
export function colouring(nodes: string[], edges: Edge[], k: number): Colouring {
  const near = (n: string) => edges.filter((e) => e.includes(n)).map(([a, b]) => (a === n ? b : a))
  const left = new Set(nodes)
  const off: Colouring['off'] = []
  while (left.size) {
    const deg = (n: string) => near(n).filter((x) => left.has(x)).length
    const all = [...left]
    const easy = all.find((n) => deg(n) < k)
    const node = easy ?? all.reduce((a, b) => (deg(b) > deg(a) ? b : a))
    off.push({ node, degree: deg(node), forced: !easy })
    left.delete(node)
  }
  const colour: Record<string, number> = {}
  for (const { node } of [...off].reverse()) {
    const used = new Set(near(node).map((x) => colour[x]))
    const c = Array.from({ length: k }, (_, i) => i).find((i) => !used.has(i))
    colour[node] = c ?? -1
  }
  return { off, colour }
}
/** The fewest colours, by trying them all. */
export function fewest(nodes: string[], edges: Edge[]): number {
  const go = (i: number, k: number, c: Record<string, number>): boolean =>
    i === nodes.length ||
    Array.from({ length: k }, (_, x) => x).some((x) => edges.every((e) => !e.includes(nodes[i]) || c[e[0] === nodes[i] ? e[1] : e[0]] !== x) && go(i + 1, k, { ...c, [nodes[i]]: x }))
  let k = 0
  while (!go(0, k, {})) k++
  return k
}

/** Why line `from` cannot move to place `to` (1-based), or '' when the program still means the same. */
export function whyNot(p: Line[], from: number, to: number): string {
  const x = p[from - 1]
  const [lo, hi] = from < to ? [from + 1, to] : [to, from - 1]
  for (let i = lo; i <= hi; i++) {
    const y = p[i - 1]
    if (x.def && y.uses.includes(x.def)) return `line ${i} reads ${x.def}, which this line writes`
    if (y.def && x.uses.includes(y.def)) return `line ${i} writes ${y.def}, which this line reads`
    if (x.def && x.def === y.def) return `line ${i} writes ${x.def} too`
    if (!x.def && !y.def) return `lines ${from} and ${i} must keep their order`
  }
  return ''
}
