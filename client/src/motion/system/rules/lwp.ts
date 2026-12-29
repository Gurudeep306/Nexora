/* User threads on kernel threads on cores. A thread keeps its kernel thread while it sleeps in a call, and gives it back only when it has ended. */
import type { Work } from './degree.ts'
export type Kind = 'run' | 'io' | 'core' | 'lwp'
export interface Span { kind: Kind; from: number; to: number; core?: number }
export interface Plan { lives: Record<string, Span[]>; end: number }

export function run(threads: Work[], kernel: number, cores: number): Plan {
  const all = threads.map((w) => ({ w, k: 0, left: w.bursts[0], has: false, since: 0, core: -1, done: false }))
  const lives: Record<string, Span[]> = Object.fromEntries(threads.map((w) => [w.name, []]))
  const mark = (n: string, kind: Kind, t: number, core?: number) => {
    const l = lives[n].at(-1)
    if (l && l.kind === kind && l.to === t && l.core === core) l.to++
    else lives[n].push({ kind, from: t, to: t + 1, core })
  }
  let t = 0
  for (; all.some((x) => !x.done); t++) {
    let free = kernel - all.filter((x) => x.has).length
    for (const x of all) if (!x.done && !x.has && free > 0) { x.has = true; x.since = t; free-- }
    // Whoever is on a core stays there; free cores go to those who have waited longest.
    const line = all.filter((x) => x.has && x.k % 2 === 0 && x.core < 0).sort((a, b) => a.since - b.since)
    for (let c = 0; c < cores; c++) if (!all.some((x) => x.core === c)) { const x = line.shift(); if (x) x.core = c }
    for (const x of all) {
      if (x.done) continue
      const cpu = x.k % 2 === 0
      mark(x.w.name, !x.has ? 'lwp' : !cpu ? 'io' : x.core < 0 ? 'core' : 'run', t, x.has && cpu && x.core >= 0 ? x.core : undefined)
      if (!x.has || (cpu && x.core < 0) || --x.left) continue
      x.k++
      x.core = -1
      x.since = t + 1
      if (x.k === x.w.bursts.length) { x.done = true; x.has = false } else x.left = x.w.bursts[x.k]
    }
  }
  return { lives, end: t }
}
