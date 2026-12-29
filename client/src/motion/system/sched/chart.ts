/* What every scheduling figure draws from a schedule: the bars of the clock, the lives of the processes, the table. */
import { TICK, ratText, type SchedResult } from '../../../gate/notes/labs/schedLogic.ts'
import type { LaneBar, TablePanel, Tone } from '../../network/picture.ts'

export const u = (ticks: number) => ticks / TICK
export const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : /(s|ch)$/.test(one) ? 'es' : 's'}`

/** Who has the processor, as an exam draws it. */
export function cpuBars(r: SchedResult, row = 'cpu', now?: number): LaneBar[] {
  return r.gantt.map((g) => {
    const live = now !== undefined && u(g.start) < now && now <= u(g.end)
    const base = { id: `${row}.${u(g.start)}`, row, from: u(g.start), to: u(g.end) }
    if (g.label === 'cs') return { ...base, hatch: true }
    if (g.label === 'idle') return { ...base, name: 'idle', short: '', tone: 'gone' }
    return { ...base, name: g.label, tone: live ? 'now' : 'done' }
  })
}

/** The moments an exam writes under the chart: where somebody else takes over. */
export const moments = (r: SchedResult): number[] => [0, ...r.gantt.map((g) => u(g.end))]

/** One process from its arrival to its end: running, waiting for the processor, waiting for a device. */
export function lifeBars(r: SchedResult, name: string, bursts: number[], now?: number, busy = true): LaneBar[] {
  const p = r.procs.find((q) => q.name === name)!
  const out: LaneBar[] = []
  const bar = (kind: 'run' | 'wait' | 'io', from: number, end: number) => {
    // How long somebody will have waited is not known before the wait is over.
    const to = kind === 'wait' && now !== undefined ? Math.min(end, Math.max(from, now)) : end
    if (to <= from) return
    const live = busy && now !== undefined && from < now && now <= to
    const tone: Tone | undefined = kind === 'run' ? (live ? 'now' : 'done') : kind === 'wait' ? 'gone' : 'seen'
    out.push({ id: `${name}.${from}`, row: name, from, to, tone, name: kind === 'io' ? 'I/O' : String(to - from), short: '' })
  }
  let t = u(p.arrival)
  let k = 0
  let left = bursts[0]
  for (const s of r.gantt.filter((g) => g.label === name)) {
    bar('wait', t, u(s.start))
    bar('run', u(s.start), u(s.end))
    t = u(s.end)
    left -= t - u(s.start)
    if (left <= 1e-9 && k + 1 < bursts.length) {
      bar('io', t, t + bursts[k + 1])
      t += bursts[k + 1]
      k += 2
      left = bursts[k]
    }
  }
  return out
}

/** The table of an exam answer; a row is filled in when its process has finished. */
export function table(r: SchedResult, done: string[], lit?: string, all = false): TablePanel {
  const io = r.procs.some((p) => p.io > 0)
  return {
    id: 'sums', kind: 'table', beside: true, cols: ['', 'AT', 'BT', 'CT', 'TAT', 'WT', 'RT'],
    rows: [
      ...r.procs.map((p) => {
        const know = done.includes(p.name)
        return { id: p.name, tone: p.name === lit ? ('now' as const) : undefined, cells: [p.name, String(u(p.arrival)), io && p.io ? `${u(p.cpu)}+${u(p.io)}` : String(u(p.cpu)), ...(know ? [p.completion, p.turnaround, p.waiting, p.response].map((v) => String(u(v))) : ['', '', '', ''])] }
      }),
      { id: 'mean', tone: all ? ('now' as const) : undefined, cells: ['Mean', '', '', '', ...(all ? [r.avgTurnaround, r.avgWaiting, r.avgResponse].map((v) => ratText(v)) : ['', '', ''])] },
    ],
  }
}
