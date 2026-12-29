/*
  Where the gates of a circuit stand and how its wires run: inputs at the left,
  every gate one column after the last thing it waits for, wires with corners at
  right angles in the lanes between the columns. Units, not pixels.
*/
import type { Circuit, Kind } from './net.ts'

export type Pt = [number, number]
export interface Node {
  id: string
  kind: 'in' | 'const' | 'gate' | 'out'
  name: string
  op?: Kind
  x: number; y: number; w: number; h: number
  /** Where its inputs arrive, from the top; `from` names the net of each. */
  pins: Pt[]
  from: string[]
  /** Where its result leaves. */
  tip: Pt
  /** A block has several, one for each net it makes. */
  tips?: { net: string; at: Pt }[]
  /** It looks to the left: what goes in comes from the right. */
  flip?: boolean
}
export interface Wire { net: string; /** One way for each place it goes to, from its source. */ ways: Pt[][]; dots: Pt[]; long: number }
/** `board`: made of parts at fixed places; its edge is the edge of the tile it is in. */
export interface Laid { w: number; h: number; nodes: Node[]; wires: Wire[]; board?: boolean; tags?: [string, number, number][]; face?: [number, number, number] }

const TILE = 6.4
const GAP = 1.5
export const tileH = (pins: number) => Math.max(4.6, pins * 1.7 + 1.2)

interface Cell { node?: Node; net: string; h: number; y: number }
const mid = (c: Cell) => c.y + c.h / 2

export function place(c: Circuit): Laid {
  const col = new Map<string, number>(c.ins.map((i) => [i, 0]))
  for (const g of c.gates) {
    for (const n of g.in) if ((n === '0' || n === '1') && !col.has(n)) col.set(n, 0)
    col.set(g.id, 1 + Math.max(...g.in.map((n) => col.get(n)!)))
  }
  for (const o of c.outs) if (!col.has(o.from)) col.set(o.from, 0)
  const last = 1 + Math.max(...col.values())
  const make = (id: string, kind: Node['kind'], name: string, from: string[], op?: Kind): Node => ({ id, kind, name, op, from: [...from], x: 0, y: 0, w: kind === 'gate' ? TILE : 3, h: kind === 'gate' ? tileH(from.length) : 3, pins: [], tip: [0, 0] })
  const cols: Cell[][] = Array.from({ length: last + 1 }, () => [])
  const put = (k: number, node: Node) => cols[k].push({ node, net: node.id, h: node.h, y: 0 })
  for (const i of c.ins) put(0, make(i, 'in', i, []))
  for (const k of ['0', '1']) if (col.has(k)) put(0, make(k, 'const', k, []))
  for (const g of c.gates) put(col.get(g.id)!, make(g.id, 'gate', g.id, g.in, g.op))
  for (const o of c.outs) put(last, make(`out:${o.name}`, 'out', o.name, [o.from]))
  // A net that passes a column gets a lane in it.
  const reach = new Map<string, number>()
  cols.forEach((cells, k) => cells.forEach(({ node }) => node!.from.forEach((n) => reach.set(n, Math.max(reach.get(n) ?? 0, k)))))
  for (const [n, to] of reach) for (let k = col.get(n)! + 1; k < to; k++) cols[k].push({ net: n, h: 0.9, y: 0 })

  const find = (k: number, net: string) => cols[k].find((x) => x.net === net)!
  const pinY = (x: Cell, i: number, n: number) => x.y + (x.h * (i + 1)) / (n + 1)
  const spread = (cells: Cell[], want: number[]) => {
    // Everything as near to where it wants to be as the order allows: neighbours that push each other move as one block.
    const off: number[] = []
    let y = 0
    cells.forEach((x, i) => { off[i] = y; y += x.h + (x.node || cells[i + 1]?.node ? GAP : 0.9) })
    const blocks: { sum: number; n: number; from: number }[] = []
    want.forEach((v, i) => {
      blocks.push({ sum: v - cells[i].h / 2 - off[i], n: 1, from: i })
      while (blocks.length > 1 && blocks.at(-2)!.sum / blocks.at(-2)!.n > blocks.at(-1)!.sum / blocks.at(-1)!.n) {
        const b = blocks.pop()!
        blocks.at(-1)!.sum += b.sum
        blocks.at(-1)!.n += b.n
      }
    })
    blocks.forEach((b, k) => { for (let i = b.from; i < (blocks[k + 1]?.from ?? cells.length); i++) cells[i].y = b.sum / b.n + off[i] })
  }
  const mean = (v: number[], or: number) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : or)
  const left = (k: number, x: Cell) => mean((x.node ? x.node.from : [x.net]).map((n) => mid(find(k - 1, n))), mid(x))
  const right = (k: number, x: Cell) => mean((cols[k + 1] ?? []).flatMap((q) => (q.node ? q.node.from.flatMap((n, i) => (n === x.net ? [pinY(q, i, q.node!.from.length)] : [])) : q.net === x.net ? [mid(q)] : [])), mid(x))
  const sortPins = (k: number) => cols[k].forEach(({ node }) => node?.from.sort((a, b) => mid(find(k - 1, a)) - mid(find(k - 1, b)) || (a < b ? -1 : 1)))
  spread(cols[0], cols[0].map((_, i) => i * 4.5))
  for (let round = 0; round < 6; round++) {
    for (let k = 1; k <= last; k++) {
      const want = new Map(cols[k].map((x) => [x, left(k, x)]))
      if (round < 3) cols[k].sort((a, b) => want.get(a)! - want.get(b)!)
      sortPins(k)
      // A thing with one wire looks best straight behind its source.
      spread(cols[k], cols[k].map((x) => want.get(x)!))
    }
    if (round < 5) for (let k = last - 1; k >= 0; k--) spread(cols[k], cols[k].map((x) => (round % 2 ? (right(k, x) + left0(k, x)) / 2 : right(k, x))))
  }
  function left0(k: number, x: Cell) { return k ? left(k, x) : mid(x) }

  /* ---- lanes between the columns */
  interface Run { net: string; s: number; to: number[]; track: number }
  const runsAt = (k: number): Run[] => {
    const out = new Map<string, Run>()
    for (const x of cols[k + 1]) {
      const pins = x.node ? x.node.from.map((n, i): [string, number] => [n, pinY(x, i, x.node!.from.length)]) : [[x.net, mid(x)] as [string, number]]
      for (const [n, y] of pins) {
        if (!out.has(n)) out.set(n, { net: n, s: mid(find(k, n)), to: [], track: -1 })
        out.get(n)!.to.push(y)
      }
    }
    return [...out.values()]
  }
  const NEAR = 0.55
  const all: { runs: Run[]; tracks: number }[] = []
  for (let k = 0; k < last; k++) {
    let runs: Run[] = []
    for (let tries = 0; ; tries++) {
      // A bend smaller than this looks like a mistake: bring the thing with one wire level with it.
      for (const x of cols[k + 1]) if (x.node ? x.node.from.length === 1 : true) { const d = mid(find(k, x.node ? x.node.from[0] : x.net)) - mid(x); if (Math.abs(d) < 0.35) x.y += d }
      runs = runsAt(k)
      const bent = runs.filter((r) => r.to.some((y) => Math.abs(y - r.s) > 1e-6))
      // a must turn before b where a's first piece and b's last one lie at the same height.
      const before = (a: Run, b: Run) => b.to.some((y) => Math.abs(y - a.s) < NEAR)
      const range = (r: Run) => [Math.min(r.s, ...r.to) - NEAR, Math.max(r.s, ...r.to) + NEAR]
      const order = [...bent].sort((a, b) => {
        const [da, db] = [mean(a.to, 0) >= a.s, mean(b.to, 0) >= b.s]
        return da !== db ? (da ? 1 : -1) : da ? b.s - a.s : a.s - b.s
      })
      let stuck: Run | undefined
      let rest = order
      const done: Run[] = []
      while (rest.length) {
        const next = rest.find((r) => !rest.some((q) => q !== r && before(q, r)))
        if (!next) { stuck = rest[0]; break }
        const [lo, hi] = range(next)
        next.track = Math.max(-1, ...done.filter((q) => { const [a, b] = range(q); return (a < hi && lo < b) || before(q, next) }).map((q) => q.track)) + 1
        done.push(next)
        rest = rest.filter((r) => r !== next)
      }
      if (!stuck || tries > 24) { all.push({ runs, tracks: 1 + Math.max(-1, ...runs.map((r) => r.track)) }); break }
      // Two wires want to change places: move everything from one of the targets down a little.
      const from = cols[k + 1].findIndex((x) => x.net === stuck!.net || x.node?.from.includes(stuck!.net))
      for (const x of cols[k + 1].slice(Math.max(0, from))) x.y += 0.7
      sortPins(k + 1)
    }
  }

  /* ---- pixels of it: x of every column, then the wires */
  let x = 0.8
  const lefts: number[] = []
  const rights: number[] = []
  cols.forEach((cells, k) => {
    lefts[k] = x
    const w = Math.max(...cells.map((q) => q.node?.w ?? 0))
    rights[k] = x + w
    x += w + (k < last ? 2.2 + Math.max(0, all[k].tracks - 1) * 1.05 : 0.8)
  })
  const top = Math.min(...cols.flat().map((q) => q.y)) - 0.8
  const bottom = Math.max(...cols.flat().map((q) => q.y + q.h)) + 0.8
  const nodes: Node[] = []
  cols.forEach((cells, k) => cells.forEach((q) => {
    if (!q.node) return
    const n = q.node
    n.x = lefts[k] + (rights[k] - lefts[k] - n.w) / (k === 0 ? 1 : 2)
    n.y = q.y - top
    n.pins = n.from.map((_, i) => [n.x, pinY(q, i, n.from.length) - top])
    n.tip = [n.x + n.w, n.y + n.h / 2]
    nodes.push(n)
  }))
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const wires: Wire[] = []
  for (const net of reach.keys()) {
    const src = byId.get(net)!
    const ways: Pt[][] = []
    const walk = (k: number, sofar: Pt[]) => {
      const run = all[k].runs.find((r) => r.net === net)
      if (!run) return
      const at = rights[k] + 1.1 + run.track * 1.05
      const go = (y: number): Pt[] => (Math.abs(y - run.s) < 1e-6 ? [] : [[at, run.s - top], [at, y - top]])
      for (const q of cols[k + 1]) {
        if (q.node) q.node.from.forEach((n, i) => { if (n === net) ways.push([...sofar, ...go(pinY(q, i, q.node!.from.length)), q.node!.pins[i]]) })
        else if (q.net === net) walk(k + 1, [...sofar, ...go(mid(q))])
      }
    }
    walk(col.get(net)!, [src.tip])
    wires.push({ net, ways, dots: forks(ways), long: Math.max(...ways.map(length)) })
  }
  return { w: x, h: bottom - top, nodes, wires }
}

export const length = (way: Pt[]) => way.reduce((s, p, i) => (i ? s + Math.abs(p[0] - way[i - 1][0]) + Math.abs(p[1] - way[i - 1][1]) : 0), 0)

/** Where three pieces of one net meet. */
export function forks(ways: Pt[][]): Pt[] {
  const spots = new Map<string, Pt>()
  const key = (p: Pt) => p.map((v) => v.toFixed(2)).join()
  for (const w of ways) for (const p of w.slice(1, -1)) spots.set(key(p), p)
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-3
  return [...spots.values()].filter((p) => {
    const dirs = new Set<string>()
    for (const w of ways) for (let i = 1; i < w.length; i++) {
      const [a, b] = [w[i - 1], w[i]]
      const flat = near(a[1], b[1])
      const [u, v] = flat ? [0, 1] : [1, 0]
      if (!near(a[v], p[v]) || p[u] < Math.min(a[u], b[u]) - 1e-3 || p[u] > Math.max(a[u], b[u]) + 1e-3) continue
      if (p[u] > Math.min(a[u], b[u]) + 1e-3) dirs.add(`${u}-`)
      if (p[u] < Math.max(a[u], b[u]) - 1e-3) dirs.add(`${u}+`)
    }
    return dirs.size > 2
  })
}
