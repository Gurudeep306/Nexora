/*
  Two programs mixed, as ways through a grid: i steps of the first program across, j of the second one down. A pair that conflicts is a
  field; a way above it runs the first program's step first. A way counts as conflict serializable when all fields lie on one side.
*/
import { conflict, type Schedule } from './schedule.ts'

export interface Ways {
  /** [i][j]: the number of ways to a corner: all, and those that run the first (the second) program first in every conflict. */
  all: number[][]
  first: number[][]
  second: number[][]
  walls: { i: number; j: number }[]
  /** One way with walls on both sides, if there is one. */
  split?: [number, number][]
}
export function ways(a: Schedule, b: Schedule): Ways {
  const [m, n] = [a.length, b.length]
  const walls = a.flatMap((x, i) => b.flatMap((y, j) => (conflict(x, y) ? [{ i, j }] : [])))
  /** Counts the ways that may only take allowed steps: across(i, j) goes from corner (i, j) to (i + 1, j). */
  const count = (across: (i: number, j: number) => boolean, down: (i: number, j: number) => boolean) => {
    const w = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= n; j++) w[i][j] = !i && !j ? 1 : (i && across(i - 1, j) ? w[i - 1][j] : 0) + (j && down(i, j - 1) ? w[i][j - 1] : 0)
    return w
  }
  const yes = () => true
  // First program first: its step i must be over before step j of the other one, for each wall (i, j).
  const first = count(yes, (i, j) => walls.every((w) => w.j !== j || i > w.i))
  const second = count((i, j) => walls.every((w) => w.i !== i || j > w.j), yes)
  let split: Ways['split']
  const go = (p: [number, number][]) => {
    if (split) return
    const [i, j] = p.at(-1)!
    if (i === m && j === n) {
      const side = new Set(walls.map((w) => p.some(([x, y]) => x === w.i + 1 && y <= w.j)))
      if (side.size > 1) split = p
      return
    }
    // Turn as often as possible, so that the picture looks like a mix.
    const steps: [number, number][] = [[i + 1, j], [i, j + 1]]
    for (const s of p.length % 2 ? steps : steps.reverse()) if (s[0] <= m && s[1] <= n) go([...p, s])
  }
  go([[0, 0]])
  return { all: count(yes, yes), first, second, walls, split }
}
