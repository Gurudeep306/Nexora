/* Delays of the stages, the clock they allow, and the time a program takes; bars to scale. */
import type { Control } from '../../compiler/view.ts'
import type { FormulaPanel, LinePanel } from '../../network/picture.ts'
import { computer, type NetLesson, type PipePanel, type Tone } from '../picture.ts'
import { clockOf, timeFor } from '../rules/pipeline.ts'
import { hueOf, say } from './draw.ts'

export interface Delays {
  /** Each try is a line of delays. */
  tries: string[]
  latch: number
  names?: string[]
  unit?: string
  n?: number
  /** Time of one instruction on the machine without a pipeline; the sum of the delays when left out. */
  old?: number
  /** Which stage to split first (1 is the first), and into how many parts, or into which delays. */
  cut?: number
  into?: number[]
}
export function numbers(line: string, least = 2, most = 8): number[] {
  const v = line.trim().split(/[\s,;]+/).map(Number)
  if (v.length < least || v.length > most || v.some((x) => !(x > 0 && x <= 9999))) throw new Error(`Write ${least} to ${most} delays, such as: 5 6 11 8`)
  return v
}
export const delayControls = (d: Delays): Control[] => [
  { kind: 'text', key: 'delays', label: 'Delays of the stages', tries: d.tries, max: 40 },
  { kind: 'number', key: 'latch', label: 'Delay of a latch', min: 0, max: Math.max(d.latch * 2, 4), value: d.latch, step: d.latch >= 10 ? 5 : d.latch && d.latch < 1 ? 0.25 : 1 },
]
const nameOf = (d: Delays, i: number) => d.names?.[i] ?? `S${i + 1}`
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const formula = (...lines: [id: string, tex: string][]): FormulaPanel => ({ id: 'f', kind: 'formula', lines: lines.map(([id, tex]) => ({ id, tex })) })
const GHZ = (ns: number) => (ns >= 1 ? `${say(1000 / ns)} MHz` : `${say(1 / ns)} GHz`)
const rate = (t: number, unit: string) => (unit === 'ns' ? GHZ(t) : unit === 'ps' ? `${say(1000 / t)} GHz` : `1 / ${say(t)}`)

/** The bars of the stages, with the latch behind them and what is waited for. */
function bars(d: Delays, v: number[], o: { max: number; latch?: number; now?: number; clock?: number; idle?: boolean; names?: string[] }): LinePanel {
  return {
    id: 'bars', kind: 'line', max: o.max,
    rows: v.map((x, i) => ({
      id: `s${i}`, name: o.names?.[i] ?? nameOf(d, i),
      bars: [
        { id: 'work', from: 0, to: x, label: say(x), tone: (o.now === i ? 'now' : undefined) as Tone | undefined },
        ...(o.latch ? [{ id: 'latch', from: x, to: x + o.latch, label: '', tone: 'done' as Tone }] : []),
        ...(o.idle && o.clock! - x - (o.latch ?? 0) > 1e-9 ? [{ id: 'idle', from: x + (o.latch ?? 0), to: o.clock!, label: 'idle', tag: '', tone: 'gone' as Tone }] : []),
      ],
    })),
    pointer: o.clock ? { at: o.clock, label: `clock ${say(o.clock)}` } : undefined,
  }
}

export function clock(d: Delays, v: number[], latch: number): NetLesson {
  const u = d.unit ?? 'ns'
  const c = computer('The clock of a pipeline')
  const slow = v.indexOf(Math.max(...v))
  const T = clockOf(v, latch)
  const max = T * 1.06
  c.step('Every stage has its own work', `The bars show how long the circuits of each stage need. Together they are one instruction: ${v.map((x) => say(x)).join(' + ')} = ${say(sum(v))} ${u}.`, [bars(d, v, { max })], { result: `Without a pipeline: ${say(sum(v))} ${u}` })
  c.step(`${nameOf(d, slow)} is the slowest`, `One clock ticks for all stages, and nobody may be cut off in the middle of the work. So the time between two ticks must be long enough for ${nameOf(d, slow)}.`, [bars(d, v, { max, now: slow, clock: v[slow] })], { result: `At least ${say(v[slow])} ${u}` })
  if (latch) c.step('Then the latch takes its time', `The light piece: behind each stage a register keeps the result while the next stage works on it. It needs ${say(latch)} ${u} itself, after the slowest stage has finished.`, [bars(d, v, { max, now: slow, latch, clock: T })], { result: `${say(v[slow])} + ${say(latch)} = ${say(T)} ${u}` })
  c.step('This is the clock', `Every stage now gets ${say(T)} ${u}, also those that are ready earlier. What is dashed is waiting time. The more even the stages, the less of it there is.`, [bars(d, v, { max, now: slow, latch, clock: T, idle: true }), formula(['t', String.raw`T = \max(${v.map((x, i) => (i === slow ? `\\now{${say(x)}}` : say(x))).join(', ')})${latch ? ` + ${say(latch)}` : ''} = \now{${say(T)}}`])], { result: `T = ${say(T)} ${u}, that is ${rate(T, u)}` })
  return c.done()
}

/** k cycles for the first, one more for each: counted in a small picture, then for the real number. */
export function time(d: Delays, v: number[], latch: number, n: number): NetLesson {
  const u = d.unit ?? 'ns'
  const [k, T] = [v.length, clockOf(v, latch)]
  const c = computer('Time for n instructions')
  const stages = v.map((_, i) => nameOf(d, i))
  const show = Math.min(4, n)
  const cycles = k + show - 1
  const pipe = (m: number): PipePanel => ({ id: 'p', kind: 'pipe', cycles, now: k + m - 1, rows: Array.from({ length: show }, (_, i) => ({ id: `i${i}`, name: `I${i + 1}`, tone: i === m - 1 ? 'now' : undefined, cells: i < m ? stages.map((s, j) => ({ at: i + j + 1, v: s, hue: hueOf(stages, s), tone: i === m - 1 && j === k - 1 ? ('now' as const) : undefined })) : [] })) })
  c.step(`The first needs ${k} cycles`, `It visits every one of the ${k} stages, one in each cycle. Before the end of cycle ${k} nothing comes out.`, [pipe(1), formula(['c', String.raw`\text{cycles} = \now{k} = ${k}`])], { result: `${k} cycles` })
  for (let m = 2; m <= show; m++) c.step(`I${m} is one cycle later`, m === 2 ? 'It started one cycle after the first, so it comes out one cycle after it. It does not cost another k cycles.' : `Again one more cycle, not ${k}. So after I1 every instruction adds exactly 1.`, [pipe(m), formula(['c', String.raw`\text{cycles} = k + \now{${m - 1}} = ${k + m - 1}`])], { result: `${k} + ${m - 1} = ${k + m - 1} cycles` })
  c.step(`For ${n} it is the same`, `${k} cycles for the first, and 1 for each of the other ${n - 1}. That is the count of cycles, not yet a time.`, [pipe(show), formula(['c', String.raw`\text{cycles} = k + \now{(n - 1)}`], ['d', String.raw`= ${k} + ${n - 1} = ${k + n - 1}`])], { result: `${k + n - 1} cycles` })
  c.step('Cycles times the clock', `Every cycle is as long as the clock needs for the slowest stage${latch ? ' and a latch' : ''}: ${say(T)} ${u}. A cycle is never the time of an average stage.`, [pipe(show), formula(['c', String.raw`\text{cycles} = k + (n - 1) = ${k + n - 1}`], ['t', String.raw`t = ${k + n - 1} \times \now{${say(T)}} = ${say(timeFor(n, v, latch))}`])], { result: `${say(timeFor(n, v, latch))} ${u}` })
  return c.done()
}

/** Two rulers of time under each other. */
export function speedup(d: Delays, v: number[], latch: number, n: number): NetLesson {
  const u = d.unit ?? 'ns'
  const [k, T] = [v.length, clockOf(v, latch)]
  const one = d.old ?? sum(v)
  const show = Math.min(4, n)
  const c = computer('Old machine against pipeline')
  const max = Math.max(one * show, timeFor(show, v, latch))
  const span = (m: number, p: number): LinePanel => ({
    id: 'time', kind: 'line', max, ticks: [0, 1, 2, 3, 4].map((i) => ({ at: (max * i) / 4, label: say((max * i) / 4, 1) })),
    rows: [
      { id: 'old', name: 'Without', bars: Array.from({ length: m }, (_, i) => ({ id: `i${i}`, from: i * one, to: (i + 1) * one, label: `I${i + 1}`, tone: (i === m - 1 && !p ? 'now' : undefined) as Tone | undefined })) },
      ...Array.from({ length: show }, (_, i) => ({ id: `p${i}`, name: i ? `Pipeline, I${i + 1}` : 'Pipeline, I1', bars: i < p ? [{ id: 'run', from: i * T, to: (i + k) * T, label: `I${i + 1}`, tone: (i === p - 1 ? 'now' : undefined) as Tone | undefined }] : [] })),
    ],
  })
  c.step(`Without a pipeline: ${say(one)} ${u} each`, d.old ? `One instruction takes ${say(one)} ${u}, and the next one starts when it is finished.` : `Nothing has to be cut into equal pieces, and no latch is in the way: the delays simply add up. The next instruction starts when this one is finished.`, [span(show, 0)], { result: `${say(one)} ${u} for each instruction` })
  c.step(`One instruction in the pipeline: ${say(k * T)} ${u}`, `It passes ${k} stages, and each takes a whole clock cycle of ${say(T)} ${u}. ${k * T > one + 1e-9 ? 'For a single instruction the pipeline is slower.' : 'For a single instruction nothing is won.'}`, [span(show, 1)], { result: `${k} × ${say(T)} = ${say(k * T)} ${u}` })
  if (show > 1) c.step(`But the next one comes after ${say(T)} ${u}`, `They overlap. After the first, one instruction is ready every ${say(T)} ${u}, and not every ${say(one)}.`, [span(show, show)], { result: `${show} instructions: ${say(one * show)} against ${say(timeFor(show, v, latch))} ${u}` })
  const S = (n * one) / timeFor(n, v, latch)
  c.step(`For ${n} ${n === 1 ? 'instruction' : 'instructions'}`, `Divide the old time by the new time. The new one is (k + n − 1) cycles long.`, [span(show, show), formula(['s', String.raw`S = \frac{${n} \times ${say(one)}}{(${k} + ${n - 1}) \times ${say(T)}} = \now{${say(S)}}`])], { result: `${say(S)} times as fast` })
  c.step('For very many instructions', `The first ${k - 1} cycles are forgotten in the crowd. What counts is one instruction against one cycle. More than ${k} is never possible when the old machine did the same work.`, [span(show, show), formula(['s', String.raw`S \to \frac{${say(one)}}{${say(T)}} = \now{${say(one / T)}}`])], { result: `At most ${say(one / T)} times as fast` })
  return c.done()
}

export function split(d: Delays, v: number[], latch: number, at: number, parts: number): NetLesson {
  const u = d.unit ?? 'ns'
  if (at >= v.length) throw new Error(`There are only ${v.length} stages.`)
  const pieces = d.into && at === (d.cut ?? 1) - 1 && parts === d.into.length ? d.into : Array<number>(parts).fill(v[at] / parts)
  const w = v.flatMap((x, i) => (i === at ? pieces : [x]))
  const names = v.flatMap((_, i) => (i === at ? pieces.map((_, j) => `${nameOf(d, i)}${'abcd'[j]}`) : [nameOf(d, i)]))
  const [T, N] = [clockOf(v, latch), clockOf(w, latch)]
  const max = T * 1.06
  const c = computer('Split a stage')
  // Room for the longer names of the pieces, so that both pictures have one scale.
  const wideNames = v.map((_, i) => `${nameOf(d, i)}\u2007`)
  const slow = v.indexOf(Math.max(...v))
  const next = w.indexOf(Math.max(...w))
  const after = (o: { clock?: number; now?: number }): LinePanel => ({ ...bars(d, w, { max, latch, names, ...o }), id: 'new', title: 'After the cut' })
  const before = { ...bars(d, v, { max, latch, clock: T, now: slow, names: wideNames }), title: 'Before' }
  c.step(`${nameOf(d, slow)} holds the clock at ${say(T)}`, `Every other stage is ready earlier and waits. Making them faster would change nothing.`, [before], { result: `T = ${say(T)} ${u}` })
  c.step(`Cut ${nameOf(d, at)} into ${pieces.length} pieces`, `The same work is now done in ${pieces.length} cycles: ${pieces.map((x) => say(x)).join(' and ')} ${u}. A latch comes in between, so the pipeline has ${w.length} stages.`, [before, after({})], { result: `${v.length} → ${w.length} stages` })
  c.step(N < T - 1e-9 ? `The clock falls to ${say(N)}` : 'The clock stays where it is', N < T - 1e-9 ? `Now ${names[next]} is the slowest, with ${say(w[next])} ${u}. The clock always goes to the next slowest stage, not to the average.` : `${names[next]} still needs ${say(w[next])} ${u}. Only a cut in the slowest stage helps.`, [before, after({ clock: N, now: next })], { result: `T = ${say(N)} ${u}` })
  c.step(N < T - 1e-9 ? 'What is won' : 'Nothing is won', N < T - 1e-9
    ? `In the long run one instruction comes out in every cycle, so throughput rises as the clock time falls. The first instruction does not get faster: it now needs ${w.length} cycles.`
    : `The clock is as slow as before, so just as many instructions come out. Each one now needs ${w.length} cycles instead of ${v.length}, for nothing.`, [before, after({ clock: N, now: next }), formula(['g', String.raw`\frac{${say(T)}}{${say(N)}} = \now{${say(T / N, 3)}}`])], { result: `${say((T / N - 1) * 100, 1)} % more instructions in a second` })
  return c.done()
}
