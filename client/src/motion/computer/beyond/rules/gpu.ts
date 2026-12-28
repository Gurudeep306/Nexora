/*
  Computer Organisation, beyond: what a graphics processor does. Which pixels a triangle covers, how one instruction
  drives many lanes and what an `if` costs them, how groups of lanes hide the wait for memory, how a grid of multipliers
  multiplies matrices, and when the way to the other processor pays. No drawing here.
*/

/* ------------------------------------------------------------ triangles */

export type Point = [x: number, y: number]
/** Twice the area to the left of a → b at p; the sign says on which side p lies. */
export const edge = (a: Point, b: Point, p: Point) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])

export interface Pixel { x: number; y: number; /** The share of each corner; they add up to 1. */ share: [number, number, number] }
/** The pixels whose centre lies in the triangle. A centre exactly on an edge counts for one side only (top-left rule). */
export function cover(corners: [Point, Point, Point], width: number, height: number): Pixel[] {
  let [a, b, c] = corners
  let area = edge(a, b, c)
  if (area === 0) return []
  const swapped = area < 0
  if (swapped) [b, c, area] = [c, b, -area]
  // y runs down the screen, so with this turn a top edge runs to the right and a left edge runs up.
  const mine = (p: Point, q: Point) => (p[1] === q[1] && q[0] > p[0]) || q[1] < p[1]
  const out: Pixel[] = []
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const p: Point = [x + 0.5, y + 0.5]
    const w = [edge(b, c, p), edge(c, a, p), edge(a, b, p)]
    const own = [mine(b, c), mine(c, a), mine(a, b)]
    if (!w.every((v, i) => v > 0 || (v === 0 && own[i]))) continue
    const s = w.map((v) => v / area)
    out.push({ x, y, share: swapped ? [s[0], s[2], s[1]] : [s[0], s[1], s[2]] })
  }
  return out
}

/* ---------------------------------------------------------------- lanes */

export type Lane = Record<string, number>
export type Stmt =
  | { text: string; run: (lane: Lane) => void }
  | { text: string; when: (lane: Lane) => boolean; then: Stmt[]; other?: Stmt[] }
export interface Beat {
  text: string
  /** Which lanes really work on this beat. */
  mask: boolean[]
  lanes: Lane[]
  /** How deep inside `if`s it stands. */
  depth: number
}
/** One instruction for all lanes at a time. Both sides of an `if` are walked when the lanes disagree. */
export function lockstep(program: Stmt[], start: Lane[]): { beats: Beat[]; busy: number } {
  const lanes = start.map((l) => ({ ...l }))
  const beats: Beat[] = []
  const note = (text: string, mask: boolean[], depth: number) => beats.push({ text, mask: [...mask], lanes: lanes.map((l) => ({ ...l })), depth })
  const walk = (body: Stmt[], mask: boolean[], depth: number) => {
    for (const s of body) {
      if ('run' in s) {
        lanes.forEach((l, i) => mask[i] && s.run(l))
        note(s.text, mask, depth)
        continue
      }
      const yes = lanes.map((l, i) => mask[i] && s.when(l))
      const no = mask.map((m, i) => m && !yes[i])
      note(s.text, mask, depth)
      if (yes.some(Boolean)) walk(s.then, yes, depth + 1)
      if (s.other && no.some(Boolean)) walk(s.other, no, depth + 1)
    }
  }
  walk(program, lanes.map(() => true), 0)
  const work = beats.reduce((n, b) => n + b.mask.filter(Boolean).length, 0)
  return { beats, busy: beats.length ? work / (beats.length * lanes.length) : 0 }
}

/* ------------------------------------------------------ who takes which work */

export type Work = 'corner' | 'pixel'
export interface Frame { corner: number; pixel: number }
/**
 * One picture as portions of work on `units` equal places; a place does one portion a step. `split`: the first so many
 * places can only do corners, the rest only pixels. Pixels come in as the corners before them are done.
 */
export function share(frame: Frame, units: number, split?: number): (Work | null)[][] {
  const done = { corner: 0, pixel: 0 }
  const steps: (Work | null)[][] = []
  while (done.pixel < frame.pixel || done.corner < frame.corner) {
    const left = { corner: frame.corner - done.corner, pixel: Math.floor((frame.pixel * done.corner) / frame.corner) - done.pixel }
    const row = Array.from({ length: units }, (_, i): Work | null => {
      // Pixels first where there is a choice: they are what the picture is waiting for.
      const may: Work[] = split === undefined ? ['pixel', 'corner'] : i < split ? ['corner'] : ['pixel']
      const take = may.find((w) => left[w] > 0) ?? null
      if (take) { left[take]--; done[take]++ }
      return take
    })
    steps.push(row)
  }
  return steps
}

/* --------------------------------------------------- many warps, one voice */

export interface WarpBeat {
  /** The warp that gets this cycle, and its instruction; null: all of them wait. */
  warp: number | null
  op: number | null
  /** For each warp: the next instruction, and the cycle until which it waits for memory (0: it is ready). */
  next: number[]
  until: number[]
}
/** One instruction a cycle for all lanes of one warp. Whoever loads waits `wait` cycles; the turn goes round. */
export function takeTurns(program: { text: string; load?: boolean }[], warps: number, wait: number): WarpBeat[] {
  const next = Array<number>(warps).fill(0)
  const until = Array<number>(warps).fill(0)
  const beats: WarpBeat[] = []
  let last = -1
  for (let c = 1; next.some((n, i) => n < program.length || until[i] > c); c++) {
    let pick: number | null = null
    for (let k = 1; k <= warps && pick === null; k++) {
      const w = (last + k + warps) % warps
      if (next[w] < program.length && until[w] <= c) pick = w
    }
    const op = pick === null ? null : next[pick]
    if (pick !== null) {
      if (program[next[pick]].load) until[pick] = c + 1 + wait
      next[pick]++
      last = pick
    }
    beats.push({ warp: pick, op, next: [...next], until: until.map((u) => (u > c ? u : 0)) })
  }
  return beats
}

/* ------------------------------------------------- a grid of multipliers */

export interface Tick {
  /** The input and the running sum inside each cell after this tick; null while nothing has come. */
  x: (number | null)[][]
  sum: (number | null)[][]
  /** What falls out below, by column. */
  out: (number | null)[]
}
/**
 * X times W on a grid that holds W: inputs move right, sums move down, one cell a tick. Input column i starts i
 * ticks late, so every number meets the sum it belongs to.
 */
export function systolic(X: number[][], W: number[][]): { ticks: Tick[]; result: number[][] } {
  const rows = W.length
  const cols = W[0].length
  if (!X.every((r) => r.length === rows)) throw new Error('Each row of X needs as many numbers as W has rows.')
  const result = X.map(() => Array<number>(cols).fill(NaN))
  let x: (number | null)[][] = W.map((r) => r.map(() => null))
  let sum: (number | null)[][] = W.map((r) => r.map(() => null))
  const ticks: Tick[] = []
  const last = X.length - 1 + rows - 1 + cols - 1
  for (let t = 0; t <= last; t++) {
    const nx = x.map((row, i) => row.map((_, j) => (j ? row[j - 1] : (X[t - i]?.[i] ?? null))))
    const ns = nx.map((row, i) => row.map((v, j) => (v === null ? null : (i ? sum[i - 1][j]! : 0) + v * W[i][j])))
    const out = ns[rows - 1].map((v, j) => {
      const k = t - (rows - 1) - j
      if (v !== null && k >= 0 && k < X.length) result[k][j] = v
      return v
    })
    ;[x, sum] = [nx, ns]
    ticks.push({ x, sum, out })
  }
  return { ticks, result }
}

/* --------------------------------------------------------- which processor */

export interface Doer { /** Seconds before it starts at all. */ start: number; /** Sums a second. */ rate: number; /** Bytes a second out of its own memory. */ memory: number; /** Bytes a second on the way to it and back; none: it shares the memory. */ way?: number; /** While it is at it. */ watt: number }
/** `n` numbers of 4 bytes, each used in `sums` sums. The slower of calculating and fetching counts, they run side by side. */
export function timeOn(d: Doer, n: number, sums: number): { start: number; copy: number; work: number; total: number; joule: number } {
  const bytes = 4 * n
  const copy = d.way ? (2 * bytes) / d.way : 0
  const work = Math.max((n * sums) / d.rate, bytes / d.memory)
  return { start: d.start, copy, work, total: d.start + copy + work, joule: d.watt * (d.start + copy + work) }
}
/** Round numbers of 2026: a laptop chip, whose parts share one memory, and a card with a memory of its own. */
export const DOERS = {
  cpu: { start: 0, rate: 5e11, memory: 1e11, watt: 20 },
  gpu: { start: 2e-5, rate: 4e12, memory: 1.5e11, watt: 15 },
  npu: { start: 2e-4, rate: 2e13, memory: 1.5e11, watt: 6 },
  card: { start: 2e-5, rate: 1e14, memory: 1.8e12, way: 6.3e10, watt: 400 },
} satisfies Record<string, Doer>
export type DoerId = keyof typeof DOERS
