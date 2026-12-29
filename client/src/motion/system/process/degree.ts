/* How many jobs in memory? The reader's own jobs, one after the other or several at a time, and how busy the processor is. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type Job, type NetLesson } from '../picture.ts'
import type { LaneBar, Panel } from '../../network/picture.ts'
import { during, readWork, run, type Kind } from '../rules/degree.ts'

export interface Told { programs: { name: string; lines: string[] }[]; most: number; value: number }
export const controls = (d: Told): Control[] => [
  { kind: 'lines', key: 'jobs', label: 'Name, then CPU, waiting, CPU …', max: 120, tries: d.programs },
  { kind: 'number', key: 'n', label: 'Jobs in memory', min: 1, max: d.most, value: d.value },
]
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const pct = (a: number, b: number) => `${Math.round((a / b) * 1000) / 10} %`

export function tell(d: Told, input: Input): NetLesson {
  const jobs = readWork(input.jobs, d.most, 640)
  const n = Math.min(Number(input.n), jobs.length)
  const plans = jobs.map((_, i) => run(jobs, i + 1))
  const p = plans[n - 1]
  if (p.cpu.length > 36) throw new Error('That is more than 36 changes. Give the jobs fewer times.')
  const span = plans[0].end
  const few = Math.max(1, jobs.length - 1)
  const TONE: Record<Kind, LaneBar['tone']> = { run: 'done', io: 'seen', ready: 'gone', out: 'gone' }
  const c = system('Jobs in memory')
  p.cpu.forEach((s, i) => {
    const at = (k: Kind | 'done') => jobs.filter((j) => during(p, j.name, s.to) === k).map((j) => j.name)
    const card = (where: string, tone?: Job['tone']) => (name: string, slot: number): Job => ({ id: name, name, at: where, slot, tone })
    const over = i === p.cpu.length - 1
    const [io, out, ready] = [at('io'), at('out'), at('ready')]
    const bars: LaneBar[] = [
      ...p.cpu.map((x): LaneBar => ({ id: `c${x.from}`, row: 'cpu', from: x.from, to: x.to, name: x.name ?? 'idle', short: '', tone: x === s ? (x.name ? 'now' : 'bad') : x.name ? 'done' : 'gone' })),
      ...jobs.flatMap((j) => p.lives[j.name].filter((x) => x.kind !== 'out').map((x): LaneBar => ({ id: `${j.name}${x.from}`, row: j.name, from: x.from, to: x.kind === 'ready' ? Math.max(x.from + 0.01, Math.min(x.to, s.to)) : x.to, name: x.kind === 'run' ? String(x.to - x.from) : x.kind === 'io' ? 'device' : '', short: '', tone: x.kind === 'run' && x.from === s.from ? 'now' : TONE[x.kind] }))),
    ]
    const panels: Panel[] = [
      {
        id: 'os', kind: 'places',
        places: [{ id: 'out', name: 'Not in memory', slots: few }, { id: 'ready', name: 'Ready', slots: few }, { id: 'cpu', name: 'Processor', slots: 1, look: 'cpu' }, { id: 'done', name: 'Finished', slots: few, look: 'pile' }, { id: 'io', name: 'Waiting for a device', slots: jobs.length }],
        wide: [['out', 'ready', 'cpu', 'done'], ['io']], narrow: [['out', 'ready'], ['cpu', 'done'], ['io']],
        jobs: [...[...out].map(card('out')), ...ready.map(card('ready')), ...(s.name ? [card('cpu', 'now')(s.name, 0)] : []), ...io.map(card('io', 'seen')), ...at('done').filter((x) => x !== s.name).map(card('done', 'done'))],
      },
      { id: 'clock', kind: 'lanes', span, now: s.to, ticks: [...new Set([0, ...p.cpu.map((x) => x.to)])], rows: [{ id: 'cpu', name: 'CPU' }, ...jobs.map((j) => ({ id: j.name, name: j.name, tone: j.name === s.name ? ('now' as const) : undefined }))], bars },
      {
        id: 'all', kind: 'table', cols: ['in memory', 'ends at', 'CPU works', 'busy'],
        rows: plans.map((q, k) => ({ id: `n${k}`, cells: [String(k + 1), String(q.end), String(q.busy), pct(q.busy, q.end)], tone: k + 1 === n ? ('now' as const) : undefined, tap: k + 1 === n ? undefined : { label: `${k + 1} jobs in memory`, set: { key: 'n', value: String(k + 1) } } })),
      },
    ]
    const len = s.to - s.from
    const [title, why] = s.name
      ? [`${s.name} works from ${s.from} to ${s.to}`, `${io.filter((x) => x !== s.name).length ? `${and(io.filter((x) => x !== s.name))} ${io.length > 1 ? 'wait' : 'waits'} for a device meanwhile, and the processor does not have to wait with ${io.length > 1 ? 'them' : 'it'}.` : ready.length ? `${and(ready)} ${ready.length > 1 ? 'are' : 'is'} ready, too, and ${ready.length > 1 ? 'have' : 'has'} to wait for the processor.` : 'Nobody else needs the processor now.'}${out.length ? ` ${and(out)} ${out.length > 1 ? 'are' : 'is'} not in memory yet.` : ''}`]
      : [`Idle for ${len}, from ${s.from} to ${s.to}`, `${and(io)} ${io.length > 1 ? 'wait' : 'waits'} for a device, and nobody in memory is ready.${out.length ? ` ${and(out)} could work now, but ${out.length > 1 ? 'they are' : 'it is'} not in memory.` : ' More jobs would be needed to fill this gap.'}`]
    c.step(title, why, panels, { result: over ? `Ends at ${p.end}, the processor was busy ${p.busy} of it: ${pct(p.busy, p.end)}` : undefined })
  })
  return c.done()
}
