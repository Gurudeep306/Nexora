/* Priorities that move: aging against a stream of important work, and three queues that find out who is long. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LaneBar, LanesPanel, PlotPanel } from '../../network/picture.ts'
import { system, type Job, type NetLesson, type PlacesPanel } from '../picture.ts'
import { aging, feedback, type Work } from '../rules/levels.ts'
import { check, readJobs } from '../rules/jobs.ts'
import { plural } from './chart.ts'

/** Ticks of the same kind, joined. */
function pieces<T extends { t: number; on: string | null }>(ticks: T[], same: (a: T, b: T) => boolean): { first: T; from: number; to: number }[] {
  const out: { first: T; from: number; to: number }[] = []
  for (const k of ticks) {
    const p = out.at(-1)
    if (p && k.on === p.first.on && same(p.first, k)) p.to = k.t + 1
    else out.push({ first: k, from: k.t, to: k.t + 1 })
  }
  return out
}

export interface Stream { /** The patient one's priority number. */ start: number; every: number; until: number }
export const ageControls = (d: Stream): Control[] => [
  { kind: 'number', key: 'every', label: 'Rises by 1 after waiting', min: 0, max: 5, value: d.every },
  { kind: 'number', key: 'start', label: 'Priority of L', min: 2, max: 9, value: d.start },
]
export function age(d: Stream, input: Input): NetLesson {
  const [every, start] = [Number(input.every), Number(input.start)]
  const jobs: Work[] = [{ name: 'L', arrival: 0, need: 2, priority: start }, ...Array.from({ length: d.until / 2 }, (_, i) => ({ name: `H${i}`, arrival: 2 * i, need: 2, priority: 1 }))]
  const { ticks, ends } = aging(jobs, every, d.until)
  const c = system('One patient process against a stream of important ones')
  const parts = pieces(ticks, () => true)
  const has = ends.L !== undefined
  const at = ticks.find((k) => k.on === 'L')?.t
  const line = (to: number): [number, number][] => ticks.filter((k) => k.t <= to && k.now.L !== undefined).flatMap((k): [number, number][] => [[k.t, k.now.L], [k.t + 1, k.now.L]])
  const show = (p: (typeof parts)[number]): [PlacesPanel, LanesPanel, PlotPanel] => {
    const k = ticks[p.to - 1]
    const card = (n: string, where: string, slot: number): Job => ({ id: n, name: n, at: where, slot, left: k.left[n] - (n === k.on ? 1 : 0), total: 2, sub: `prio ${k.now[n]}`, tone: n === k.on ? 'now' : n === 'L' ? 'seen' : undefined })
    const bars: LaneBar[] = parts.map((q) => ({ id: `c${q.from}`, row: 'cpu', from: q.from, to: q.to, name: q.first.on ?? '', tone: q === p ? 'now' : 'done' }))
    return [
      { id: 'os', kind: 'places', places: [{ id: 'ready', name: 'Ready queue', slots: 3 }, { id: 'cpu', name: 'Processor', slots: 1, look: 'cpu' }], wide: [['ready', 'cpu']], narrow: [['ready'], ['cpu']], jobs: [...[...k.ready].sort((a, b) => k.now[a] - k.now[b]).map((n, i) => card(n, 'ready', i)), ...(k.on ? [card(k.on, 'cpu', 0)] : [])] },
      { id: 'clock', kind: 'lanes', span: d.until, rows: [{ id: 'cpu', name: 'CPU' }], bars, now: p.to },
      { id: 'num', kind: 'plot', x: { label: 'time', min: 0, max: d.until }, y: { label: 'priority number of L', min: 0, max: start, ticks: Array.from({ length: start + 1 }, (_, i) => i) }, lines: [{ id: 'l', points: line(p.to - 1), tone: 'now' }], marks: [{ id: 'one', axis: 'y', at: 1, label: 'a new one: 1' }] },
    ]
  }
  parts.forEach((p) => {
    const n = p.first.on!
    const now = p.first.now.L
    if (n === 'L') c.step(`At ${p.from}, L runs at last`, `Its number has fallen to ${now}${now === 1 ? ', as good as that of the newcomer. L came first, so it wins the tie' : ', better than that of the newcomer'}. However long the stream is, it could not hold L back any longer.`, show(p), { result: `L waited ${plural(at!, 'unit')}` })
    else if (ends.L !== undefined && ends.L <= p.from) c.step(`${n} runs, and L is long gone`, 'The stream goes on. Being passed over for a while was the price of a low priority; being passed over for ever is not possible.', show(p))
    else c.step(`${n} runs; L waits with ${now}`, p.from === 0 ? `${n} has priority 1, L has ${start}. The smaller number goes first, and a new important one comes every 2 units.` : every ? `L has waited ${p.from} units, and every ${every === 1 ? 'unit' : `${every} units`} of waiting ${every === 1 ? 'takes' : 'take'} 1 off its number: ${start} − ${Math.min(start, Math.floor(p.from / every))} = ${now}.` : `L has waited ${p.from} units and its number is still ${start}. Before the stream ends, nothing will ever change that.`, show(p))
  })
  const end = parts.at(-1)!
  if (!has) c.step(at === undefined ? `After ${d.until} units L has not run once` : `L is still at work at ${d.until}`, every ? 'It rises, but not fast enough to be seen here. Make it rise sooner, or start nearer to 1.' : 'This is starvation: not a long wait, but one without a limit. Let L rise while it waits, and see what happens.', show(end))
  return c.done()
}

export interface Queued { programs: { name: string; lines: string[] }[]; quanta: [number, number]; boost?: number }
export const queueControls = (d: Queued): Control[] => [
  { kind: 'lines', key: 'jobs', label: 'Name, arrival, CPU time', max: 160, tries: d.programs },
  { kind: 'number', key: 'q0', label: 'Quantum of Q0', min: 1, max: 6, value: d.quanta[0] },
  { kind: 'number', key: 'q1', label: 'Quantum of Q1', min: 1, max: 8, value: d.quanta[1] },
  { kind: 'choice', key: 'boost', label: 'Back to the top', options: [['0', 'never back up'], ['10', 'all back up every 10']], value: String(d.boost ?? 0) },
]
export function sink(_: Queued, input: Input): NetLesson {
  const read = readJobs(input.jobs, false, 5)
  if (read.some((j) => j.bursts.length > 1)) throw new Error('Here every process has one CPU burst; leave out the I/O.')
  check(read, 'fcfs', {}, 40)
  const jobs = read.map((j) => ({ name: j.name, arrival: j.arrival, need: j.bursts[0] }))
  const quanta = [Number(input.q0), Number(input.q1), null]
  const boost = Number(input.boost)
  const { ticks, ends } = feedback(jobs, quanta, boost)
  const parts = pieces(ticks, (a, b) => a.on === null || (a.level[a.on] === b.level[a.on] && !(boost && b.t % boost === 0)))
  if (parts.length > 38) throw new Error('That is more than 40 steps. Use fewer processes, or longer quanta.')
  const span = ticks.length
  const need = new Map(jobs.map((j) => [j.name, j.need]))
  const c = system('Three queues with feedback')
  const n = jobs.length
  const order = Object.entries(ends).sort((a, b) => a[1] - b[1]).map(([x]) => x)
  const show = (p: (typeof parts)[number], over = false): [PlacesPanel, LanesPanel] => {
    const k = ticks[p.to - 1]
    const done = order.filter((x) => (over ? ends[x] <= p.to : ends[x] < p.to))
    const card = (x: string, where: string, slot: number): Job => ({ id: x, name: x, at: where, slot, left: k.left[x] - (x === k.on ? 1 : 0), total: need.get(x), tone: x === k.on ? 'now' : undefined })
    const live = !over && k.on
    return [
      {
        id: 'os', kind: 'places', wide: [['q0', 'cpu', 'done'], ['q1'], ['q2']], narrow: [['q0'], ['q1'], ['q2'], ['cpu', 'done']], left: true,
        places: [{ id: 'q0', name: 'Q0', slots: n, note: `up to ${quanta[0]}` }, { id: 'q1', name: 'Q1', slots: n, note: `up to ${quanta[1]}` }, { id: 'q2', name: 'Q2', slots: n, note: 'until it is done' }, { id: 'cpu', name: live ? `Processor, from Q${k.level[k.on!]}` : 'Processor', slots: 1, look: 'cpu' }, { id: 'done', name: 'Finished', slots: n, look: 'pile' }],
        jobs: [...k.queues.flatMap((q, i) => q.map((x, s) => card(x, `q${i}`, s))), ...(live ? [card(k.on!, 'cpu', 0)] : []), ...done.map((x, i): Job => ({ id: x, name: x, at: 'done', slot: i, tone: 'done' }))],
      },
      {
        id: 'clock', kind: 'lanes', span, now: p.to, ticks: [...new Set([0, ...parts.map((q) => q.to)])],
        rows: [0, 1, 2].map((i) => ({ id: `q${i}`, name: `Q${i}`, tone: live && k.level[k.on!] === i ? 'now' : undefined })),
        bars: parts.flatMap((q): LaneBar[] => (q.first.on ? [{ id: `b${q.from}`, row: `q${q.first.level[q.first.on]}`, from: q.from, to: q.to, name: q.first.on, tone: q === p && !over ? 'now' : 'done' }] : [])),
      },
    ]
  }
  parts.forEach((p, i) => {
    const x = p.first.on
    const prev = parts[i - 1]
    if (!x) return c.step(`Nothing to do from ${p.from} to ${p.to}`, 'All queues are empty.', show(p))
    const lv = p.first.level[x]
    const lifted = boost > 0 && p.from > 0 && p.from % boost === 0
    const fell = prev?.first.on && prev.first.on !== x && ends[prev.first.on] !== p.from ? prev.first.on : null
    const cut = fell && !lifted && p.first.level[fell] === prev.first.level[fell]
    let why = lifted ? `Time ${p.from}: everybody goes back to Q0 with a fresh allotment. Whoever had sunk is heard again.` : cut ? `${x} is new and enters at the top. Q0 goes before Q${p.first.level[fell!]}, so ${fell} must stop. It keeps its place at the front of its own queue.` : fell ? `${fell} has used up what Q${prev.first.level[fell]} gives, so it moves down to Q${p.first.level[fell]}. The highest queue that is not empty is Q${lv}.` : prev?.first.on === x ? `${x} has used up what Q${prev.first.level[x]} gives and moves down. Nobody stands above it, so it goes on at once.` : `Nobody has to say how long ${x} is. It starts at the top, as if it were short.`
    if (!fell && prev && prev.first.on !== x && !lifted) why = `${prev.first.on ?? 'The gap'} is over. The highest queue that is not empty is Q${lv}.`
    const end = ends[x] === p.to
    c.step(`${x} runs from Q${lv}, ${p.from} to ${p.to}`, `${why}${end ? ` ${x} finishes at ${p.to}.` : ''}`, show(p), { result: end ? `${x} needed ${need.get(x)} and finished in Q${lv}` : undefined })
  })
  const long = jobs.reduce((a, b) => (b.need > a.need ? b : a)).name
  const quick = jobs.filter((j) => j.need <= quanta[0]!).map((j) => j.name)
  c.step('The queues have found out who is long', `${quick.length ? `${quick.join(', ')} needed no more than ${quanta[0]} and never left Q0.` : 'Nobody was short enough to finish in Q0.'} ${long}, the longest, gave itself away by using up its turns. That is close to shortest first, and nobody had to know a burst in advance.`, show(parts.at(-1)!, true))
  return c.done()
}
