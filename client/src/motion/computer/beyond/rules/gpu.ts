/*
  Computer Organisation, beyond: what a graphics processor does. Which pixels a triangle covers, how one instruction
  drives many lanes and what an `if` costs them, and how a grid of multipliers multiplies matrices. No drawing here.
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
