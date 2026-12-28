/* Programs that move, and branches that carry a distance. The numbers come from ../rules/modes.ts. */
import { view } from '../../compiler/view.ts'
import type { LinePanel, Tone } from '../../network/picture.ts'
import { formula, table } from '../formats/common.ts'
import { computer } from '../picture.ts'
import { moved, offset, type Names } from '../rules/modes.ts'

interface Moving { start: number; length: number; at: number; target: number; by: number; most: number; how: Names }
const HOW: Record<Names, string> = { absolute: 'Absolute address', relative: 'PC-relative', base: 'Base register', indirect: 'Indirect' }

export const slide = view<Moving>({
  controls: (d) => [
    { kind: 'choice', key: 'how', label: 'The instruction finds its data by', options: (Object.keys(HOW) as Names[]).map((h) => [h, HOW[h]]), value: d.how },
    { kind: 'number', key: 'by', label: 'Move the program by', min: 0, max: d.most, step: 20, value: d.by },
  ],
  make: (d, input) => {
    const how = input.how as Names
    const by = Number(input.by)
    const c = computer('The program moves')
    const max = d.start + d.most + d.length + 10
    const word = Math.round(d.length / 5)
    const line = (at: number, tone: Tone | undefined, pointer?: { at: number; label: string }): LinePanel => ({
      id: 'mem', kind: 'line', max, pointer,
      ticks: [d.start, d.start + by, d.start + by + d.length].filter((x, i, a) => a.indexOf(x) === i).map((x) => ({ at: x, label: String(x) })),
      rows: [
        { id: 'where', name: 'the program', bars: [{ id: 'p', from: at, to: at + d.length, label: 'program', tone: 'seen' }] },
        { id: 'in', name: 'its instruction and its data', bars: [
          { id: 'i', from: at + d.at, to: at + d.at + word, label: 'instruction', tag: 'I', tone: 'now' },
          { id: 't', from: at + d.target, to: at + d.target + word, label: 'data', tag: 'D', tone },
        ] },
      ],
    })
    const before = moved(how, d.start, d.at, d.target, 0)
    const after = moved(how, d.start, d.at, d.target, by)
    const field = table(['', 'before', 'now'], [
      { id: 'f', cells: ['in the instruction', String(before.field), String(after.field)] },
      ...(how === 'relative' ? [{ id: 'r', cells: ['PC', String(d.start + d.at + 1), String(d.start + by + d.at + 1)] }] : how === 'base' ? [{ id: 'r', cells: ['base register', String(d.start), String(d.start)] }] : how === 'indirect' ? [{ id: 'r', cells: [`word at ${d.start + 1}`, String(d.start + d.target), String(d.start + d.target)] }] : []),
    ], 'field')
    c.step(`Loaded at ${d.start}, all is well`, { absolute: `The instruction holds the whole address ${before.field}. That is where the data stands.`, relative: `The instruction holds a distance, ${before.field}. PC plus this distance leads to the data.`, base: `The instruction holds ${before.field}, the place counted from the start of the program. The base register holds the start.`, indirect: 'The instruction leads to a word, and this word holds the whole address of the data.' }[how], [line(d.start, 'done', { at: before.leads, label: `leads to ${before.leads}` }), field])
    if (!by) return c.step('It has not been moved', 'Move the program with + and see which way of naming still finds the data.', [line(d.start, 'done', { at: before.leads, label: `leads to ${before.leads}` }), field]).done()
    c.step(`The whole program moves by ${by}`, 'The operating system puts it somewhere else. All bits are copied as they are: nobody looks into the instructions. The data has gone along.', [line(d.start + by, 'done'), field])
    c.step(after.right ? `It still finds the data, at ${after.leads}` : `It looks at ${after.leads}, but the data is at ${after.wanted}`, { absolute: 'The address in the instruction is the old one. Every such address would have to be corrected.', relative: 'PC moved along with the program, and the distance is still the same. So nothing had to be changed at all.', base: 'The number in the instruction is still right, but the base register holds the old start.', indirect: 'The address in memory was copied as it was, so it still names the old place.' }[how], [line(d.start + by, after.right ? 'done' : 'bad', { at: after.leads, label: `leads to ${after.leads}` }), field], { result: after.right ? 'Works after the move, with no change' : 'Broken by the move' })
    if (how === 'base') {
      const fixed = moved(how, d.start, d.at, d.target, by, true)
      c.step(`Base register = ${d.start + by}`, 'The operating system writes the new start into one register. With this single change all addresses of the program are right again, and no instruction was touched.', [line(d.start + by, 'done', { at: fixed.leads, label: `leads to ${fixed.leads}` }), table(['', 'before', 'now'], [{ id: 'f', cells: ['in the instruction', String(before.field), String(before.field)] }, { id: 'r', cells: ['base register', String(d.start), String(d.start + by)], tone: 'now' }], 'field')], { result: 'Works once the base is changed; the code stays as it is' })
    }
    return c.done()
  },
})

interface Branch { names: string[]; branch: number; target: number; size: number; unit: 'bytes' | 'instructions'; start: number }
export const branch = view<Branch>({
  controls: (d) => [
    { kind: 'number', key: 'target', label: 'Jump to instruction', min: 0, max: d.names.length - 1, value: d.target },
    { kind: 'number', key: 'branch', label: 'The branch is instruction', min: 0, max: d.names.length - 2, value: d.branch },
    { kind: 'choice', key: 'unit', label: 'Distance counted in', options: [['bytes', 'bytes'], ['instructions', 'instructions']], value: d.unit },
  ],
  make: (d, input) => {
    const [b, t] = [Number(input.branch), Number(input.target)]
    const inBytes = input.unit === 'bytes'
    const far = offset(b, t, 1)
    const say = offset(b, t, inBytes ? d.size : 1)
    const minus = (n: number) => String(n).replace('-', '−')
    const c = computer('The distance of a branch')
    const addr = (i: number) => d.start + i * d.size
    const n = d.names.length
    const line = (o: { pc?: number; bar?: boolean; hit?: boolean }): LinePanel => ({
      id: 'code', kind: 'line', max: n * d.size, ticks: Array.from({ length: n + 1 }, (_, i) => ({ at: i * d.size, label: String(addr(i)) })),
      pointer: o.pc === undefined ? undefined : { at: o.pc * d.size, label: `PC = ${addr(o.pc)}` },
      rows: [
        { id: 'code', name: 'the program in memory', bars: d.names.map((name, i) => ({ id: `i${i}`, from: i * d.size, to: (i + 1) * d.size, label: name, tag: String(i), tone: i === b ? 'now' : i === t && o.hit ? 'done' : i === t ? 'seen' : undefined })) },
        { id: 'far', name: 'the distance', bars: o.bar && far ? [{ id: 'd', from: Math.min(b + 1, t) * d.size, to: Math.max(b + 1, t) * d.size, label: `${minus(say)} ${input.unit}`, tag: minus(say), tone: 'now' }] : [] },
      ],
    })
    c.step(`${d.names[b]} at ${addr(b)} shall jump to ${d.names[t]}`, `Each instruction is ${d.size} addresses long. The branch carries no address, only how far to go.`, [line({ pc: b })])
    c.step(`The fetch moves PC on to ${addr(b + 1)}`, 'When the branch is carried out, PC no longer points at it. So the distance is measured from here, not from the branch.', [line({ pc: b + 1 })])
    c.step(far ? `From there it is ${minus(say)}` : 'The distance is 0', far < 0 ? 'The target lies earlier in memory, so the distance is negative.' : far ? 'The target lies further on, so the distance is positive.' : 'The target is the next instruction. It would run anyway.', [line({ pc: b + 1, bar: true }), formula(['e', String.raw`\text{distance} = ${inBytes ? `${addr(t)} - ${addr(b + 1)}` : `(${addr(t)} - ${addr(b + 1)}) / ${d.size}`} = \now{${say}}`])])
    c.step(`The jump: PC = ${addr(t)}`, `The machine adds the distance to PC${inBytes ? '' : `, after multiplying it by ${d.size}`}. Measured from the branch itself, the result would be one instruction off.`, [line({ pc: t, hit: true, bar: true }), formula(['e', String.raw`\text{PC} = ${addr(b + 1)} ${say < 0 ? '-' : '+'} ${inBytes ? Math.abs(say) : `${Math.abs(say)} \\times ${d.size}`} = \now{${addr(t)}}`])], { result: `Offset ${minus(say)} ${input.unit}` })
    return c.done()
  },
})
