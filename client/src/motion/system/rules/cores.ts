/* Jobs from one list on several equal cores: each goes to the core that is free first. As list_schedule in content/gate-notes/_checks/os/mplib.py. */
export interface Piece { name: string; need: number; core: number; from: number; to: number }
export type Order = 'list' | 'lpt' | 'spt'

export function assign(jobs: { name: string; need: number }[], cores: number, order: Order): Piece[] {
  const by = { list: () => 0, lpt: (a: { need: number }, b: { need: number }) => b.need - a.need, spt: (a: { need: number }, b: { need: number }) => a.need - b.need }[order]
  const free = Array<number>(cores).fill(0)
  return [...jobs].sort(by).map(({ name, need }) => {
    const core = free.indexOf(Math.min(...free))
    const from = free[core]
    free[core] += need
    return { name, need, core, from, to: from + need }
  })
}
/** No order can finish before this: the work shared out evenly, or the longest job alone. Jobs are whole, times are whole. */
export const floor = (jobs: { need: number }[], cores: number) => Math.max(Math.ceil(jobs.reduce((a, j) => a + j.need, 0) / cores), ...jobs.map((j) => j.need))
