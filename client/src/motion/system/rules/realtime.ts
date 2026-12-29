/*
  Periodic tasks on one processor, with fixed priorities by period (RM) or by the nearest deadline (EDF). The same rules as
  content/gate-notes/_checks/os/rtlib.py, compared with it by tests/system-rules.test.js. Whole numbers; the run stops at the first deadline missed.
*/
export interface Task { name: string; period: number; need: number }
export interface Part { from: number; to: number; task: string | null; /** Which of its jobs, from 1. */ job: number; left: number; /** Who else was ready. */ others: { task: string; job: number; due: number }[]; due: number }
export interface Missed { at: number; task: string; job: number; left: number }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const hyper = (ts: Task[]) => ts.reduce((l, t) => (l * t.period) / gcd(l, t.period), 1)
export const load = (ts: Task[]) => ts.reduce((u, t) => u + t.need / t.period, 0)
/** Liu and Layland: up to here RM never fails. */
export const bound = (n: number) => n * (2 ** (1 / n) - 1)

export function run(ts: Task[], policy: 'rm' | 'edf', until = hyper(ts)): { parts: Part[]; missed: Missed | null } {
  interface Job { task: Task; i: number; job: number; due: number; left: number }
  const parts: Part[] = []
  let ready: Job[] = []
  let on: Job | null = null
  let now = 0
  while (now < until) {
    ts.forEach((task, i) => { if (now % task.period === 0) ready.push({ task, i, job: now / task.period + 1, due: now + task.period, left: task.need }) })
    const late = ready.find((j) => j.due <= now)
    if (late) return { parts, missed: { at: now, task: late.task.name, job: late.job, left: late.left } }
    const next = Math.min(until, ...ts.map((t) => (Math.floor(now / t.period) + 1) * t.period))
    const key = (j: Job) => (policy === 'rm' ? [j.task.period, 0, j.i] : [j.due, j === on ? 0 : 1, j.i])
    const best: Job | undefined = [...ready].sort((a, b) => { const [x, y] = [key(a), key(b)]; return x[0] - y[0] || x[1] - y[1] || x[2] - y[2] })[0]
    if (!best) {
      parts.push({ from: now, to: next, task: null, job: 0, left: 0, others: [], due: 0 })
      now = next
      on = null
      continue
    }
    const to = Math.min(next, now + best.left)
    best.left -= to - now
    parts.push({ from: now, to, task: best.task.name, job: best.job, left: best.left, due: best.due, others: ready.filter((j) => j !== best).map((j) => ({ task: j.task.name, job: j.job, due: j.due })) })
    ready = ready.filter((j) => j.left)
    on = best.left ? best : null
    now = to
  }
  const late = ready.find((j) => j.due <= now)
  return { parts, missed: late ? { at: now, task: late.task.name, job: late.job, left: late.left } : null }
}
