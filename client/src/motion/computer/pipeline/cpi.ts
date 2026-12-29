/* Stalls shared among all instructions, and two machines with clocks of their own. */
import type { Control, Input } from '../../compiler/view.ts'
import type { FormulaPanel, LinePanel } from '../../network/picture.ts'
import { computer, type NetLesson, type Tone } from '../picture.ts'
import { say } from './draw.ts'

export interface Part {
  name: string
  /** Percent of all instructions, and the cycles each of them loses. */
  share: number
  lost: number
}
export interface Shares { parts: Part[]; stages?: number }
const cpiOf = (ps: Part[]) => 1 + ps.reduce((a, p) => a + (p.share / 100) * p.lost, 0)
const LETTERS = 'ab'
const partControls = (parts: Part[]): Control[] => parts.flatMap((p, i): Control[] => [
  { kind: 'number', key: `share${LETTERS[i]}`, label: `${p.name}, %`, min: 0, max: 50, value: p.share, step: 5 },
  { kind: 'number', key: `lost${LETTERS[i]}`, label: 'Lost cycles each', min: 0, max: Math.max(5, p.lost), value: p.lost, step: p.lost > 10 ? 10 : 1 },
])
const read = (parts: Part[], i: Input): Part[] => parts.map((p, k) => ({ ...p, share: Number(i[`share${LETTERS[k]}`]), lost: Number(i[`lost${LETTERS[k]}`]) }))
const formula = (...lines: [string, string][]): FormulaPanel => ({ id: 'f', kind: 'formula', lines: lines.map(([id, tex]) => ({ id, tex })) })
const p100 = (v: number) => say(v / 100, 4)

export const sharesControls = (d: Shares) => partControls(d.parts)

export function shares(d: Shares, i: Input): NetLesson {
  const parts = read(d.parts, i)
  const c = computer('Stalls in the CPI')
  const all = 100 + parts.reduce((a, p) => a + p.share * p.lost, 0)
  const line = (n: number, shared = false): LinePanel => {
    const by = shared ? 100 : 1
    let at = 100 / by
    return {
      id: 'l', kind: 'line', max: all / by, title: shared ? 'Cycles for one instruction, on average' : 'Cycles for 100 instructions',
      rows: [{ id: 'r', name: '', bars: [
        { id: 'work', from: 0, to: 100 / by, label: shared ? '1' : '100 at work', tag: shared ? '1' : '100' },
        ...parts.slice(0, n).map((p, k) => { const from = at; at += (p.share * p.lost) / by; return { id: `x${k}`, from, to: at, label: `+ ${say((p.share * p.lost) / by)}`, tag: say((p.share * p.lost) / by), tone: (k === n - 1 && !shared ? 'bad' : 'gone') as Tone } }).filter((b) => b.to > b.from),
      ] }],
    }
  }
  c.step('Without a wait: one cycle each', 'When the pipe is full, one instruction leaves it in every cycle. So 100 instructions cost 100 cycles, whatever the number of stages.', [line(0)], { result: 'CPI = 1' })
  parts.forEach((p, k) => c.step(p.share * p.lost ? `${p.name}: ${say(p.share * p.lost)} cycles lost` : `${p.name}: nothing lost`, `${say(p.share)} of the 100 instructions lose ${say(p.lost)} ${p.lost === 1 ? 'cycle' : 'cycles'} each. In such a cycle nothing leaves the pipe, so the whole program gets longer by it.`, [line(k + 1)], { result: `${say(p.share)} × ${say(p.lost)} = ${say(p.share * p.lost)}` }))
  const cpi = cpiOf(parts)
  c.step(`On average ${say(cpi, 3)} cycles`, 'Divide by 100, and the lost cycles are shared among all instructions, also among those that never waited. That average is the CPI.', [line(parts.length, true), formula(['c', String.raw`\text{CPI} = 1${parts.map((p) => ` + ${p100(p.share)} \\times ${say(p.lost)}`).join('')} = \now{${say(cpi, 3)}}`])], { result: `CPI = ${say(cpi, 3)}` })
  if (d.stages) c.step(`Speedup ${say(d.stages / cpi)} instead of ${d.stages}`, `With the same clock and ${d.stages} equal stages, the machine without a pipeline needs ${d.stages} cycles for every instruction. The pipeline needs ${say(cpi, 3)}.`, [line(parts.length, true), formula(['c', String.raw`\text{CPI} = ${say(cpi, 3)}`], ['s', String.raw`S = \frac{k}{\text{CPI}} = \frac{${d.stages}}{${say(cpi, 3)}} = \now{${say(d.stages / cpi)}}`])], { result: `${say(d.stages / cpi)} times as fast` })
  return c.done()
}

interface Side { ghz: number; cycles: number }
export interface Compared { names?: [string, string]; old: Side; now: { ghz: number }; parts: Part[] }

export const compareControls = (d: Compared): Control[] => [
  { kind: 'number', key: 'cycles', label: 'Old: cycles each', min: 2, max: 10, value: d.old.cycles },
  { kind: 'number', key: 'was', label: 'Old: tenths of a GHz', min: 5, max: 40, value: d.old.ghz * 10 },
  { kind: 'number', key: 'is', label: 'New: tenths of a GHz', min: 5, max: 40, value: d.now.ghz * 10 },
  ...partControls(d.parts),
]

export function compare(d: Compared, i: Input): NetLesson {
  const parts = read(d.parts, i)
  const [f, g, n] = [Number(i.was) / 10, Number(i.is) / 10, Number(i.cycles)]
  const cpi = cpiOf(parts)
  const [a, b] = [n / f, cpi / g]
  const max = Math.max(a, b) * 1.02
  const c = computer('Old machine against new')
  const [was, is] = d.names ?? ['Old', 'Pipeline']
  // Each bar is cut at its own clock ticks.
  const old = Array.from({ length: n }, (_, k) => ({ id: `c${k}`, from: k / f, to: (k + 1) / f, label: String(k + 1), tag: '' }))
  const line = (step: number): LinePanel => ({
    id: 'l', kind: 'line', max, title: 'Time for one instruction, in ns',
    ticks: [0, 1, 2, 3].map((k) => ({ at: (max * k) / 3, label: say((max * k) / 3) })),
    rows: [
      { id: 'a', name: was, bars: old.map((x) => ({ ...x, tone: (step === 1 ? 'now' : undefined) as Tone | undefined })) },
      { id: 'b', name: is, bars: step < 2 ? [] : [{ id: 'one', from: 0, to: 1 / g, label: '1', tag: '', tone: (step === 2 ? 'now' : undefined) as Tone | undefined }, ...(step > 2 && cpi > 1 ? [{ id: 'more', from: 1 / g, to: cpi / g, label: `stalls ${say(cpi - 1)}`, tag: say(cpi - 1), tone: 'bad' as Tone }] : [])] },
    ],
  })
  c.step(`${was}: ${n} cycles of ${say(1 / f, 3)} ns`, `At ${say(f)} GHz one cycle takes 1/${say(f)} ns. An instruction needs ${n} of them, and the next one waits until it is finished.`, [line(1)], { result: `${n} × ${say(1 / f, 3)} = ${say(a, 3)} ns` })
  c.step(`${is}: one cycle of ${say(1 / g, 3)} ns`, `${g < f ? 'Its clock is slower, because each cycle also has to pay for a latch and for the slowest stage.' : g > f ? 'Its clock is faster, because each stage has less to do.' : 'It has the same clock.'} But in the best case one instruction leaves in every cycle.`, [line(2)], { result: `1 / ${say(g)} = ${say(1 / g, 3)} ns` })
  if (parts.length) c.step(`The stalls make it ${say(cpi / g, 3)} ns`, `${parts.map((p) => `${p.name}: ${p100(p.share)} × ${say(p.lost)} = ${say((p.share * p.lost) / 100)}`).join('. ')}. So one instruction costs ${say(cpi, 3)} cycles on average.`, [line(3)], { result: `${say(cpi, 3)} × ${say(1 / g, 3)} = ${say(b, 3)} ns` })
  c.step('Divide the times, not the cycles', `${n} cycles against ${say(cpi, 3)} would be ${say(n / cpi)}. ${f === g ? 'Here that is the same, because both clocks are equal.' : `That is wrong: the cycles are not equally long.`} Old time over new time is always right.`, [line(3), { id: 'f', kind: 'formula', lines: [{ id: 's', tex: String.raw`S = \frac{${say(a, 3)}}{${say(b, 3)}} = \now{${say(a / b)}}` }] }], { result: `${say(a / b)} times as fast` })
  return c.done()
}
