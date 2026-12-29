/*
  The wires of a board whose parts stand at fixed places: every net is a tree
  of square pieces on a grid of one unit. Two nets may cross, but they never
  share a piece of the way and never touch at a corner.
*/
import { forks, length, type Pt, type Wire } from './place.ts'

export type Side = 'l' | 'r' | 't' | 'b'
export interface End { at: Pt; side: Side }
export interface Net { net: string; from: End; to: End[] }
export interface Rect { x: number; y: number; w: number; h: number }

const STEP: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]]
const OUT: Record<Side, number> = { r: 0, b: 1, l: 2, t: 3 }
const BEND = 2.5, CROSS = 3, NEAR = 0.6

/** `open`: the edge of the board may be used by nothing but the ends that lie on it. */
export function route(nets: Net[], blocks: Rect[], w: number, h: number): Wire[] {
  const [W, H] = [w + 1, h + 1]
  const at = (x: number, y: number) => y * W + x
  const wall = new Uint8Array(W * H)
  // Which net runs along here, flat and upright; and where one has a corner, a fork or an end.
  const [flat, tall, spot] = [0, 1, 2].map(() => new Int16Array(W * H))
  const near = new Uint8Array(W * H)
  for (const b of blocks) for (let y = Math.max(0, b.y - 1); y <= Math.min(h, b.y + b.h + 1); y++) for (let x = Math.max(0, b.x - 1); x <= Math.min(w, b.x + b.w + 1); x++) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) wall[at(x, y)] = 1
    else near[at(x, y)] = 1
  }
  for (let x = 0; x <= w; x++) wall[at(x, 0)] = wall[at(x, h)] = 1
  for (let y = 0; y <= h; y++) wall[at(0, y)] = wall[at(w, y)] = 1
  const size = (n: Net) => n.to.reduce((s, t) => s + Math.abs(t.at[0] - n.from.at[0]) + Math.abs(t.at[1] - n.from.at[1]), 0)
  let order = nets.map((_, i) => i).sort((a, b) => size(nets[a]) - size(nets[b]) || a - b)
  for (let tries = 0; ; tries++) {
    const got = attempt(order)
    if (Array.isArray(got)) return nets.map((_, i) => got[order.indexOf(i)])
    if (tries > 40) throw new Error(`No way for the wire ${nets[got].net}.`)
    // The one that found no way goes first the next time.
    order = [got, ...order.filter((i) => i !== got)]
  }

  function attempt(list: number[]): Wire[] | number {
    for (const a of [flat, tall, spot]) a.fill(-1)
    const out: Wire[] = []
    // Nobody may stand where another net has to leave its part.
    nets.forEach((n, i) => [n.from, ...n.to].forEach(({ at: [x, y], side }) => { const [dx, dy] = STEP[OUT[side]]; spot[at(x + dx, y + dy)] = i }))
    for (const i of list) {
      const n = nets[i]
      const back = new Map<number, number>()
      const start = at(...n.from.at)
      back.set(start, -1)
      const ways: Pt[][] = []
      const todo = n.to.map((t, k) => ({ t, k })).sort((a, b) => far(n.from.at, a.t.at) - far(n.from.at, b.t.at))
      for (const { t, k } of todo) {
        const path = search(i, back, n.from, t)
        if (!path) return i
        for (let q = 1; q < path.length; q++) if (!back.has(path[q])) back.set(path[q], path[q - 1])
        path.forEach((p, q) => {
          const [a, b] = [path[q - 1], path[q + 1]]
          const f = (o?: number) => o !== undefined && Math.abs(o - p) === 1
          const v = (o?: number) => o !== undefined && Math.abs(o - p) > 1
          if (f(a) || f(b)) flat[p] = i
          if (v(a) || v(b)) tall[p] = i
          if (!((f(a) && f(b)) || (v(a) && v(b)))) spot[p] = i
        })
        const whole: number[] = []
        for (let p = path.at(-1)!; p !== -1; p = back.get(p)!) whole.unshift(p)
        ways[k] = straight(whole.map((p): Pt => [p % W, Math.floor(p / W)]))
      }
      out.push({ net: n.net, ways, dots: forks(ways), long: Math.max(...ways.map(length)) })
    }
    return out
  }

  function search(me: number, tree: Map<number, number>, from: End, to: End): number[] | null {
    const S = W * H * 4
    const cost = new Float64Array(S).fill(Infinity)
    const prev = new Int32Array(S).fill(-1)
    const heap: [number, number][] = []
    const push = (f: number, s: number) => { let i = heap.length; heap.push([f, s]); while (i && heap[(i - 1) >> 1][0] > f) { heap[i] = heap[(i - 1) >> 1]; i = (i - 1) >> 1 } heap[i] = [f, s] }
    const pop = () => { const top = heap[0], x = heap.pop()!; if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= x[0]) break; heap[i] = heap[c]; i = c } heap[i] = x } return top }
    const goal = at(...to.at)
    const [gx, gy] = to.at
    const enter = (OUT[to.side] + 2) % 4
    const guess = (p: number) => Math.abs((p % W) - gx) + Math.abs(Math.floor(p / W) - gy)
    const start = at(...from.at)
    for (const p of tree.keys()) for (let d = 0; d < 4; d++) {
      if (p === start ? d !== OUT[from.side] : wall[p]) continue
      // A fork right at a corner is fine; one more fork costs a little.
      cost[p * 4 + d] = p === start ? 0 : 0.5
      push(cost[p * 4 + d] + guess(p), p * 4 + d)
    }
    while (heap.length) {
      const [, s] = pop()
      const p = s >> 2, d = s & 3
      if (p === goal) {
        const path = [p]
        for (let q = prev[s]; q !== -1; q = prev[q]) path.unshift(q >> 2)
        return path
      }
      const [x, y] = [p % W, Math.floor(p / W)]
      for (let e = 0; e < 4; e++) {
        if (e === (d + 2) % 4) continue
        // The first piece out of a part is straight.
        if (e !== d && p === start) continue
        if (e !== d && (foreign(flat[p], me) || foreign(tall[p], me))) continue
        const [nx, ny] = [x + STEP[e][0], y + STEP[e][1]]
        if (nx < 0 || ny < 0 || nx > w || ny > h) continue
        const q = at(nx, ny)
        if (q !== goal && (wall[q] || tree.has(q))) continue
        if (q === goal && e !== enter) continue
        const along = e % 2 ? tall : flat, across = e % 2 ? flat : tall
        if (foreign(along[q], me) || foreign(spot[q], me)) continue
        if (e % 2 ? foreign(along[p], me) : foreign(along[p], me)) continue
        const c = cost[s] + 1 + (e !== d ? BEND : 0) + (foreign(across[q], me) ? CROSS : 0) + (near[q] ? NEAR : 0)
        const t = q * 4 + e
        if (c < cost[t] - 1e-9) { cost[t] = c; prev[t] = s; push(c + guess(q), t) }
      }
    }
    return null
  }
}
const foreign = (who: number, me: number) => who !== -1 && who !== me
const far = (a: Pt, b: Pt) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
const straight = (q: Pt[]) => q.filter((p, i) => !i || i === q.length - 1 || !((q[i - 1][0] === p[0] && p[0] === q[i + 1][0]) || (q[i - 1][1] === p[1] && p[1] === q[i + 1][1])))
