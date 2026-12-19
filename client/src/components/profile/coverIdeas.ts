/*
 * "Ideas" profile covers (covers.tsx): computer-science pictures on an
 * 800 × 200 canvas, in the landing's look (one soft ground colour per cover,
 * one strong colour for what the idea is about). Every random choice comes
 * from the profile's username, so each profile has its own picture and always
 * opens on the same one. Pure functions, no React: tests/cover-frames.test.js
 * checks them. The default cover ("auto") is one of these, picked by name.
 */
import { rng, seedOf } from './coverFrames.ts'

export const W = 800
export const H = 200
const f1 = (n: number) => Math.round(n * 10) / 10
const ideaRng = (name: string, idea: string) => rng(seedOf(`${name}:idea:${idea}`))

export const IDEA_IDS = ['network', 'branches', 'sorting', 'signal', 'paths', 'orbits', 'bits', 'night'] as const
export type IdeaId = (typeof IDEA_IDS)[number]

/** The cover a profile gets before its owner picks one. */
export function autoIdea(name: string): IdeaId {
  return IDEA_IDS[seedOf(`${name}:auto`) % IDEA_IDS.length]!
}

/* ── Network: a graph, lit outward from one node as a breadth-first search ── */
export function network(name: string) {
  const r = ideaRng(name, 'network')
  const cols = 10
  const rows = 3
  const cw = W / cols
  const ch = H / rows
  // The search starts right of centre, clear of the profile picture on the left.
  const sc = 6
  const grid: (number | null)[][] = []
  const nodes: { x: number; y: number; r: number; d: number }[] = []
  for (let j = 0; j < rows; j++) {
    grid.push([])
    for (let i = 0; i < cols; i++) {
      if (r() < 0.2 && !(i === sc && j === 1)) {
        grid[j]!.push(null)
        continue
      }
      grid[j]!.push(nodes.length)
      nodes.push({ x: f1(cw * (i + 0.5) + (r() - 0.5) * cw * 0.5), y: f1(ch * (j + 0.5) + (r() - 0.5) * ch * 0.4), r: f1(7 + r() * 5), d: -1 })
    }
  }
  const edges: { a: number; b: number; lit: boolean }[] = []
  const adj: number[][] = nodes.map(() => [])
  const link = (a: number | null | undefined, b: number | null | undefined) => {
    if (a == null || b == null) return
    edges.push({ a, b, lit: false })
    adj[a]!.push(b)
    adj[b]!.push(a)
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = grid[j]![i]
      if (r() < 0.85) link(a, grid[j]![i + 1])
      if (j + 1 < rows && r() < 0.55) link(a, grid[j + 1]![i])
      if (j + 1 < rows && r() < 0.25) link(a, grid[j + 1]![i + 1])
    }
  // Breadth-first from a node in the middle row, a few levels deep.
  const start = grid[1]![sc]!
  const depth = 3 + Math.floor(r() * 3)
  nodes[start]!.d = 0
  const queue = [start]
  while (queue.length) {
    const u = queue.shift()!
    if (nodes[u]!.d >= depth) continue
    for (const v of adj[u]!)
      if (nodes[v]!.d < 0) {
        nodes[v]!.d = nodes[u]!.d + 1
        queue.push(v)
      }
  }
  for (const e of edges) e.lit = nodes[e.a]!.d >= 0 && nodes[e.b]!.d >= 0 && Math.abs(nodes[e.a]!.d - nodes[e.b]!.d) === 1
  return { nodes, edges, depth }
}

/* ── Branches: a binary tree with one root-to-leaf path picked out ─────────── */
export function branches(name: string) {
  const r = ideaRng(name, 'branches')
  const levels = 5
  const nodes: { id: number; level: number; x: number; y: number; on: boolean }[] = []
  const edges: { a: number; b: number; on: boolean }[] = []
  const present = new Set<number>([1])
  for (let id = 2; id < 2 ** levels; id++) if (present.has(id >> 1) && (id < 4 || r() < 0.72)) present.add(id)
  // The path: from the root, a present child each step, as deep as it goes.
  const path = new Set<number>([1])
  let at = 1
  for (;;) {
    const kids = [at * 2, at * 2 + 1].filter((k) => present.has(k))
    if (!kids.length) break
    at = kids[Math.floor(r() * kids.length)]!
    path.add(at)
  }
  for (const id of [...present].sort((a, b) => a - b)) {
    const level = Math.floor(Math.log2(id))
    const slot = id - 2 ** level
    const x = f1(16 + ((slot + 0.5) * (W - 32)) / 2 ** level)
    const y = f1(26 + level * 37)
    nodes.push({ id, level, x, y, on: path.has(id) })
  }
  const at2 = new Map(nodes.map((n, i) => [n.id, i]))
  for (const n of nodes) if (n.id > 1) edges.push({ a: at2.get(n.id >> 1)!, b: at2.get(n.id)!, on: path.has(n.id) && path.has(n.id >> 1) })
  return { nodes, edges }
}

/* ── Sorting: bars, the left part sorted, the next pair being compared ─────── */
export function sorting(name: string) {
  const r = ideaRng(name, 'sorting')
  const n = 32
  const step = W / n
  const hs = Array.from({ length: n }, () => Math.round(28 + r() * 140))
  const done = 9 + Math.floor(r() * 12)
  const head = hs.slice(0, done).sort((a, b) => a - b)
  const all = [...head, ...hs.slice(done)]
  return {
    done,
    bars: all.map((h, i) => ({ x: f1(i * step + 4), w: f1(step - 8), h, y: H - h, kind: i < done ? 'sorted' : i === done || i === done + 1 ? 'compare' : 'rest' })),
  }
}

/* ── Signal: sine waves, twice the width so they can scroll seamlessly ────── */
export function signal(name: string) {
  const r = ideaRng(name, 'signal')
  const waves = Array.from({ length: 4 }, (_, k) => {
    const cycles = 2 + Math.floor(r() * 3) + (k === 0 ? 0 : 1)
    const amp = 16 + r() * 26
    const base = 54 + k * 30 + (r() - 0.5) * 14
    const phase = r() * Math.PI * 2
    let d = ''
    for (let x = 0; x <= W * 2; x += 8) d += `${x ? 'L' : 'M'}${x} ${f1(base + amp * Math.sin((x / W) * Math.PI * 2 * cycles + phase))}`
    const samples = Array.from({ length: 16 }, (_, i) => {
      const x = 25 + i * 50
      return { x, y: f1(base + amp * Math.sin((x / W) * Math.PI * 2 * cycles + phase)) }
    })
    return { d, samples }
  })
  return { waves }
}

/* ── Paths: a grid of cells and one shortest path across it (right or down) ─ */
export function paths(name: string) {
  const r = ideaRng(name, 'paths')
  const size = 30
  const gap = 8
  const cols = Math.floor((W + gap) / (size + gap))
  const rows = Math.floor((H + gap) / (size + gap))
  const ox = f1((W - (cols * (size + gap) - gap)) / 2)
  const oy = f1((H - (rows * (size + gap) - gap)) / 2)
  const moves = [...Array(cols - 1).fill('r'), ...Array(rows - 1).fill('d')] as ('r' | 'd')[]
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[moves[i], moves[j]] = [moves[j]!, moves[i]!]
  }
  const order = new Map<string, number>()
  let cx = 0
  let cy = 0
  order.set('0,0', 0)
  moves.forEach((m, k) => {
    if (m === 'r') cx++
    else cy++
    order.set(`${cx},${cy}`, k + 1)
  })
  const cells = []
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const k = order.get(`${x},${y}`)
      cells.push({ x: f1(ox + x * (size + gap)), y: f1(oy + y * (size + gap)), size, k: k ?? -1, shade: k != null ? 0 : r() < 0.2 ? 2 : 1 })
    }
  return { cells, length: moves.length + 1 }
}

/* ── Orbits: a round-robin of planets on circles around a sun at the right ── */
export function orbits(name: string) {
  const r = ideaRng(name, 'orbits')
  const cx = f1(560 + r() * 140)
  const cy = f1(70 + r() * 60)
  const rings = [70, 130, 195, 265, 340].map((rad, k) => ({ r: rad, planet: { a: f1(r() * 360), s: f1(5 + r() * 8) }, dur: 60 + k * 30 }))
  return { cx, cy, rings }
}

/* ── Bits: columns counting up in binary, one number per column ──────────── */
export function bits(name: string) {
  const r = ideaRng(name, 'bits')
  const size = 34
  const gap = 10
  const cols = Math.floor((W + gap) / (size + gap))
  const rows = 4
  const start = Math.floor(r() * 16)
  const ox = f1((W - (cols * (size + gap) - gap)) / 2)
  const oy = f1((H - (rows * (size + gap) - gap)) / 2)
  const tiles = []
  for (let c = 0; c < cols; c++) {
    const v = (start + c) % 16
    for (let b = 0; b < rows; b++) {
      const on = (v >> (rows - 1 - b)) & 1
      tiles.push({ x: f1(ox + c * (size + gap)), y: f1(oy + b * (size + gap)), size, on: on === 1, c })
    }
  }
  return { tiles, start }
}

/* ── Night: a starry sky with one constellation drawn as a path ────────────── */
export function night(name: string) {
  const r = ideaRng(name, 'night')
  const stars = Array.from({ length: 70 }, () => ({ x: f1(r() * W), y: f1(r() * H), r: f1(0.5 + r() * 1.3), d: f1(r() * 6) }))
  const n = 7
  const points = Array.from({ length: n }, (_, i) => ({ x: f1(90 + (i * (W - 180)) / (n - 1) + (r() - 0.5) * 60), y: f1(40 + r() * 120) }))
  return { stars, points, moon: { x: f1(60 + r() * 680), y: f1(30 + r() * 30) } }
}

/* ── Live: what each Ideas cover shows at a tick (one tick ≈ 0.45 s) ─────── */

/** Insertion sort on the cover's bars, one comparison per frame: the order of bar ids and the pair being compared. */
export function sortFrames(name: string) {
  const { bars } = sorting(name)
  const hs = bars.map((b) => b.h)
  const order = hs.map((_, i) => i)
  const frames: { order: number[]; a: number; b: number; done: number }[] = []
  for (let i = 1; i < order.length; i++) {
    let j = i
    while (j > 0) {
      frames.push({ order: order.slice(), a: j - 1, b: j, done: i })
      if (hs[order[j - 1]!]! <= hs[order[j]!]!) break
      ;[order[j - 1], order[j]] = [order[j]!, order[j - 1]!]
      j--
    }
  }
  frames.push({ order: order.slice(), a: -1, b: -1, done: order.length })
  return { heights: hs, frames }
}

/** The frame shown with motion off: a picture of the idea half-way through. */
export const STILL_TICK = -1

/** One line under the cover saying what is running, true to the frame on screen. */
export function ideaCaption(id: IdeaId, name: string, tick: number): string {
  switch (id) {
    case 'network': {
      const { depth } = network(name)
      const lvl = tick < 0 ? depth : tick % (depth + 3)
      return `Breadth-first search · level ${Math.min(lvl, depth)} of ${depth}`
    }
    case 'branches': {
      const n = branches(name).nodes.filter((v) => v.on).length
      const at = tick < 0 ? n : Math.min(n, (tick % (n + 3)) + 1)
      return `Root to leaf · depth ${at - 1} of ${n - 1}`
    }
    case 'sorting': {
      const { frames } = sortFrames(name)
      const k = tick < 0 ? Math.floor(frames.length / 2) : tick % (frames.length + 6)
      return k >= frames.length - 1 ? 'Insertion sort · sorted' : `Insertion sort · comparison ${k + 1} of ${frames.length - 1}`
    }
    case 'signal':
      return 'Sine waves · sampled every 50 px'
    case 'paths': {
      const { length } = paths(name)
      const k = tick < 0 ? length : Math.min(length, tick % (length + 6))
      return `Grid path · ${k} of ${length} cells`
    }
    case 'orbits':
      return 'Round robin · five orbits, one clock'
    case 'bits': {
      const { start } = bits(name)
      const v = (start + Math.max(0, tick)) % 16
      return `Counting in binary · ${v} = ${v.toString(2).padStart(4, '0')}`
    }
    case 'night':
      return 'A path through seven stars'
  }
}
