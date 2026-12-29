/*
  Programs that share one memory, one processor and one paging disk; a small
  simulation in whole units of time. Every program works for PHASE touches with
  `w` pages, then moves on to `w` others. It has its share of the frames (LRU).
  A fault waits for the disk, which serves one after the other; after every
  WORK touches a program waits for a device of its own.
  The second engine is in _checks/os/_memory.py.
*/
export const PHASE = 600
export const TRIP = 40
export const WORK = 100
export const PAUSE = 300
export const LONG = 12000

export interface Load { share: number; busy: number; disk: number; touches: number; faults: number }

export function simulate(n: number, frames: number, w: number): Load {
  const share = Math.max(1, Math.floor(frames / n))
  const ps = Array.from({ length: n }, (_, id) => ({ id, seed: id * 7919 + 17, done: 0, page: -1, mem: [] as number[] }))
  const next = (p: (typeof ps)[number]) => {
    p.seed = (p.seed * 48271) % 2147483647
    return Math.floor(p.done / PHASE) * w + (p.seed % w)
  }
  let waiting = ps.map((p) => ({ at: 0, id: p.id }))
  const ready: number[] = []
  let [t, busy, disk, free, faults, touches] = [0, 0, 0, 0, 0, 0]
  const wake = () => {
    ready.push(...waiting.filter((x) => x.at <= t).sort((a, b) => a.at - b.at || a.id - b.id).map((x) => x.id))
    waiting = waiting.filter((x) => x.at > t)
  }
  while (t < LONG) {
    wake()
    if (!ready.length) { t = Math.min(...waiting.map((x) => x.at)); continue }
    const p = ps[ready.shift()!]
    for (;;) {
      if (t >= LONG) break
      if (p.page < 0) p.page = next(p)
      const k = p.mem.indexOf(p.page)
      if (k < 0) {
        // It waits for the disk; when it runs again the page is there.
        faults++
        const from = Math.max(t, free)
        free = from + TRIP
        disk += Math.max(0, Math.min(LONG, free) - Math.min(LONG, from))
        if (p.mem.length === share) p.mem.shift()
        p.mem.push(p.page)
        waiting.push({ at: free, id: p.id })
        break
      }
      p.mem.push(...p.mem.splice(k, 1))
      p.page = -1
      p.done++
      touches++
      busy++
      t++
      if (p.done % WORK === 0) { waiting.push({ at: t + PAUSE, id: p.id }); break }
    }
  }
  return { share, busy: busy / LONG, disk: disk / LONG, touches, faults }
}
