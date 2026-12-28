/* Branches: what is fetched in vain, and how a machine guesses. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, StatesPanel } from '../../network/picture.ts'
import { computer, type NetLesson, type PipePanel, type Tone } from '../picture.ts'
import { predict } from '../rules/pipeline.ts'
import { hueOf, letter, plural, say } from './draw.ts'

export interface Turn {
  stages: string[]
  /** Where the branch is decided first. */
  decide: string
  policy?: 'wait' | 'guess'
  taken?: boolean
  /** Percent of the instructions that are branches. */
  share?: number
}
export const branchControls = (d: Turn): Control[] => [
  { kind: 'choice', key: 'decide', label: 'Decided in', options: d.stages.slice(1).map((s): [string, string] => [s, `decided in ${s}`]), value: d.decide },
  { kind: 'choice', key: 'policy', label: 'Until then', options: [['wait', 'fetch nothing'], ['guess', 'fetch the next ones']], value: d.policy ?? 'guess' },
  { kind: 'choice', key: 'taken', label: 'The branch', options: [['1', 'jumps'], ['0', 'does not jump']], value: d.taken === false ? '0' : '1' },
]

export function branch(d: Turn, input: Input): NetLesson {
  const { stages } = d
  const D = stages.indexOf(input.decide) + 1
  const guess = input.policy === 'guess'
  const taken = input.taken === '1'
  const lost = guess && !taken ? 0 : D - 1
  const k = stages.length
  const vain = guess ? D - 1 : 0
  const cycles = k + 1 + (guess && !taken ? Math.max(vain, 1) : D)
  const c = computer('What a branch costs')
  type R = { id: string; name: string; start: number; until?: number }
  const wrong: R[] = Array.from({ length: vain }, (_, i) => ({ id: `w${i}`, name: `next ${i + 1}`, start: i + 3, until: taken ? D + 1 : undefined }))
  const target: R[] = guess && !taken ? (vain ? [] : [{ id: 't', name: 'next 1', start: 3 }]) : [{ id: 't', name: taken ? 'target' : 'next 1', start: D + 2 }]
  const rows: R[] = [{ id: 'a', name: 'before', start: 1 }, { id: 'b', name: 'BRANCH', start: 2 }, ...wrong, ...target]
  const show = (now: number, lit?: string): PipePanel => ({
    id: 'p', kind: 'pipe', cycles, now,
    rows: rows.map((r) => ({ id: r.id, name: r.name, tone: r.id === lit ? 'now' : undefined, cells: stages.map((s, j) => ({ at: r.start + j, v: letter(s, cycles), hue: hueOf(stages, s) })).filter((x) => x.at <= now && x.at <= (r.until ?? Infinity)).map((x) => ({ ...x, tone: (r.until && now > r.until ? 'gone' : r.id === 'b' && x.v === letter(input.decide, cycles) ? 'now' : undefined) as Tone | undefined })).concat(r.until && now > r.until ? [{ at: r.until + 1, v: '✕', hue: undefined as never, tone: 'bad' as Tone }] : []) })),
  })
  c.step('A branch is fetched', `It might jump, or it might not. In its first stage nobody even knows that it is a branch. The answer comes at the end of ${input.decide}, its stage number ${D}.`, [show(2, 'b')], { result: `Decided at the end of cycle ${D + 1}` })
  if (guess) for (let i = 0; i < vain; i++) c.step(`Cycle ${i + 3}: the next line is fetched`, i ? 'The branch is still not decided, so one more line comes in on trust.' : 'Fetching cannot see into the future. It takes the line behind the branch, as if there were no jump. If that turns out right, nothing is lost.', [show(i + 3, `w${i}`)], { result: `${plural(i + 1, 'instruction')} on trust` })
  else c.step('Nothing is fetched', `The machine sees the branch and waits. The stages behind it run empty until the end of ${input.decide}.`, [show(D + 1, 'b')], { result: `${plural(D - 1, 'empty cycle')}` })
  if (guess && taken) c.step(`The branch jumps: ${vain ? `throw ${vain === 1 ? 'it' : 'them'} away` : 'in time'}`, vain ? `What came in on trust was wrong. ${vain === 1 ? 'It has' : 'They have'} not written anything yet, so ${vain === 1 ? 'it' : 'they'} can simply be wiped out. But the cycles are gone.` : 'Nothing was fetched yet.', [show(D + 2, 't')], { result: `${plural(lost, 'cycle')} lost` })
  else if (guess) c.step('It does not jump: the guess was right', 'The lines that came in on trust are the right ones. They just go on.', [show(Math.max(D + 2, 3))], { result: 'Nothing lost' })
  else c.step(`Now the ${taken ? 'target' : 'next line'} is fetched`, `${taken ? 'The address is known' : 'It does not jump, but that was known too late as well'}. Without the branch, a line would have been fetched in cycle 3. It comes in cycle ${D + 2}.`, [show(D + 2, 't')], { result: `${plural(lost, 'cycle')} lost` })
  const f = d.share
  c.step(lost ? `${lost} = ${D} − 1 cycles lost` : 'No cycle lost', lost ? `Not the number of stages counts, only how far the branch has to go until it is decided. Stage ${D} means ${D} − 1 lost cycles. ${D > 2 ? 'Decide it earlier, and it costs less.' : 'Earlier than this is hardly possible.'}` : 'The price is paid only when the guess is wrong. That is why processors try to guess well.', [show(cycles), ...(f ? [{ id: 'f', kind: 'formula' as const, lines: [{ id: 'c', tex: String.raw`\text{CPI} = 1 + ${say(f / 100)} \times ${lost} = \now{${say(1 + (f / 100) * lost)}}` }] }] : [])], { result: `Penalty ${plural(lost, 'cycle')}` })
  return c.done()
}

/* ----------------------------------------------------------- prediction */

export interface Guessed { tries: string[]; bits: 1 | 2; start: number }
const BOXES = {
  2: [['surely no', 'no'], ['maybe no', 'no?'], ['maybe yes', 'yes?'], ['surely yes', 'yes']],
  1: [['no', 'no'], ['yes', 'yes']],
} as const

export const guessControls = (d: Guessed): Control[] => [
  { kind: 'text', key: 'outcomes', label: 'What the branch does (T jumps, N does not)', tries: d.tries, max: 12 },
  { kind: 'choice', key: 'bits', label: 'Memory of a branch', options: [['1', '1 bit'], ['2', '2 bits']], value: String(d.bits) },
  { kind: 'choice', key: 'start', label: 'At first it says', options: [['0', 'starts with no'], ['1', 'starts with yes']], value: d.start ? '1' : '0' },
]

export function guesses(_: Guessed, input: Input): NetLesson {
  const out = input.outcomes.replace(/\s/g, '').toUpperCase()
  if (!/^[TN]{2,12}$/.test(out)) throw new Error('Write 2 to 12 letters, T for a jump and N for none, such as: TTTNTTTN')
  const bits = Number(input.bits) as 1 | 2
  const max = 2 ** bits - 1
  const run = predict(out, bits, input.start === '1' ? max : 0)
  const names = BOXES[bits]
  const c = computer('A guess that learns')
  const states = (at: number, was?: number): StatesPanel => ({
    id: 's', kind: 'states',
    boxes: names.map(([id, short], i) => ({ id, short, at: bits === 2 ? [i % 2 ? 1 : 0, i > 1 ? 1 : 0] as [number, number] : [i, 0] as [number, number], tone: i === at ? 'now' : undefined })),
    arrows: names.slice(1).flatMap((n, i) => [{ a: names[i][0], b: n[0], tone: was === i && at === i + 1 ? ('now' as const) : undefined }, { a: n[0], b: names[i][0], tone: was === i + 1 && at === i ? ('now' as const) : undefined }]),
    markers: [{ id: 'm', name: '●', at: names[at][0], tone: 'now' }],
  })
  const rows = (n: number): BitsPanel => ({
    id: 'b', kind: 'bits', rows: [
      { id: 'g', name: 'guess', cells: run.map((r, i) => ({ v: i < n ? r.guess : '', tone: i === n - 1 ? 'now' : undefined })) },
      { id: 'o', name: 'really', cells: run.map((r, i) => ({ v: i < n ? r.outcome : '', tone: i < n ? (r.right ? (i === n - 1 ? 'now' : 'done') : 'bad') : undefined })) },
    ],
  })
  const s0 = run[0].was
  c.step(`It starts with “${names[s0][0]}”`, bits === 2 ? 'Two bits make four states. The two upper ones say “it will jump”, the two lower ones say “it will not”. One surprise moves the mark by one state only.' : 'One bit keeps what the branch did last time, and that is the guess for the next time.', [states(s0), rows(0)], { result: 'No branch yet' })
  run.forEach((r, i) => {
    const wrong = run.slice(0, i + 1).filter((x) => !x.right).length
    c.step(`${i + 1}. Guess ${r.guess}, really ${r.outcome}: ${r.right ? 'right' : 'wrong'}`, r.right ? (r.now === r.was ? 'It stays where it is: it could not be surer.' : 'Right again, so it gets surer by one step.') : bits === 1 ? 'The single bit turns over at once. One exception is enough to change its mind.' : names[r.now][0].endsWith(r.guess === 'T' ? 'yes' : 'no') ? 'One step towards the other side. It still guesses as before, so one exception does not spoil the next guess.' : 'A second surprise in a row. Now it changes its mind.', [states(r.now, r.was), rows(i + 1)], { result: `${plural(wrong, 'wrong guess').replace('guesss', 'guesses')} of ${i + 1}` })
  })
  return c.done()
}
