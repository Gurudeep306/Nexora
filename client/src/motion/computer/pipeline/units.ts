/* Parts that several want at once: units that share out jobs, and reservation tables. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LanesPanel, TablePanel } from '../../network/picture.ts'
import { computer, type NetLesson, type PipePanel, type Tone } from '../picture.ts'
import { assign, forbidden, states } from '../rules/pipeline.ts'
import { plural, say } from './draw.ts'

export interface Work { jobs: number; steps: { kind: string; time: number; units: number }[]; unit?: string }

export const workControls = (d: Work): Control[] => [
  { kind: 'number', key: 'jobs', label: 'Jobs', min: 1, max: 10, value: d.jobs },
  ...d.steps.map((s): Control => ({ kind: 'number', key: `u${s.kind}`, label: `Units for ${s.kind}`, min: 1, max: 3, value: s.units })),
]

export function schedule(d: Work, input: Input): NetLesson {
  const n = Number(input.jobs)
  const steps = d.steps.map((s) => ({ ...s, units: Number(input[`u${s.kind}`]) }))
  const jobs = assign(n, steps)
  const u = d.unit ?? 'ns'
  const end = Math.max(...jobs.map((j) => j.to))
  const [a, b] = steps
  const c = computer('Share out the work')
  const rows = steps.flatMap((s) => Array.from({ length: s.units }, (_, i) => ({ id: `${s.kind}${s.units > 1 ? i + 1 : ''}`, name: `${s.kind}${s.units > 1 ? i + 1 : ''}` })))
  const show = (now: number, lit?: string): LanesPanel => ({
    id: 'l', kind: 'lanes', span: end, unit: u, now: Math.max(now, end / 200), rows: rows.map((r) => ({ ...r, tone: r.id.startsWith(lit ?? '?') ? 'now' : undefined })),
    bars: jobs.map((j, i) => ({ id: `j${i}`, row: j.unit, from: j.from, to: j.to, name: `X${j.id}`, short: j.id, tone: j.to <= now ? 'seen' : undefined })),
  })
  const of = (k: string) => jobs.filter((j) => j.unit.startsWith(k))
  c.step(`${plural(n, 'job')}, two steps each`, `Each job needs ${a.kind} for ${a.time} ${u}, and then ${b.kind} for ${b.time} ${u}. A unit does one job at a time, and ${b.kind} cannot begin before ${a.kind} has finished for the same job.`, [show(0)], { result: `${a.units} × ${a.kind}, ${b.units} × ${b.kind}` })
  c.step(`${a.kind} starts at once`, `At the beginning only ${a.kind} has work. Every unit of ${b.kind} stands idle until the first result arrives after ${a.time} ${u}. That idle time cannot be avoided.`, [show(a.time, a.kind)], { result: `${a.time} ${u} before ${b.kind} can begin` })
  c.step('A free unit takes the next job', `${a.time / a.units < b.time / b.units ? `${a.kind} is quicker, so results pile up in front of ${b.kind}.` : `${b.kind} is quicker, so it often waits for ${a.kind}.`} No unit stands idle while a job waits for it.`, [show(a.time + b.time, b.kind)], { result: `First job ready at ${a.time + b.time} ${u}` })
  const lastA = Math.max(...of(a.kind).map((j) => j.to))
  if (lastA > a.time + b.time && lastA < end) c.step(`${a.kind} has finished everything`, `All ${n} jobs have passed ${a.kind} after ${lastA} ${u}. From here on only ${b.kind} decides when the end comes.`, [show(lastA, a.kind)], { result: `${lastA} ${u}` })
  // The end is held up by one job: when it comes out of the first unit, it and all behind it still need the second.
  const out = of(a.kind).map((j) => j.to).sort((x, y) => x - y)
  const ways = out.map((r, i) => ({ r, left: n - i, rounds: Math.ceil((n - i) / b.units), end: r + Math.ceil((n - i) / b.units) * b.time }))
  const why = ways.find((w) => w.end === end) ?? ways[n - 1]
  c.step(`The end: ${end} ${u}`, why.left === 1 ? `${a.kind} is the narrow place. Its last job is ready at ${why.r} ${u}, and then ${b.kind} follows once more, for ${b.time} ${u}. No order of the jobs can do better.` : `${b.kind} is the narrow place. Look at job ${n - why.left + 1}: it comes out of ${a.kind} at ${why.r} ${u}. From then on ${why.left} jobs need ${b.kind}, ${b.units > 1 ? `${b.units} at a time` : 'one at a time'}: ${plural(why.rounds, 'round')} of ${b.time} ${u}. No order of the jobs can do better.`, [show(end)], { result: `${why.r} + ${why.rounds} × ${b.time} = ${end} ${u}` })
  return c.done()
}

/* ------------------------------------------------------ reservation table */

export interface Reserved { tables: { name: string; lines: string[] }[]; gap: number }
export const tableControls = (d: Reserved): Control[] => [
  { kind: 'lines', key: 'table', label: 'When each stage is used', max: 90, tries: d.tables },
  { kind: 'number', key: 'gap', label: 'Second start after', min: 1, max: 7, value: d.gap },
]
function read(text: string): { name: string; at: number[] }[] {
  const rows = text.split('\n').filter((l) => l.trim()).map((l, i) => {
    const [, name, rest] = /^\s*(?:(\w{1,3})\s*:)?\s*([\d\s,]+)$/.exec(l) ?? []
    const at = [...new Set((rest ?? '').split(/[\s,]+/).filter(Boolean).map(Number))].sort((a, b) => a - b)
    if (!at.length || at.some((t) => t < 1 || t > 7)) throw new Error('Write for each stage the times at which it is used, from 1 to 7, such as: S1: 1 5')
    return { name: name ?? `S${i + 1}`, at }
  })
  if (!rows.length || rows.length > 4) throw new Error('Write 1 to 4 stages, one in each line.')
  return rows
}

export function table(_: Reserved, input: Input): NetLesson {
  const rows = read(input.table)
  const g = Number(input.gap)
  const long = Math.max(...rows.flatMap((r) => r.at))
  const cycles = Math.max(long + g, 8)
  const { forbidden: bad, all, best } = states(rows.map((r) => r.at))
  const c = computer('When may the next one start?')
  const panel = (second: number): PipePanel => ({
    id: 'p', kind: 'pipe', cycles, now: second ? g + 1 : 1,
    rows: rows.map((r, i) => {
      const two = i < second ? r.at.map((t) => t + g) : []
      const both = r.at.filter((t) => two.includes(t))
      return { id: `r${i}`, name: r.name, tone: i === second - 1 ? 'now' : undefined, cells: [...r.at.filter((t) => !both.includes(t)).map((at) => ({ at, v: '1', hue: 'register' as const })), ...two.filter((t) => !both.includes(t)).map((at) => ({ at, v: '2', hue: 'control' as const })), ...both.map((at) => ({ at, v: '✕', tone: 'bad' as Tone }))] }
    }),
  })
  const crash = rows.filter((r) => r.at.some((t) => r.at.includes(t + g)))
  c.step('One job marks its stages', `A 1 stands where the first job uses a stage. ${rows.filter((r) => r.at.length > 1).map((r) => `${r.name} is used ${r.at.length} times`).join(', ') || 'No stage is used twice'}, so the next job cannot simply start one cycle later.`, [panel(0)], { result: `One job takes ${plural(long, 'cycle')}` })
  c.step(`The same table, ${plural(g, 'cycle')} later`, crash.length ? `The second job is the same picture, pushed to the right by ${g}. In ${crash.map((r) => r.name).join(' and ')} two marks fall on one place: both want the stage in the same cycle.` : `The second job is the same picture, pushed to the right by ${g}. No mark falls on another one, so this start is allowed.`, [panel(rows.length)], { result: `A gap of ${g} is ${crash.length ? 'forbidden' : 'allowed'}` })
  const list: TablePanel = { id: 't', kind: 'table', cols: ['Stage', 'Used at', 'Distances'], rows: rows.map((r, i) => ({ id: `d${i}`, cells: [r.name, r.at.join(', '), r.at.flatMap((x, k) => r.at.slice(k + 1).map((y) => y - x)).join(', ') || 'none'] })) }
  c.step('Distances in a row are forbidden', `Two marks in one row clash exactly when the table is pushed by their distance. So nobody has to try: subtract the times in every row. ${bad.length ? `Forbidden: ${bad.join(', ')}.` : 'Here nothing is forbidden.'}`, [panel(rows.length), list], { result: bad.length ? `Forbidden gaps: ${bad.join(', ')}` : 'Every gap is allowed' })
  const many = all.length <= 6
  if (bad.length && many) {
    const st = (n: number): TablePanel => ({ id: 't', kind: 'table', cols: ['State', 'Gap', 'Next state'], rows: all.flatMap((s, i) => s.to.map((e) => ({ id: `${s.name}.${e.gap}`, cells: [s.name, e.gap > Math.max(...bad) ? `${e.gap} or more` : String(e.gap), e.name], tone: (n === 2 && best.path.includes(`${s.name}.${e.gap}`) ? 'now' : i ? undefined : 'seen') as Tone | undefined }))) })
    c.step('Write it as bits, and look ahead', `Bit 1 is at the right end; a 1 means “forbidden”. After a start of gap g the bits move g places to the right, and the table’s own ones are added again. That gives the next state.`, [panel(rows.length), st(1)], { result: `Collision vector ${all[0].name}` })
    c.step(`The best rhythm: ${best.gaps.join(', ')}`, `Every closed way through the states is a rhythm that can go on for ever. ${best.gaps.length > 1 ? `The gaps ${best.gaps.join(' and ')} take turns; their average is ${say(best.mean)}.` : `Here a constant gap of ${best.gaps[0]} is the best.`} This smallest average is the MAL.`, [panel(rows.length), st(2)], { result: `MAL = ${say(best.mean)}` })
  } else c.step(`The best rhythm: ${best.gaps.join(', ')}`, `No way through the allowed gaps has a smaller average. No rhythm can beat the busiest stage either: it is used ${plural(Math.max(...rows.map((r) => r.at.length)), 'time')} by every job.`, [panel(rows.length), list], { result: `MAL = ${say(best.mean)}` })
  return c.done()
}
export { forbidden }
