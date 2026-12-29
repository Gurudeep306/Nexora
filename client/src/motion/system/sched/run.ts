/* Processes on one processor under any policy: the cards move, the clock runs, and every choice gives its reason. */
import { TICK, ratText, schedule, type Algo, type ProcIn, type SchedResult, type Step } from '../../../gate/notes/labs/schedLogic.ts'
import type { Control, Input } from '../../compiler/view.ts'
import type { LanesPanel } from '../../network/picture.ts'
import { system, type Job, type NetLesson, type PlacesPanel } from '../picture.ts'
import { check, readJobs } from '../rules/jobs.ts'
import { cpuBars, lifeBars, moments, plural, table, u } from './chart.ts'

export interface Told {
  programs: { name: string; lines: string[] }[]
  /** The first one is shown first. */
  policies: Algo[]
  quantum?: { min: number; max: number; value: number }
  /** The price of a switch; the reader may set it from 0 to `max`. */
  cost?: { max: number; value: number }
  /** Lines carry a priority: 1 before 2. */
  prio?: boolean
}
export const NAMES: Record<Algo, string> = { fcfs: 'FCFS', sjf: 'SJF', srtf: 'SRTF', rr: 'Round robin', prio: 'Keeps the CPU', 'prio-p': 'May be thrown out', ljf: 'LJF', lrtf: 'LRTF', hrrn: 'HRRN' }

export const jobControl = (d: Pick<Told, 'programs' | 'prio'>): Control => ({ kind: 'lines', key: 'jobs', label: d.prio ? 'Name, arrival, CPU time, priority' : 'Name, arrival, CPU time', max: 160, tries: d.programs.map(({ name, lines }) => ({ name, lines })) })
export const quantumControl = (q: { min: number; max: number; value: number }): Control => ({ kind: 'number', key: 'q', label: 'Quantum', ...q })

export const controls = (d: Told): Control[] => [
  jobControl(d),
  ...(d.policies.length > 1 ? [{ kind: 'choice', key: 'policy', label: 'Policy', options: d.policies.map((p): [string, string] => [p, NAMES[p]]) } as Control] : []),
  ...(d.quantum ? [quantumControl(d.quantum)] : []),
  ...(d.cost ? [{ kind: 'number', key: 'cs', label: 'A switch costs', min: 0, max: d.cost.max, value: d.cost.value } as Control] : []),
]

const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** Why this one, out of those who were ready. */
function because(algo: Algo, n: string, others: string[], s: Step, r: SchedResult): string {
  if (!others.length) return `Nobody else is ready, so there is nothing to choose.`
  const left = (x: string) => u(s.left[x])
  const p = (x: string) => r.procs.find((q) => q.name === x)!
  const all = [n, ...others]
  const list = (f: (x: string) => string | number) => all.map((x) => `${x} ${f(x)}`).join(', ')
  const tie = (f: (x: string) => number) => (others.some((x) => f(x) === f(n)) ? ' Equal ones go by who came first.' : '')
  if (algo === 'fcfs') return `${n} has stood in the line longest, and nothing else counts. How long it needs, nobody asks.`
  if (algo === 'rr') return `${n} stands at the front. Nobody asks how long it needs; the timer will see to it.`
  if (algo === 'sjf' || algo === 'srtf') return `Still needed: ${list(left)}. The smallest wins.${tie(left)}`
  if (algo === 'ljf' || algo === 'lrtf') return `Still needed: ${list(left)}. The largest wins.${tie(left)}`
  if (algo === 'prio' || algo === 'prio-p') return `Priorities: ${list((x) => p(x).priority)}. The smallest number is the most important.${tie((x) => p(x).priority)}`
  const ratio = (x: string) => { const w = s.t - ready(r, x, s.t); return (w + s.left[x]) / s.left[x] }
  return `(waited + needs) ÷ needs: ${list((x) => ratio(x).toFixed(2))}. The largest wins: short ones and patient ones rise.`
}
/** Since when has this one been in the ready queue? Only HRRN asks; it never takes the processor away. */
const ready = (r: SchedResult, x: string, t: number) => {
  const p = r.procs.find((q) => q.name === x)!
  const ran = r.gantt.filter((g) => g.label === x && g.end <= t).at(-1)
  return ran ? ran.end : p.arrival
}

export function tell(d: Told, input: Input): NetLesson {
  const algo = (input.policy ?? d.policies[0]) as Algo
  const opt = { quantum: d.quantum ? Number(input.q) : null, cs: d.cost ? Number(input.cs) : 0 }
  const jobs = readJobs(input.jobs, d.prio)
  check(jobs, algo, opt, 40)
  const r = schedule(jobs, algo, opt)
  if (r.steps.length > 40) throw new Error('That is more than 40 choices. Give the processes less to do, or a longer quantum.')
  return show(d, jobs, r, algo, opt)
}

function show(d: Told, jobs: ProcIn[], r: SchedResult, algo: Algo, opt: { quantum: number | null; cs: number }): NetLesson {
  const c = system('Processes on one processor')
  const n = jobs.length
  const io = jobs.some((j) => j.bursts.length > 1)
  const by = new Map(jobs.map((j) => [j.name, j]))
  const span = u(r.makespan)

  /** The picture at the end of what a step decided, just before the next choice. */
  const scene = (s: Step, end: number, on: string | null, done: string[], lit = true): [PlacesPanel, LanesPanel] => {
    const seg = s.running && r.segments[s.seg - 1]
    const ran = seg && seg.label === s.running ? seg.end - seg.start : 0
    // Those who came, or came back from a device, while it ran.
    const back = s.io.filter((x) => x.until < end)
    const came = jobs.filter((j) => j.arrival * TICK > s.t && j.arrival * TICK < end)
    const queue = [...s.ready, ...[...back.map((x) => ({ n: x.name, t: x.until })), ...came.map((j) => ({ n: j.name, t: j.arrival * TICK }))].sort((a, b) => a.t - b.t).map((x) => x.n)]
    const card = (name: string, at: string, slot: number, tone?: Job['tone']): Job => {
      const left = u(s.left[name] - (name === on ? ran : 0))
      return { id: name, name, at, slot, tone, ...(at === 'done' ? {} : { left, total: Math.max(...by.get(name)!.bursts.filter((_, i) => i % 2 === 0)) }), ...(d.prio && at !== 'done' ? { sub: `prio ${by.get(name)!.priority}` } : {}) }
    }
    const places: PlacesPanel = {
      id: 'os', kind: 'places',
      places: [{ id: 'ready', name: 'Ready queue', slots: n }, { id: 'cpu', name: 'Processor', slots: 1, look: 'cpu' }, { id: 'done', name: 'Finished', slots: n, look: 'pile' }, ...(io ? [{ id: 'io', name: 'Waiting for a device', slots: Math.min(n, 3 + Number(n > 3)) }] : [])],
      wide: [['ready', 'cpu', 'done'], ...(io ? [['io']] : [])],
      narrow: [['ready'], ['cpu', 'done'], ...(io ? [['io']] : [])],
      jobs: [
        ...queue.map((x, i) => card(x, 'ready', i)),
        ...(on ? [card(on, 'cpu', 0, seg && seg.label === 'cs' ? 'seen' : lit ? 'now' : undefined)] : []),
        ...s.io.filter((x) => x.until >= end).map((x, i) => card(x.name, 'io', i)),
        ...done.map((x, i) => card(x, 'done', i, 'done')),
      ],
    }
    const now = u(end)
    return [places, {
      id: 'clock', kind: 'lanes', span, now, ticks: moments(r),
      rows: [{ id: 'cpu', name: 'CPU' }, ...jobs.map((j) => ({ id: j.name, name: j.name, tone: j.name === on ? ('now' as const) : undefined }))],
      bars: [...cpuBars(r, 'cpu', on ? now : undefined), ...jobs.flatMap((j) => lifeBars(r, j.name, j.bursts, now, !!on))],
    }]
  }

  const steps = r.steps.filter((s) => s.kind !== 'start' && s.kind !== 'end')
  // In the order in which they finish.
  const order = [...r.procs].sort((a, b) => a.completion - b.completion).map((p) => p.name)
  const doneBy = (t: number) => order.filter((x) => r.procs.find((p) => p.name === x)!.completion <= t)
  steps.forEach((s, i) => {
    const seg = r.segments[s.seg - 1]
    const end = seg.end
    const who = s.running
    const prev = steps[i - 1]
    const out = prev?.running && prev.running !== who && s.ready.includes(prev.running) ? prev.running : null
    const full = u(s.t)
    let title: string
    let why: string
    if (s.kind === 'idle') {
      title = `From ${full} to ${u(end)} the processor has nothing to do`
      why = `Nobody is ready${s.io.length ? `; ${and(s.io.map((x) => x.name))} ${s.io.length > 1 ? 'wait' : 'waits'} for a device` : ''}. No policy can use this time, because there is no work to give.`
    } else if (s.kind === 'switch') {
      title = `${who} is chosen, and the switch costs ${u(end - s.t)}`
      why = `${because(algo, who!, s.ready, s, r)} First the old registers are saved and the new ones loaded: time in which nobody's work moves.`
    } else if (s.kind === 'continue') {
      const best = s.ready
      title = `${who} goes on at ${full}`
      why = best.length ? `Somebody came, so the choice is made again. ${because(algo, who!, best, s, r)} ${who} is already there, and only a strictly better one may take its place.` : `The choice is made again, and ${who} is still the only one.`
    } else {
      title = out && algo !== 'rr' ? `At ${full}, ${who} takes the processor from ${out}` : prev?.kind === 'switch' ? `${who} starts to work at ${full}` : `${who} gets the processor at ${full}`
      why = prev?.kind === 'switch' ? `The switch is over, and only now does its own time count.` : because(algo, who!, s.ready.filter((x) => x !== who), s, r)
      if (algo === 'rr' && out) why = `The quantum of ${out} is over with ${u(s.left[out])} still to do, so it goes to the back of the line. ${who} stands at the front.`
    }
    const over = who && seg.label === who ? u(s.left[who] - (end - s.t)) : null
    const fin = who && doneBy(end).includes(who)
    const tail = over === null ? '' : fin ? ` It finishes at ${u(end)}.` : over === 0 ? ` At ${u(end)} it needs a device.` : ''
    if ((why + tail).length <= 260) why += tail
    c.step(title, why, [...scene(s, end, who, doneBy(s.t)), table(r, doneBy(end), fin ? who! : undefined)], { result: fin ? `${who}: ends ${u(end)}, came ${by.get(who!)!.arrival}, so ${plural(u(r.procs.find((p) => p.name === who)!.turnaround), 'unit')} in the system` : undefined })
  })
  const last = r.steps.at(-1)!
  const w = r.procs.map((p) => u(p.waiting))
  const cost = r.switches ? ` ${plural(r.switches, 'switch')} took ${plural(r.switches * opt.cs, 'unit')} away.` : ''
  c.step(`Everybody has finished at ${span}`, `The dashed bars are the waiting. Added up, they give ${w.join(' + ')} = ${Math.round(w.reduce((a, b) => a + b, 0) * 10) / 10}, shared by ${n} processes.${cost}`, [...scene(last, r.makespan, null, order), table(r, order, undefined, true)], { result: `Mean waiting time ${ratText(r.avgWaiting)}` })
  return c.done()
}
