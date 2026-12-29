/* One access through a segment table: is there such a segment, is the offset inside, is it allowed, and only then the sum. */
import type { Control, Input } from '../../compiler/view.ts'
import type { TablePanel, Tone } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel, type StripsPanel } from '../picture.ts'

export interface Parts { memory: number; segments: { name: string; base: number; limit: number; rights: string }[]; s: number; d: number }
const DO: Record<string, [does: string, name: string]> = { r: ['read', 'reading'], w: ['write', 'writing'], x: ['run', 'running'] }
export const controls = (p: Parts): Control[] => [
  { kind: 'number', key: 'd', label: 'Offset', min: 0, max: Math.max(...p.segments.map((x) => x.limit)) + 50, step: 50, value: p.d },
  { kind: 'choice', key: 'how', label: 'What the program does', options: [['r', 'read'], ['w', 'write'], ['x', 'run it']] },
  { kind: 'tap', key: 's', label: 'Segment', options: p.segments.map((_, i) => String(i)), value: String(p.s) },
]
export function segments(p: Parts, input: Input): NetLesson {
  const [s, d] = [Number(input.s), Number(input.d)]
  const seg = p.segments[s]
  const inside = d < seg.limit
  const may = seg.rights.includes(input.how)
  const to = seg.base + d
  const wrong = !inside || !may
  // Each segment counts from zero; the strip only shows them one behind the other.
  let sum = 0
  const starts = p.segments.map((x) => { const a = sum; sum += x.limit; return a })
  const view = (k: number): [StripsPanel, TablePanel, SharedPanel] => {
    const bad = (k === 1 && !inside) || (k === 2 && !may)
    const tone: Tone = bad ? 'bad' : 'now'
    const cell = (i: number, col: number): Tone | undefined => (i !== s ? undefined : (k === 1 && col === 3) || (k === 2 && col === 4) ? tone : k === 3 && col === 2 ? 'now' : undefined)
    return [
      {
        id: 'mem', kind: 'strips',
        cols: [
          { id: 'prog', name: 'The program', max: sum, blocks: p.segments.map((x, i) => ({ id: `p${i}`, name: `${i} ${x.name}`, from: starts[i], to: starts[i] + x.limit, tone: i === s ? ('now' as const) : undefined, tap: { label: `Use segment ${i}, ${x.name}`, set: { key: 's', value: String(i) } } })) },
          { id: 'real', name: 'Memory', max: p.memory, blocks: p.segments.map((x, i) => ({ id: `m${i}`, name: x.name, from: x.base, to: x.base + x.limit, tone: i === s ? (k === 3 && !wrong ? ('now' as const) : ('seen' as const)) : undefined })), pointer: k === 3 && !wrong ? { at: to, label: String(to) } : undefined },
        ],
        links: p.segments.map((_, i) => ({ a: `p${i}`, b: `m${i}`, tone: i === s ? tone : undefined })),
      },
      { id: 'table', kind: 'table', beside: true, title: 'Segment table', cols: ['s', 'part', 'base', 'limit', 'rights'], rows: p.segments.map((x, i) => ({ id: String(i), cells: [String(i), x.name, String(x.base), String(x.limit), x.rights], tone: i === s ? ('seen' as const) : undefined, tones: [0, 1, 2, 3, 4].map((c) => cell(i, c)) })) },
      {
        id: 'sum', kind: 'shared',
        cells: [
          { id: 'a', name: 'address', v: `⟨${s}, ${d}⟩`, own: true },
          { id: 'l', name: 'offset < limit?', v: k < 1 ? '?' : inside ? 'yes' : 'no', tone: k < 1 ? undefined : inside ? 'done' : 'bad' },
          { id: 'r', name: `may it ${DO[input.how][0]}?`, v: k < 2 ? '?' : may ? 'yes' : 'no', tone: k < 2 ? undefined : may ? 'done' : 'bad' },
          { id: 't', name: 'in memory', v: k < 3 ? '?' : String(to), tone: k < 3 ? undefined : 'done' },
        ],
      },
    ]
  }
  const c = system('An address with two parts')
  c.step(`The program wants to ${DO[input.how][0]} ⟨${s}, ${d}⟩`, `Segment ${s} is the ${seg.name}, and ${d} is the place inside it, counted from zero. The hardware goes to line ${s} of the segment table.`, view(0))
  if (!inside) {
    c.step(`${d} is not below ${seg.limit}: trap`, `The ${seg.name} has ${seg.limit} bytes, so its offsets end at ${seg.limit - 1}. The hardware stops here. No sum is made, and no memory is touched.`, view(1), { result: 'A trap: outside the segment' })
    return c.done()
  }
  c.step(`${d} is below ${seg.limit}: inside`, `First the length is checked. The limit is a length, not an address: it is compared with the offset alone, before anything is added.`, view(1))
  if (!may) {
    c.step(`${DO[input.how][1][0].toUpperCase()}${DO[input.how][1].slice(1)} is not allowed: trap`, `The rights of the ${seg.name} are ${seg.rights}. The place exists, but not for this kind of access. That is why a program can't write over its own code.`, view(2), { result: 'A trap: not allowed' })
    return c.done()
  }
  c.step(`${DO[input.how][1][0].toUpperCase()}${DO[input.how][1].slice(1)} is allowed`, `The rights of the ${seg.name} are ${seg.rights}. Every part has its own.`, view(2))
  c.step(`${seg.base} + ${d} = ${to}`, `Only now the base is added. The parts lie anywhere in memory, in any order, and the program never sees it.`, view(3), { result: `⟨${s}, ${d}⟩ lies at ${to}` })
  return c.done()
}
