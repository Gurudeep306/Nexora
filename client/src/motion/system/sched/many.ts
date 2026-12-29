/* Several cores with one list, and periodic tasks with deadlines. */
import type { Control, Input } from '../../compiler/view.ts'
import type { FormulaPanel, LaneBar, LanesPanel } from '../../network/picture.ts'
import { system, type NetLesson, type PlacesPanel } from '../picture.ts'
import { assign, floor, type Order } from '../rules/cores.ts'
import { bound, hyper, load, run, type Task } from '../rules/realtime.ts'

export interface Shared { programs: { name: string; lines: string[] }[]; cores: number }
export const coreControls = (d: Shared): Control[] => [
  { kind: 'lines', key: 'jobs', label: 'Name, length', max: 120, tries: d.programs },
  { kind: 'number', key: 'cores', label: 'Cores', min: 1, max: 4, value: d.cores },
  { kind: 'choice', key: 'order', label: 'Order of the list', options: [['list', 'as given'], ['lpt', 'longest first'], ['spt', 'shortest first']] },
]
/** Lines of a name and `n` whole numbers from 1 to 40. */
function rows(text: string, n: number, most: number, like: string): [string, ...number[]][] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length || lines.length > most) throw new Error(`Write 1 to ${most} lines, like ${like}.`)
  const out = lines.map((l): [string, ...number[]] => {
    const [name, ...v] = l.split(/\s+/)
    if (name.length > 3 || v.length !== n || v.some((x) => !/^\d{1,2}$/.test(x) || Number(x) < 1 || Number(x) > 40)) throw new Error(`“${l}”: write it like ${like}, with whole numbers from 1 to 40.`)
    return [name, ...v.map(Number)]
  })
  if (new Set(out.map((r) => r[0])).size < out.length) throw new Error('Two lines have the same name.')
  return out
}

export function share(_: Shared, input: Input): NetLesson {
  const jobs = rows(input.jobs, 1, 8, 'A 7').map(([name, need]) => ({ name, need }))
  const cores = Number(input.cores)
  const got = assign(jobs, cores, input.order as Order)
  const least = floor(jobs, cores)
  const end = Math.max(...got.map((g) => g.to))
  const sum = jobs.reduce((a, j) => a + j.need, 0)
  if (sum > 80) throw new Error('All the lengths together may be at most 80.')
  const c = system('One list, several cores')
  const show = (n: number): [PlacesPanel, LanesPanel] => [
    { id: 'os', kind: 'places', places: [{ id: 'list', name: 'Still in the list', slots: jobs.length }], wide: [['list']], narrow: [['list']], jobs: got.slice(n + 1).map((g, i) => ({ id: g.name, name: g.name, at: 'list', slot: i, v: String(g.need), tone: i ? undefined : 'seen' })) },
    { id: 'clock', kind: 'lanes', span: end, rows: Array.from({ length: cores }, (_, i) => ({ id: `c${i}`, name: `Core ${i}`, tone: got[n]?.core === i ? 'now' : undefined })), bars: got.slice(0, n + 1).map((g, i): LaneBar => ({ id: g.name, row: `c${g.core}`, from: g.from, to: g.to, name: `${g.name} ${g.need}`, short: g.name, tone: i === n ? 'now' : 'done' })) },
  ]
  got.forEach((g, i) => c.step(`${g.name} goes to core ${g.core}`, g.from ? `Core ${g.core} is free first, at ${g.from}. ${g.name} runs there from ${g.from} to ${g.to}. The rule looks at who is free, never at what is still to come.` : `Core ${g.core} has nothing to do yet, so ${g.name} starts at once and runs until ${g.to}.`, show(i)))
  const big = Math.max(...jobs.map((j) => j.need))
  c.step(end === least ? `The last one ends at ${end}, and nothing can beat that` : `The last one ends at ${end}`, `All the work is ${sum}, shared by ${cores}: at least ${Math.ceil(sum / cores)}. The longest job alone needs ${big}. So no order at all can end before ${least}.${end > least ? ` This one is ${end - least} above that. Try another order.` : ''}`, show(got.length), { result: `Mean finish ${Math.round((got.reduce((a, g) => a + g.to, 0) / got.length) * 100) / 100}` })
  return c.done()
}

export interface Timed { programs: { name: string; lines: string[] }[]; policy: 'rm' | 'edf' }
export const timedControls = (d: Timed): Control[] => [
  { kind: 'lines', key: 'tasks', label: 'Name, period, time', max: 80, tries: d.programs },
  { kind: 'choice', key: 'policy', label: 'Policy', options: [['rm', 'Shortest period first (RM)'], ['edf', 'Nearest deadline first (EDF)']], value: d.policy },
]
export function timed(_: Timed, input: Input): NetLesson {
  const ts = rows(input.tasks, 2, 4, 'T1 5 2').map(([name, period, need]): Task => ({ name, period, need }))
  if (ts.some((t) => t.need > t.period)) throw new Error('A task cannot need more time than its period has.')
  const all = hyper(ts)
  if (all > 40) throw new Error(`These periods only repeat after ${all} units; the picture has room for 40. Choose periods that share factors, like 4, 6 and 12.`)
  const policy = input.policy as 'rm' | 'edf'
  const { parts, missed } = run(ts, policy, all)
  // One who goes on after a release that changes nothing is one step.
  const joined = parts.reduce<typeof parts>((o, p) => {
    const l = o.at(-1)
    if (l && l.task === p.task && l.job === p.job) o[o.length - 1] = { ...p, from: l.from }
    else o.push(p)
    return o
  }, [])
  const U = load(ts)
  const max = bound(ts.length)
  const c = system('Periodic tasks with deadlines')
  const r3 = (x: number) => Math.round(x * 1000) / 1000
  const sum: FormulaPanel = { id: 'u', kind: 'formula', lines: [{ id: 'u', tex: String.raw`U = ${ts.map((t) => String.raw`\tfrac{${t.need}}{${t.period}}`).join(' + ')} = ${r3(U)}` }, { id: 'b', tex: policy === 'rm' ? String.raw`${r3(U)} ${U <= max + 1e-9 ? String.raw`\le` : '>'} ${ts.length}(2^{1/${ts.length}} - 1) = ${r3(max)}` : String.raw`${r3(U)} ${U <= 1 + 1e-9 ? String.raw`\le` : '>'} 1` }] }
  // After a miss there is nothing more to see, so the clock ends there.
  const span = missed ? Math.min(all, missed.at + 1) : all
  const show = (now: number, live?: string | null): [LanesPanel, FormulaPanel] => [
    {
      id: 'clock', kind: 'lanes', span, now, rows: [{ id: 'cpu', name: 'CPU' }, ...ts.map((t) => ({ id: t.name, name: `${t.name} (${t.period}, ${t.need})`, tone: t.name === live ? ('now' as const) : undefined }))],
      bars: [
        ...ts.flatMap((t) => Array.from({ length: Math.ceil(span / t.period) }, (_, k): LaneBar => ({ id: `${t.name}.w${k}`, row: t.name, from: k * t.period, to: Math.min(span, (k + 1) * t.period), ...(missed && missed.task === t.name && missed.job === k + 1 && now >= missed.at ? { hatch: true, tone: 'bad' as const } : { tone: 'gone' as const }) }))),
        ...joined.filter((p) => p.task).flatMap((p): LaneBar[] => { const tone = p.to === now && live ? 'now' : 'done'; return [{ id: `cpu.${p.from}`, row: 'cpu', from: p.from, to: p.to, name: p.task!, tone }, { id: `${p.task}.r${p.from}`, row: p.task!, from: p.from, to: p.to, name: String(p.to - p.from), tone }] }),
      ],
    },
    sum,
  ]
  joined.forEach((p) => {
    if (!p.task) return c.step(`Idle from ${p.from} to ${p.to}`, 'Every job that has been released is done. The next one comes with the next period.', show(p.to))
    const t = ts.find((x) => x.name === p.task)!
    const per = (o: { task: string }) => ts.find((x) => x.name === o.task)!.period
    const why = !p.others.length ? `Nobody else is waiting. This job must be done by ${p.due}.` : policy === 'rm' ? `Its period is ${t.period}; ${p.others.map((o) => `${o.task} has ${per(o)}`).join(', ')}. The task that comes most often goes first, whatever is urgent now.` : `Its deadline is ${p.due}; ${p.others.map((o) => `that of ${o.task} is ${o.due}`).join(', ')}. The nearest one goes first.`
    c.step(`${p.task} runs from ${p.from} to ${p.to}`, `${why}${p.left ? ` It still needs ${p.left}.` : ' This job is done in time.'}`, show(p.to, p.task))
  })
  if (missed) c.step(`${missed.task} misses its deadline at ${missed.at}`, `Its job still needs ${missed.left}, and its time is over. ${U > 1 ? 'More than one processor’s worth of work is asked for, so no policy can manage this.' : policy === 'rm' ? 'The processor had enough time in all (U is not above 1), but it was given to the one that comes more often. Try the nearest deadline first.' : ''}`, show(missed.at), { result: `U = ${r3(U)}` })
  else c.step(`Every deadline is met up to ${all}`, `At ${all} all tasks start together again, so the picture repeats for ever. ${policy === 'rm' ? (U <= max + 1e-9 ? 'U is within the bound, so this was certain before drawing.' : 'U is above the bound, and it works all the same: the bound promises, it does not forbid.') : 'With the nearest deadline first, U up to 1 is always enough.'}`, show(all), { result: `U = ${r3(U)}` })
  return c.done()
}
