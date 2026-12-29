/* The TLB fills, helps, and has a problem when another process gets the processor. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, TablePanel } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { frameOf, readTouches, run } from '../rules/tlb.ts'

export interface Kept { runs: string[]; lines: number; tlb: number; memory: number }
export const controls = (d: Kept): Control[] => [
  { kind: 'text', key: 'run', label: 'Who touches which page', tries: d.runs, max: 80 },
  { kind: 'number', key: 'n', label: 'Lines in the TLB', min: 1, max: 6, value: d.lines },
  { kind: 'choice', key: 'how', label: 'When the process changes', options: [['flush', 'empty the TLB'], ['asid', 'keep it, with names']] },
]
export function buffer(d: Kept, input: Input): NetLesson {
  const touches = readTouches(input.run)
  const n = Number(input.n)
  const marked = input.how === 'asid'
  const seen = run(touches, n, marked)
  const other = run(touches, n, !marked).filter((s) => s.hit).length
  const cost = (hit: boolean) => d.tlb + d.memory * (hit ? 1 : 2)
  const c = system('A small, fast copy of the page table')
  let hits = 0
  let spent = 0
  seen.forEach((s, i) => {
    const { who, page } = s.touch
    hits += Number(s.hit)
    spent += cost(s.hit)
    const lines: TablePanel = {
      id: 'tlb', kind: 'table', title: 'TLB', cols: [...(marked ? ['process'] : []), 'page', 'frame', 'used at'],
      rows: s.lines.map((l, k) => ({ id: String(k), cells: l ? [...(marked ? [l.who] : []), String(l.page), String(l.frame), String(l.used + 1)] : [...(marked ? ['–'] : []), '–', '–', '–'], tone: k === s.slot ? (s.hit ? ('seen' as const) : ('now' as const)) : l ? undefined : ('gone' as const) })),
    }
    const sheet: BitsPanel = {
      id: 'sheet', kind: 'bits', wrap: 8,
      rows: [
        { id: 't', name: 'Touch', cells: touches.map((t, k) => ({ v: `${t.who}${t.page}`, tone: k === i ? ('now' as const) : k > i ? ('gone' as const) : undefined })) },
        { id: 'h', name: 'Hit?', cells: seen.map((x, k) => ({ v: k > i ? '' : x.hit ? 'hit' : 'M', tone: k > i ? undefined : k === i ? (x.hit ? ('done' as const) : ('bad' as const)) : undefined })) },
      ],
    }
    const mean = spent / (i + 1)
    const sum: SharedPanel = { id: 'sum', kind: 'shared', beside: true, cells: [{ id: 'now', name: 'this touch', v: `${cost(s.hit)} ns`, tone: s.hit ? 'done' : 'bad' }, { id: 'h', name: 'hits', v: `${hits} of ${i + 1}`, own: true }, { id: 'm', name: 'on average', v: `${Math.round(mean * 10) / 10} ns`, own: true }] }
    const change = i > 0 && touches[i - 1].who !== who
    const first = change ? (marked ? `${who} runs now. The lines of the others may stay, because the name stands on each line. ` : `${who} runs now, and page ${page} of ${who} is not page ${page} of ${touches[i - 1].who}. So ${s.flushed === 1 ? 'the one line was' : `all ${s.flushed} lines were`} thrown away first. `) : ''
    const last = i === seen.length - 1
    c.step(
      s.hit ? `${who} touches page ${page}: a hit` : `${who} touches page ${page}: a miss`,
      s.hit ? `${first}The TLB knows it: frame ${frameOf(s.touch)}. The page table is not read. ${d.tlb} + ${d.memory} = ${cost(true)} ns.` : `${first}The TLB doesn’t know it. The page table in memory is read, then the word: ${d.tlb} + ${d.memory} + ${d.memory} = ${cost(false)} ns.${s.out ? ` The line of page ${s.out.page} was not used for longest and goes.` : ''}`,
      [lines, sum, sheet], { result: last ? `${hits} hits in ${seen.length} touches${other === hits ? '' : marked ? `; if the TLB is emptied: ${other}` : `; with names on the lines: ${other}`}` : undefined },
    )
  })
  return c.done()
}
