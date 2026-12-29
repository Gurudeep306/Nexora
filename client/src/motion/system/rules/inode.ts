/* An inode with some direct pointers and one pointer each to a single, a double and a triple indirect block. */
export interface Shape { block: number; address: number; direct: number }
export const per = (s: Shape) => s.block / s.address
/** How many data blocks each of the four ways reaches. */
export const reach = (s: Shape): number[] => [s.direct, per(s), per(s) ** 2, per(s) ** 3]
/** The way to data block `k` (from 0): how many lists lie between, and the line that is read in each of them, the inode's own pointer left out. */
export function way(s: Shape, k: number): { level: number; lines: number[] } | null {
  const r = reach(s)
  let left = k
  for (let level = 0; level < 4; level++) {
    if (left < r[level]) {
      if (!level) return { level, lines: [left] }
      const lines: number[] = []
      for (let d = level - 1; d >= 0; d--) { lines.push(Math.floor(left / per(s) ** d)); left %= per(s) ** d }
      return { level, lines }
    }
    left -= r[level]
  }
  return null
}
export const most = (s: Shape) => reach(s).reduce((a, b) => a + b, 0) * s.block
