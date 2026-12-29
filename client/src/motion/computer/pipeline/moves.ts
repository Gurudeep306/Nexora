/* Moves between registers and one place of memory, and what forwarding can save; and gaps between instructions given as a table. */
import type { Control, Input } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type NetLesson, type PipePanel, type Tone } from '../picture.ts'
import { latencies, parse, type Kind } from '../rules/pipeline.ts'
import { plural } from './draw.ts'

/** "R1 > M" copies R1 into the place M. */
export interface Swapped { tries: { name: string; before: string[]; after: string[] }[] }
const NAMES = ['R1', 'R2', 'R3', 'M']
export const START: Record<string, string> = { R1: 'a', R2: 'b', R3: 'c', M: 'm' }
export const perform = (moves: string[], s: Record<string, string>) => moves.reduce((v, m) => { const [a, b] = m.split(' > '); return { ...v, [b]: v[a] } }, s)
const trip = (m: string) => m.includes('M')

const pad = (cols: number, w: number): Drawing => ({
  cols, rows: 12.4,
  parts: [...['R1', 'R2', 'R3'].map((r, i) => ({ id: r, shape: 'reg' as const, name: r, hue: 'register' as const, at: [2.2, 0.2 + i * 4.4, w, 3] as [number, number, number, number] })), { id: 'M', shape: 'box', name: 'Memory', hue: 'memory', at: [cols - w - 0.2, 3.6, w, 5] }],
  wires: [
    ...['R1', 'R2', 'R3'].flatMap((r, i) => [{ id: `${r}-M`, pts: [[2.2 + w, 1.7 + i * 4.4], [2.2 + w + 2.5 + (i === 1 ? 0 : 1), 1.7 + i * 4.4], ...(i === 1 ? [] : [[2.2 + w + 3.5, 5.2 + i * 0.9] as [number, number]]), [cols - w - 0.2, i === 1 ? 6.1 : 5.2 + i * 0.9]] as [number, number][] }]),
    { id: 'R1-R2', pts: [[4.6, 3.2], [4.6, 4.6]], arrow: 'end' }, { id: 'R2-R3', pts: [[4.6, 7.6], [4.6, 9]], arrow: 'end' }, { id: 'R1-R3', pts: [[2.2, 1.7], [1, 1.7], [1, 10.5], [2.2, 10.5]], arrow: 'end' },
  ],
})
const WIDE = pad(40, 11)
const NARROW = pad(23.6, 7.2)
const way = (m: string) => { const [a, b] = m.split(' > '); const id = [`${a}-${b}`, `-${b}-${a}`].find((x) => WIDE.wires.some((w) => w.id === x.replace(/^-/, '')))!; return id }

export const swapControls = (d: Swapped): Control[] => [{ kind: 'choice', key: 'pair', label: 'Moves', options: d.tries.map((t): [string, string] => [t.name, t.name]) }]
export function swapped(d: Swapped, input: Input): NetLesson {
  const t = d.tries.find((x) => x.name === input.pair)!
  const c = computer('Which moves can be saved?')
  const show = (v: Record<string, string>, m?: string): BoardPanel => ({ id: 'b', kind: 'board', wide: WIDE, narrow: NARROW, values: v, tones: m ? { [way(m).replace(/^-/, '')]: 'now', [m.split(' > ')[1]]: 'now', [m.split(' > ')[0]]: 'seen' } : {}, tokens: m ? [{ id: 'v', name: v[m.split(' > ')[1]], via: [way(m)] }] : [] })
  const arrow = (m: string) => m.replace('>', '→')
  const list = (n: number, k: number): TablePanel => ({ id: 't', kind: 'table', cols: ['As written', 'With forwarding'], rows: Array.from({ length: Math.max(t.before.length, t.after.length) }, (_, i) => ({ id: `m${i}`, cells: [t.before[i] ? arrow(t.before[i]) : '', i < k ? arrow(t.after[i] ?? '') : ''], tones: [i === n - 1 && !k ? 'now' : undefined, i === k - 1 ? 'now' : undefined] as (Tone | undefined)[] })) })
  c.step('Every place holds something', 'The letters stand for any values. Whatever we change, in the end the registers and memory must hold the same letters as before the change.', [show(START), list(0, 0)], { result: 'R1 = a, R2 = b, R3 = c, M = m' })
  let v = START
  t.before.forEach((m, i) => { v = perform([m], v); c.step(`As written: ${arrow(m)}`, trip(m) ? `This move crosses to memory and back. It takes a trip, and the value ${v[m.split(' > ')[1]]} was often in the processor already.` : 'This move stays inside the processor. It needs no trip.', [show(v, m), list(i + 1, 0)], { result: `${plural(t.before.slice(0, i + 1).filter(trip).length, 'trip')} to memory` }) })
  const end = NAMES.map((n) => `${n} = ${v[n]}`).join(', ')
  let w = START
  t.after.forEach((m, i) => { w = perform([m], w); c.step(`Better: ${arrow(m)}`, trip(m) ? 'Memory still has to get its value, because a later instruction may read it.' : 'The value is still in a register, so it goes straight across. The trip through memory falls away.', [show(w, m), list(t.before.length + 1, i + 1)], { result: `${plural(t.after.slice(0, i + 1).filter(trip).length, 'trip')} to memory` }) })
  const same = NAMES.every((n) => v[n] === w[n])
  c.step(same ? 'The same letters everywhere' : 'Not the same', same ? `Both ways end with ${end}. So nobody who comes later can tell the difference, and ${plural(t.before.filter(trip).length - t.after.filter(trip).length, 'trip')} to memory ${t.before.filter(trip).length - t.after.filter(trip).length === 1 ? 'is' : 'are'} saved.` : `As written it ends with ${end}. The other way ends with ${NAMES.map((n) => `${n} = ${w[n]}`).join(', ')}. A later instruction could notice, so this exchange is wrong.`, [show(w), list(t.before.length + 1, t.after.length + 1)], { result: same ? `${t.before.filter(trip).length} trips become ${t.after.filter(trip).length}` : 'Not allowed' })
  return c.done()
}

/* -------------------------------------------------- latencies as a table */

export interface Gaps { programs: { name: string; lines: string[] }[]; /** "alu alu": how many cycles must stand between the two. */ gaps: Record<string, number> }
export function gapped(d: Gaps, input: Input): NetLesson {
  const code = parse(input.program)
  if (code.length > 8) throw new Error('This picture has room for 8 instructions.')
  const gap = (a: Kind, b: Kind) => d.gaps[`${a} ${b}`] ?? 0
  const { at, why } = latencies(code, gap)
  const cycles = at.at(-1)!
  if (cycles > 20) throw new Error(`This run takes ${cycles} cycles; the picture has room for 20.`)
  const c = computer('Gaps from a table')
  const word = { alu: 'an ALU operation', load: 'a LOAD', store: 'a STORE', branch: 'a branch' }
  const show = (n: number): PipePanel => ({ id: 'p', kind: 'pipe', cycles, now: at[n - 1], rows: code.map((x, i) => ({ id: `i${i}`, name: x.text, tone: i === n - 1 ? 'now' : undefined, cells: i < n ? [{ at: at[i], v: String(i + 1), hue: 'alu' as const }, ...Array.from({ length: i ? at[i] - at[i - 1] - 1 : 0 }, (_, k) => ({ at: at[i - 1] + 1 + k, v: '–', tone: 'bad' as Tone }))] : [] })), arrows: why.flatMap((w, i) => (w && i < n ? [{ id: `a${i}`, from: [`i${w.from}`, at[w.from]] as [string, number], to: [`i${i}`, at[i]] as [string, number], tone: (i === n - 1 ? 'now' : 'seen') as Tone }] : [])) })
  code.forEach((x, i) => {
    const w = why[i]
    c.step(w ? `Line ${i + 1} waits for ${w.reg}` : `Line ${i + 1} starts at once`, w ? `Line ${w.from + 1} makes ${w.reg}. Between ${word[code[w.from].kind]} and ${word[x.kind]} the table wants ${plural(gap(code[w.from].kind, x.kind), 'cycle')}: ${at[w.from]} + 1 + ${gap(code[w.from].kind, x.kind)} = ${at[i]}.` : i ? 'What it reads was made long enough ago, or by nobody here. So it comes right behind the line before it.' : 'Nothing stands before it.', [show(i + 1)], { result: `Cycle ${at[i]}` })
  })
  return c.done()
}
