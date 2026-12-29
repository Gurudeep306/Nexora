/* The same threads on one kernel thread, on several, on one core or four: who holds up whom when a call blocks. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LaneBar, Panel } from '../../network/picture.ts'
import { system, type Job, type NetLesson } from '../picture.ts'
import { readWork } from '../rules/degree.ts'
import { run, type Kind, type Plan } from '../rules/lwp.ts'

export interface Told { programs: { name: string; lines: string[] }[]; kernel: number; cores: number }
const MOST = 4
export const controls = (d: Told): Control[] => [
  { kind: 'lines', key: 'threads', label: 'Name, then CPU, a blocking call, CPU …', max: 100, tries: d.programs },
  { kind: 'number', key: 'k', label: 'Kernel threads', min: 1, max: MOST, value: d.kernel },
  { kind: 'number', key: 'c', label: 'Cores', min: 1, max: MOST, value: d.cores },
]
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const model = (k: number, n: number) => (k === 1 ? 'many-to-one' : k >= n ? 'one-to-one' : 'many-to-many')

export function tell(d: Told, input: Input): NetLesson {
  void d
  const all = readWork(input.threads, MOST, 90)
  const n = all.length
  const [k, cores] = [Math.min(Number(input.k), n), Number(input.c)]
  const plans: Plan[] = all.map((_, i) => run(all, i + 1, cores))
  const p = plans[k - 1]
  const cuts = [...new Set([0, ...Object.values(p.lives).flatMap((l) => l.map((s) => s.to))])].sort((a, b) => a - b)
  if (cuts.length > 34) throw new Error('That is more than 33 changes. Give the threads fewer times.')
  const c = system('User threads and kernel threads')
  cuts.slice(1).forEach((to, i) => {
    const from = cuts[i]
    const now = (x: string) => p.lives[x].find((s) => s.from <= from && to <= s.to)
    const at = (kind: Kind | undefined) => all.map((w) => w.name).filter((x) => now(x)?.kind === kind)
    const [on, io, core, lwp, done] = [at('run'), at('io'), at('core'), at('lwp'), at(undefined)]
    const idle = cores - on.length
    const card = (where: string, tone?: Job['tone']) => (name: string, slot: number): Job => ({ id: name, name, at: where, slot, tone })
    const TONE: Record<Kind, LaneBar['tone']> = { run: 'done', io: 'seen', core: 'gone', lwp: 'gone' }
    const panels: Panel[] = [
      {
        id: 'os', kind: 'places',
        places: [
          { id: 'lwp', name: 'No kernel thread', slots: Math.max(1, n - 1) }, { id: 'core', name: 'No core', slots: Math.max(1, n - 1) }, { id: 'cpu', name: cores > 1 ? `${cores} cores` : 'One core', slots: cores, look: 'cpu' }, { id: 'done', name: 'Ended', slots: n, look: 'pile' },
          { id: 'io', name: 'Asleep in a call', slots: n },
        ],
        wide: [['lwp', 'core', 'cpu', 'done'], ['io']], narrow: [['lwp', 'core'], ['cpu'], ['io'], ['done']],
        jobs: [...lwp.map(card('lwp', io.length && idle ? 'bad' : undefined)), ...core.map(card('core')), ...on.map((x): Job => ({ id: x, name: x, at: 'cpu', slot: now(x)!.core!, tone: 'now' })), ...io.map(card('io', 'seen')), ...done.map(card('done', 'done'))],
      },
      {
        id: 'clock', kind: 'lanes', span: Math.max(...plans.map((q) => q.end)), now: to,
        rows: all.map((w) => ({ id: w.name, name: w.name, tone: on.includes(w.name) ? ('now' as const) : undefined })),
        bars: all.flatMap((w) => p.lives[w.name].map((s): LaneBar => ({ id: `${w.name}${s.from}`, row: w.name, from: s.from, to: s.kind === 'run' || s.kind === 'io' ? s.to : Math.max(s.from + 0.01, Math.min(s.to, to)), name: s.kind === 'run' ? (cores > 1 ? `core ${s.core! + 1}` : String(s.to - s.from)) : s.kind === 'io' ? 'call' : '', short: s.kind === 'run' ? String(cores > 1 ? s.core! + 1 : s.to - s.from) : '', tone: s.kind === 'run' && s.from <= from && to <= s.to ? 'now' : TONE[s.kind] }))),
      },
      {
        id: 'all', kind: 'table', cols: ['kernel threads', 'model', 'ends at'],
        rows: plans.map((q, x) => ({ id: `k${x}`, cells: [String(x + 1), model(x + 1, n), String(q.end)], tone: x + 1 === k ? ('now' as const) : undefined, tap: x + 1 === k ? undefined : { label: `${x + 1} kernel threads`, set: { key: 'k', value: String(x + 1) } } })),
      },
    ]
    const many = (xs: string[], one: string, more: string) => `${and(xs)} ${xs.length > 1 ? more : one}`
    const span = `from ${from} to ${to}`
    let title: string
    let why: string
    if (!on.length) {
      title = `Nobody runs ${span}`
      why = lwp.length ? `${many(io, 'sleeps', 'sleep')} in a blocking call and ${io.length > 1 ? 'keep their kernel threads' : 'keeps the kernel thread'}. ${many(lwp, 'has', 'have')} work to do and no kernel thread. The kernel does not even know ${lwp.length > 1 ? 'them' : 'it'}.` : `${many(io, 'waits', 'wait')} for a device, and nobody else is left.`
    } else {
      title = `${many(on, 'runs', 'run')}${on.length > 1 ? ' at the same time' : ''} ${span}`
      why = [
        io.length ? `${many(io, 'sleeps', 'sleep')} in a call; the kernel puts only ${io.length > 1 ? 'these threads' : 'this thread'} to sleep.` : '',
        lwp.length ? (idle ? `${idle === 1 ? 'A core is' : `${idle} cores are`} idle, but ${and(lwp)} cannot use ${idle === 1 ? 'it' : 'them'}: no kernel thread is free.` : `${many(lwp, 'waits', 'wait')} for a kernel thread.`) : '',
        core.length ? `${many(core, 'has', 'have')} a kernel thread, but no core is free.` : '',
        !io.length && !lwp.length && !core.length ? (on.length > 1 ? 'Each has its own kernel thread and its own core: true parallel work.' : 'Nobody else needs a core.') : '',
      ].filter(Boolean).join(' ')
    }
    c.step(title, why, panels, { result: to === p.end ? `${k} kernel ${k > 1 ? 'threads' : 'thread'}, ${cores} ${cores > 1 ? 'cores' : 'core'}: all ended at ${p.end}` : undefined })
  })
  return c.done()
}
