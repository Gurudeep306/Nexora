/* A program on a pipeline, one instruction a step: the space-time diagram grows, and every wait is explained. */
import { firstInput, type Control, type Input } from '../../compiler/view.ts'
import { computer, type NetLesson, type PipePanel } from '../picture.ts'
import { FIVE, parse, plain, schedule, total, type Instr, type Machine } from '../rules/pipeline.ts'
import { cells, handed, ideal, plural, reason, rowName } from './draw.ts'

export type Toggle = 'forward' | 'split' | 'oneMemory' | 'decide' | 'buffers'
export interface Told {
  programs: { name: string; lines: string[]; /** This program is shown on a machine of its own. */ set?: Partial<Machine> }[]
  /** Cycles in the stage `work` for an operation. */
  cycles?: Record<string, number>
  machine?: Partial<Machine>
  /** What the reader can switch. */
  toggles?: Toggle[]
  /** The rows give the cycles of each stage ("I1: 1 2 1 1") instead of instructions. */
  table?: boolean
  most?: number
}
export const MOST_CYCLES = 24

const ON = { forward: ['Forwarding', 'with forwarding', 'without'], split: ['Write, then read in one cycle', 'write, then read in one cycle', 'read one cycle later'], oneMemory: ['Memories', 'one memory', 'two memories'], buffers: ['A finished instruction', 'waits beside the stage', 'blocks its stage'] } as const
export const machineOf = (d: Pick<Told, 'machine'>): Machine => ({ ...FIVE, ...d.machine })

export function controls(d: Told): Control[] {
  const m = machineOf(d)
  return [
    { kind: 'lines', key: 'program', label: d.table ? 'Cycles in each stage' : 'Your program', max: 300, tries: d.programs.map(({ name, lines }) => ({ name, lines })) },
    ...(d.toggles ?? []).map((t): Control => (t === 'decide'
      ? { kind: 'choice', key: t, label: 'The branch is decided in', options: m.stages.slice(1, 4).map((s): [string, string] => [s, `decided in ${s}`]), value: m.decide ?? m.work }
      : { kind: 'choice', key: t, label: ON[t][0], options: [['1', ON[t][1]], ['0', ON[t][2]]], value: m[t] ? '1' : '0' })),
  ]
}

function read(d: Told, input: Input): { code: Instr[]; m: Machine } {
  const m = machineOf(d)
  Object.assign(m, d.programs.find((p) => p.lines.join('\n') === input.program)?.set)
  const first = firstInput(controls(d))
  for (const t of d.toggles ?? []) if (input[t] !== undefined && (input[t] !== first[t] || !(t in (d.programs.find((p) => p.lines.join('\n') === input.program)?.set ?? {})))) {
    if (t === 'decide') m.decide = input[t]
    else m[t] = input[t] === '1'
  }
  if (!d.table) return { code: parse(input.program, d.cycles, m.work), m }
  const rows = input.program.split('\n').filter((l) => l.trim()).map((l, i) => {
    const [, name, rest] = /^\s*(?:(\w+)\s*:)?\s*([\d\s]+)$/.exec(l) ?? []
    const cycles = rest?.trim().split(/\s+/).map(Number) ?? []
    if (cycles.length !== m.stages.length || cycles.some((c) => c < 1 || c > 9)) throw new Error(`Write ${m.stages.length} numbers from 1 to 9 in every line, one for each stage: ${m.stages.join(', ')}.`)
    return { name: name ?? `I${i + 1}`, cycles }
  })
  if (!rows.length) throw new Error('Write one line for each instruction.')
  return { code: plain(rows, m.stages), m }
}

export function tell(d: Told, input: Input): NetLesson {
  const { code, m } = read(d, input)
  const rows = schedule(code, m)
  const cycles = total(rows)
  if (code.length > (d.most ?? 8)) throw new Error(`This picture has room for ${d.most ?? 8} instructions.`)
  if (cycles > MOST_CYCLES) throw new Error(`This run takes ${cycles} cycles; the picture has room for ${MOST_CYCLES}.`)
  const c = computer('A program on the pipeline')
  const arrows: NonNullable<PipePanel['arrows']> = []
  const panel = (n: number, now?: number, lit?: string): PipePanel => ({
    id: 'p', kind: 'pipe', cycles, now,
    rows: code.map((x, i) => ({ id: `i${i}`, name: d.table ? x.text : rowName(x, i), tone: i === n - 1 ? 'now' : undefined, cells: i < n ? cells(rows[i], m, { cycles }) : [] })),
    arrows: arrows.map((a) => ({ ...a, tone: a.id === lit || a.id.startsWith(`${lit}.`) ? 'now' : 'seen' })),
  })
  const once = m.stages.every((s) => code.every((x) => (x.cycles[s] ?? 1) === 1))
  code.forEach((x, i) => {
    const r = reason(code, rows, m, i)
    const given = handed(code, rows, m, i)
    for (const g of given) arrows.push({ id: `${i}.${g.reg}`, from: g.from, to: g.to })
    if (r.arrow && !given.length) arrows.push({ id: `${i}.v`, ...r.arrow })
    let { title, why } = r
    if (!r.lost && given.length) {
      const g = given[0]
      title = `I${i + 1} gets ${given.map((v) => v.reg).join(' and ')} handed over`
      why = `${given.map((v) => `${v.reg} is ready in I${v.by + 1} at the end of cycle ${v.from[1]}`).join(', and ')}. It goes straight to ${m.work}, without waiting for ${m.write}. I${i + 1} ${once && g.to[1] === rows[i].end[m.read] + 1 ? 'loses nothing' : `works from cycle ${g.to[1]}`}.`
    }
    if (!i) {
      title = `${d.table ? x.text : 'I1'} meets nobody`
      why = `The pipe is empty, so it goes from stage to stage without waiting. It needs ${plural(rows[0].end[m.stages.at(-1)!], 'cycle')} in all, as it would without a pipeline.`
    }
    c.step(title, why, [panel(i + 1, undefined, String(i))], { result: `The last one leaves in cycle ${Math.max(...rows.slice(0, i + 1).map((q) => q.end[m.stages.at(-1)!]))}` })
  })
  const lost = cycles - ideal(code, m)
  if (once) c.step(`${cycles} cycles in all`, lost ? `${m.stages.length} for the first instruction and 1 for each of the other ${code.length - 1}: ${ideal(code, m)}. The waiting adds ${lost}. A wait of one instruction moves everything behind it too, so it is counted once.` : `${m.stages.length} for the first instruction, then 1 for each of the other ${code.length - 1}. Nobody waited, so no cycle is lost.`, [panel(code.length)], { result: `${m.stages.length} + ${code.length - 1}${lost ? ` + ${lost}` : ''} = ${cycles} cycles` })
  else {
    const busy = m.stages.map((s) => ({ s, n: code.reduce((a, x) => a + (x.cycles[s] ?? 1), 0) })).sort((a, b) => b.n - a.n)[0]
    c.step(`${cycles} cycles in all`, `${busy.s} works longest: ${busy.n} cycles for all of them. No order of work can beat that. What stands before and after it, and every moment when it is empty, comes on top: ${cycles - busy.n}.`, [panel(code.length)], { result: `${busy.n} + ${cycles - busy.n} = ${cycles} cycles` })
  }
  return c.done()
}
