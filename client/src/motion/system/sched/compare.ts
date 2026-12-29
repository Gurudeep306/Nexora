/* The same processes under several policies, one clock under the other; and round robin for every quantum. */
import { ratNum, ratText, schedule, type Algo } from '../../../gate/notes/labs/schedLogic.ts'
import type { Control, Input } from '../../compiler/view.ts'
import type { LanesPanel, PlotPanel, TablePanel } from '../../network/picture.ts'
import { system, type NetLesson } from '../picture.ts'
import { check, readJobs } from '../rules/jobs.ts'
import { cpuBars, moments, plural, u } from './chart.ts'
import { jobControl, NAMES, quantumControl, type Told } from './run.ts'

export type Compared = Pick<Told, 'programs' | 'policies' | 'quantum' | 'prio'>
export const compareControls = (d: Compared): Control[] => [jobControl(d), ...(d.quantum ? [quantumControl(d.quantum)] : [])]

const SHORT: Partial<Record<Algo, string>> = { rr: 'RR', prio: 'Prio, stays', 'prio-p': 'Prio' }
const label = (a: Algo) => SHORT[a] ?? NAMES[a]
const GOES: Record<Algo, string> = {
  fcfs: 'In the order they came. A long one at the front makes everybody behind it wait.',
  sjf: 'Whenever the processor is free, the shortest of those who are there. One that has started is never interrupted.',
  srtf: 'As SJF, but the choice is made again at every arrival. A newcomer who needs less than what is left takes over.',
  rr: 'Everybody in turn. More changes, and most finish later, but nobody waits long for the first turn.',
  prio: 'By importance, chosen when the processor is free.', 'prio-p': 'By importance, chosen again at every arrival.',
  ljf: 'The longest first: the opposite of what the mean wants.', lrtf: 'The one with the most left, always. Everybody finishes near the end.',
  hrrn: 'By (waited + needs) ÷ needs. Short ones go first, but waiting makes a long one rise.',
}

export function compare(d: Compared, input: Input): NetLesson {
  const jobs = readJobs(input.jobs, d.prio)
  const opt = { quantum: d.quantum ? Number(input.q) : null }
  const runs = d.policies.map((a) => { check(jobs, a, opt, 40); return { a, r: schedule(jobs, a, opt) } })
  const span = Math.max(...runs.map(({ r }) => u(r.makespan)))
  const c = system('The same processes under several policies')
  const panels = (n: number, last = false): [LanesPanel, TablePanel] => {
    const low = (k: 'avgTurnaround' | 'avgWaiting' | 'avgResponse', v: number) => last && Math.min(...runs.map(({ r }) => ratNum(r[k]))) === v
    return [
      { id: 'clocks', kind: 'lanes', span, rows: runs.map(({ a }, i) => ({ id: a, name: label(a), tone: !last && i === n ? 'now' : undefined })), bars: runs.slice(0, n + 1).flatMap(({ a, r }) => cpuBars(r, a)), ticks: last ? undefined : moments(runs[n].r) },
      { id: 'means', kind: 'table', cols: ['Mean of', 'Turnaround', 'Waiting', 'Response'], rows: runs.map(({ a, r }, i) => {
        const v = [r.avgTurnaround, r.avgWaiting, r.avgResponse]
        return { id: a, tone: !last && i === n ? 'now' : undefined, cells: [label(a), ...(i <= n ? v.map((x) => ratText(x)) : ['', '', ''])], tones: [undefined, ...(['avgTurnaround', 'avgWaiting', 'avgResponse'] as const).map((k) => (low(k, ratNum(r[k])) ? ('done' as const) : undefined))] }
      }) },
    ]
  }
  runs.forEach(({ a, r }, i) => c.step(a === 'rr' ? `Round robin, quantum ${opt.quantum}` : NAMES[a], GOES[a], panels(i), { result: `Mean waiting time ${ratText(r.avgWaiting)}` }))
  const best = (k: 'avgWaiting' | 'avgResponse') => { const m = Math.min(...runs.map(({ r }) => ratNum(r[k]))); return runs.filter(({ r }) => ratNum(r[k]) === m).map(({ a }) => label(a)).join(' and ') }
  c.step('No policy wins everywhere', `Least waiting: ${best('avgWaiting')}. Quickest first turn: ${best('avgResponse')}. The work is the same in every row; only the order differs. So a policy is chosen for what matters here: the mean, or an early answer.`, panels(runs.length - 1, true))
  return c.done()
}

export interface Swept { programs: Told['programs']; quantum: { min: number; max: number; value: number }; cost?: { max: number; value: number } }
export const sweepControls = (d: Swept): Control[] => [jobControl(d), quantumControl(d.quantum), ...(d.cost ? [{ kind: 'number', key: 'cs', label: 'A switch costs', min: 0, max: d.cost.max, value: d.cost.value } as Control] : [])]

/** Pull the point: one quantum, its schedule, and where it stands among all the others. */
export function sweep(d: Swept, input: Input): NetLesson {
  const jobs = readJobs(input.jobs)
  const q = Number(input.q)
  const cs = Number(input.cs ?? 0)
  const all = Array.from({ length: d.quantum.max - d.quantum.min + 1 }, (_, i) => d.quantum.min + i).map((k) => { check(jobs, 'rr', { quantum: k, cs }, 40); return { q: k, r: schedule(jobs, 'rr', { quantum: k, cs }) } })
  const mine = all.find((x) => x.q === q)!.r
  const v = all.map((x) => ratNum(x.r.avgTurnaround))
  const [lo, hi] = [Math.min(...v), Math.max(...v)]
  const turns = mine.gantt.filter((g) => g.label !== 'cs' && g.label !== 'idle').length
  const c = system('The mean turnaround for every quantum')
  const clock: LanesPanel = { id: 'clock', kind: 'lanes', span: Math.max(...all.map((x) => u(x.r.makespan))), rows: [{ id: 'cpu', name: 'CPU' }], bars: cpuBars(mine), ticks: moments(mine) }
  const plot: PlotPanel = {
    id: 'curve', kind: 'plot', x: { label: 'quantum', min: d.quantum.min, max: d.quantum.max, ticks: all.map((x) => x.q) }, y: { label: 'mean turnaround', min: Math.max(0, Math.floor(lo) - 1), max: Math.ceil(hi) + 1 },
    lines: [{ id: 'l', points: all.map((x, i): [number, number] => [x.q, v[i]]) }],
    points: [{ id: 'you', x: q, y: ratNum(mine.avgTurnaround), label: ratText(mine.avgTurnaround), tone: 'now', drag: 'q' }],
  }
  const best = all.filter((_, i) => v[i] === lo).map((x) => x.q)
  const up = all.slice(1).find((_, i) => v[i + 1] > v[i] + 1e-9)
  c.step(`Quantum ${q}: mean turnaround ${ratText(mine.avgTurnaround)}`, `The best here is ${best.join(', ')} with ${ratText(all[v.indexOf(lo)].r.avgTurnaround)}. ${up ? `Longer is not always better: from ${up.q - 1} to ${up.q} the mean gets worse. What counts is how many finish within one turn.` : 'Here a longer quantum never does harm.'}`, [clock, plot], { result: `${plural(turns, 'piece')} on the chart for ${plural(jobs.length, 'process')}` })
  return c.done()
}

export interface Guessing { tries: string[]; first: number; alpha: number }
export const guessControls = (d: Guessing): Control[] => [
  { kind: 'text', key: 'bursts', label: 'Bursts, like 4 6 10', tries: d.tries, max: 24 },
  { kind: 'number', key: 'alpha', label: 'Weight of the last burst, α', min: 0, max: 1, step: 0.1, value: d.alpha },
  { kind: 'number', key: 'first', label: 'First guess', min: 1, max: 20, value: d.first },
]
const r3 = (x: number) => Math.round(x * 1000) / 1000

export function guess(_: Guessing, input: Input): NetLesson {
  const bursts = input.bursts.split(/[\s,]+/).filter(Boolean).map(Number)
  if (bursts.length < 2 || bursts.length > 8 || bursts.some((b) => !Number.isInteger(b) || b < 1 || b > 20)) throw new Error('Write 2 to 8 bursts, whole numbers from 1 to 20.')
  const a = Number(input.alpha)
  const tau = [Number(input.first)]
  for (const t of bursts) tau.push(a * t + (1 - a) * tau.at(-1)!)
  const c = system('Guessing the next burst')
  const max = Math.max(...bursts, ...tau) + 1
  const plot = (n: number): PlotPanel => ({
    id: 'p', kind: 'plot', x: { label: 'burst number', min: 0, max: bursts.length, ticks: tau.map((_, i) => i) }, y: { label: 'length', min: 0, max: Math.ceil(max) },
    lines: [{ id: 'guess', name: 'guess', tone: 'now', points: tau.slice(0, n + 1).map((v, i): [number, number] => [i, r3(v)]) }],
    points: bursts.slice(0, n).map((b, i) => ({ id: `b${i}`, x: i, y: b, tone: i === n - 1 ? ('now' as const) : undefined, label: String(b) })),
  })
  const f = (n: number) => ({ id: 'f', kind: 'formula' as const, lines: [{ id: 'g', tex: n ? String.raw`\tau_{${n}} = ${a} \cdot \now{${bursts[n - 1]}} + ${r3(1 - a)} \cdot ${r3(tau[n - 1])} = ${r3(tau[n])}` : String.raw`\tau_{0} = ${tau[0]}` }] })
  c.step(`Before anything has run, the guess is ${tau[0]}`, 'Nobody knows how long a burst will be. The system starts with a number of its own and corrects it after every burst it has seen.', [plot(0), f(0)])
  bursts.forEach((b, i) => {
    const [was, is] = [r3(tau[i]), r3(tau[i + 1])]
    const why = a === 0 ? 'With α = 0 what really happened has no weight, so the guess never moves.' : a === 1 ? 'With α = 1 only the last burst counts: the next guess is a copy of it.' : b === was ? 'The guess was exactly right, so nothing changes.' : `The burst was ${b > was ? 'longer' : 'shorter'} than the guess of ${was}. The new guess goes ${Math.round(a * 100)}% of the way from the old one to what really happened.`
    c.step(`Burst ${i + 1} takes ${b}; the next guess is ${is}`, why, [plot(i + 1), f(i + 1)])
  })
  return c.done()
}
