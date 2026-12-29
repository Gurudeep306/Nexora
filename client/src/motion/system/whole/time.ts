/* The same run on one clock: where the time of the app goes, and what one change to the computer is worth. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LaneBar, LanesPanel, Tone } from '../../network/picture.ts'
import { system, type NetLesson, type PicksPanel } from '../picture.ts'
import { parse, run, TAP, type At, type Result, type Setup } from '../rules/whole.ts'

export interface Told { app: string[]; music: string[]; frames: number; turn: number; disk: number; changes: { id: string; name: string; say: string; music?: string[]; frames?: number; turn?: number; disk?: number; why: string }[] }
export const controls = (d: Told): Control[] => [{ kind: 'tap', key: 'try', label: 'Change one thing', options: ['', ...d.changes.map((c) => c.id)], value: '' }]

const setup = (d: Told, id: string): Setup => {
  const c = d.changes.find((x) => x.id === id)
  return { app: parse(d.app.join('\n')), music: parse((c?.music ?? d.music).join('\n')), frames: c?.frames ?? d.frames, turn: c?.turn ?? d.turn, disk: c?.disk ?? d.disk }
}
const LOOK: Record<At | 'born', [name: string, tone: Tone, short?: string]> = { born: ['Home', 'done'], cpu: ['runs', 'now'], ready: ['in line', 'gone'], disk: ['disk', 'seen', 'D'], lock: ['lock', 'bad', 'L'], child: ['child', 'seen'], touch: ['', 'gone'], zombie: ['', 'gone'] }

/** What App does in every ms from the tap to its end, and the times the disk is busy. */
function lanes(r: Result, row: string, which: ('app' | 'cpu' | 'disk')[]): LaneBar[] {
  const parts: Record<'app' | 'cpu' | 'disk', { from: number; to: number; what: string }[]> = { app: [], cpu: [], disk: [] }
  const add = (key: 'app' | 'cpu' | 'disk', from: number, to: number, what: string) => {
    const last = parts[key].at(-1)
    if (last && last.what === what && last.to === from) last.to = to
    else parts[key].push({ from, to, what })
  }
  r.events.forEach((e, i) => {
    const to = Math.min(r.events[i + 1]?.t ?? e.t, r.ended ?? 1e9)
    if (e.t < TAP || to <= e.t || e.kind === 'start') return
    add('app', e.t, to, e.procs.find((p) => p.id === 'App')?.at ?? 'born')
    add('cpu', e.t, to, e.run === 'App' ? 'App' : (e.run ?? ''))
    // A folded step can hold the end of a trip and more: the disk is busy as long as somebody waits for it.
    add('disk', e.t, to, e.disk[0]?.page ?? '')
  })
  return which.flatMap((key) => parts[key].filter((p) => p.what).map((p): LaneBar => {
    const base = { id: `${row}.${key}.${p.from}`, row: which.length > 1 ? key : row, from: p.from - TAP, to: p.to - TAP, short: '' }
    if (key === 'app') { const [name, tone, short = ''] = LOOK[p.what as At]; return { ...base, name, short, tone } }
    if (key === 'cpu') return { ...base, name: p.what, tone: p.what === 'App' ? 'now' : 'done' }
    return { ...base, name: p.what, tone: 'seen' }
  }))
}

const KEY = 'App: gold runs, D disk, L lock, dashed in line'

export function tell(d: Told, input: Input): NetLesson {
  const c = system('Where the time of one app goes')
  const base = run(setup(d, ''))
  const chosen = d.changes.find((x) => x.id === input.try)
  const ms = (r: Result) => r.ended! - TAP
  const span = Math.ceil(Math.max(ms(base), ...d.changes.map((x) => ms(run(setup(d, x.id))))) / 5) * 5
  const picks = (on?: string): PicksPanel => ({
    id: 'try', kind: 'picks', title: 'Guess first: which change helps App most?',
    rows: d.changes.map((x) => ({ id: x.id, name: x.name, say: x.say, v: on === x.id ? `${ms(run(setup(d, x.id)))} ms` : '?', tone: on === x.id ? 'now' : undefined, set: { key: 'try', value: x.id } })),
  })
  const s = base.spent
  if (!chosen) {
    const rows = [['app', 'App'], ['cpu', 'Processor'], ['disk', 'Disk']] as const
    const all = lanes(base, 'x', ['app', 'cpu', 'disk'])
    const show = (n: number): LanesPanel => ({ id: 'clock', kind: 'lanes', title: KEY, span, unit: 'ms', rows: rows.map(([id, name], i) => ({ id, name, tone: i === n - 1 ? 'now' : undefined })), bars: all.filter((b) => rows.slice(0, n).some((r) => r[0] === b.row)) })
    c.step(`${ms(base)} ms for ${s.cpu} ms of work`, `App itself runs for ${s.cpu} ms. It waits ${s.disk} ms for the disk, ${s.lock} ms for a lock, and stands in the ready line for ${s.ready} ms. Before all that, Home needs ${s.born} ms to start it.`, [show(1), picks()])
    c.step('The processor is never idle', 'While App waits, Music works. That is the whole idea of many processes: the waiting of one is the time of another.', [show(2), picks()])
    c.step('The disk works at the same time', `Every trip takes ${d.disk} ms, and the processor does something else meanwhile. Only at the end of a trip does the disk interrupt it.`, [show(3), picks()])
    return c.done()
  }
  const r = run(setup(d, chosen.id))
  const show = (both: boolean): LanesPanel => ({ id: 'clock', kind: 'lanes', title: KEY, span, unit: 'ms', rows: [{ id: 'old', name: 'Before' }, { id: 'new', name: 'Now', tone: both ? 'now' : undefined }], bars: [...lanes(base, 'old', ['app']), ...(both ? lanes(r, 'new', ['app']) : [])] })
  c.step('The run as it was', `${ms(base)} ms from the tap to the end. Now one thing is different: ${chosen.say}.`, [show(false), picks(chosen.id)])
  const won = ms(base) - ms(r)
  c.step(won ? `${chosen.name}: ${ms(r)} ms, ${won > 0 ? `${won} ms less` : `${-won} ms more`}` : `${chosen.name}: still ${ms(r)} ms`, chosen.why, [show(true), picks(chosen.id)])
  const out = c.done()
  out.at = 0
  out.on = true
  return out
}
