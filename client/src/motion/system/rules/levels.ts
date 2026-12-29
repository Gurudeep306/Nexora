/*
  Three queues with feedback, and priorities that grow with waiting. The same rules as
  content/gate-notes/_checks/os/mlfqlib.py, compared with it by tests/system-rules.test.js. Whole units of time.
*/
export interface Work { name: string; arrival: number; need: number; priority?: number }

/** What the machine looks like at a tick, after the choice: `on` works from t to t + 1. */
export interface Tick { t: number; on: string | null; queues: string[][]; level: Record<string, number>; left: Record<string, number>; /** Units used of the allotment at this level. */ used: Record<string, number> }

/** `quanta`: the allotment of each queue, null for "until it is done". An arrival enters the top one and takes the processor from any lower one. */
export function feedback(jobs: Work[], quanta: (number | null)[], boost = 0): { ticks: Tick[]; ends: Record<string, number> } {
  const queues: string[][] = quanta.map(() => [])
  const level: Record<string, number> = Object.fromEntries(jobs.map((j) => [j.name, 0]))
  const used: Record<string, number> = { ...level }
  const left: Record<string, number> = Object.fromEntries(jobs.map((j) => [j.name, j.need]))
  const ends: Record<string, number> = {}
  const ticks: Tick[] = []
  let on: string | null = null
  let back: string | null = null
  for (let t = 0; Object.keys(ends).length < jobs.length; t++) {
    for (const j of jobs) if (j.arrival === t) queues[0].push(j.name)
    if (back) queues[level[back]].push(back)
    back = null
    if (boost && t && t % boost === 0) {
      const all = [...(on ? [on] : []), ...queues.flat()]
      on = null
      queues.forEach((q) => q.splice(0))
      for (const n of all) level[n] = used[n] = 0
      queues[0].push(...all)
    }
    const top = queues.findIndex((q) => q.length)
    if (on && top >= 0 && top < level[on]) {
      queues[level[on]].unshift(on)
      on = null
    }
    if (!on && top >= 0) on = queues[top].shift()!
    ticks.push({ t, on, queues: queues.map((q) => [...q]), level: { ...level }, left: { ...left }, used: { ...used } })
    if (!on) continue
    left[on]--
    used[on]++
    if (!left[on]) {
      ends[on] = t + 1
      on = null
    } else if (quanta[level[on]] !== null && used[on] >= quanta[level[on]]!) {
      level[on] = Math.min(level[on] + 1, quanta.length - 1)
      used[on] = 0
      back = on
      on = null
    }
  }
  return { ticks, ends }
}

export interface Aged { t: number; on: string | null; ready: string[]; now: Record<string, number>; left: Record<string, number> }
/** Preemptive priority; a waiting process's number falls by 1 (never below 0) after every `every` units in the queue. 0: never. Stops at `until`. */
export function aging(jobs: Work[], every: number, until: number): { ticks: Aged[]; ends: Record<string, number> } {
  const left: Record<string, number> = Object.fromEntries(jobs.map((j) => [j.name, j.need]))
  const waited: Record<string, number> = Object.fromEntries(jobs.map((j) => [j.name, 0]))
  const by = new Map(jobs.map((j, i) => [j.name, { ...j, i }]))
  const now = (n: string) => Math.max(0, by.get(n)!.priority! - (every ? Math.floor(waited[n] / every) : 0))
  const ready: string[] = []
  const ends: Record<string, number> = {}
  const ticks: Aged[] = []
  let on: string | null = null
  for (let t = 0; t < until && Object.keys(ends).length < jobs.length; t++) {
    for (const j of jobs) if (j.arrival === t) ready.push(j.name)
    const best = [...ready].sort((a, b) => now(a) - now(b) || by.get(a)!.arrival - by.get(b)!.arrival || by.get(a)!.i - by.get(b)!.i)[0]
    if (best && (!on || now(best) < now(on))) {
      ready.splice(ready.indexOf(best), 1)
      if (on) ready.push(on)
      on = best
    }
    ticks.push({ t, on, ready: [...ready], now: Object.fromEntries([...(on ? [on] : []), ...ready].map((n) => [n, now(n)])), left: { ...left } })
    if (!on) continue
    ready.forEach((n) => waited[n]++)
    if (!--left[on]) {
      ends[on] = t + 1
      on = null
    }
  }
  return { ticks, ends }
}
