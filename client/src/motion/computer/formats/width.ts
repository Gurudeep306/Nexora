/* How wide is each field, and how much memory do instructions take? The numbers come from ../rules/fields.ts. */
import { view, type Control } from '../../compiler/view.ts'
import type { LinePanel, Tone } from '../../network/picture.ts'
import { computer } from '../picture.ts'
import { bitsFor, expand, lengths, stored } from '../rules/fields.ts'
import { commas, formula, plural, table, word, type Piece } from './common.ts'

/** A field: `of` names a number the reader can change (how many things it must tell apart), `bits` is given, `rest` takes what is left. */
interface Field { id: string; name: string; short?: string; of?: string; bits?: number; rest?: 'unsigned' | 'signed' | 'codes' | 'spare' }
interface Split {
  width: number
  sets: Record<string, { label: string; what: string; value: number; min: number; max: number; step?: number }>
  fields: Field[]
}

export const split = view<Split>({
  problems: (d) => (d.fields.filter((f) => f.rest).length === 1 ? [] : ['exactly one field takes the rest']),
  controls: (d) => Object.entries(d.sets).map(([key, s]): Control => ({ kind: 'number', key, label: s.label, min: s.min, max: s.max, value: s.value, step: s.step })),
  make: (d, input) => {
    const size = (f: Field) => f.bits ?? (f.of ? bitsFor(Number(input[f.of])) : 0)
    const left = d.width - d.fields.reduce((a, f) => a + size(f), 0)
    if (left < 1) throw new Error(`The fields need ${d.width - left} bits, but the instruction has only ${d.width}.`)
    const c = computer('The fields of an instruction')
    const known = new Set<string>()
    const show = (now?: Field) => {
      const pieces = d.fields.map((f): Piece => {
        const on = known.has(f.id)
        const bits = f.rest ? left : size(f)
        const tone: Tone | undefined = f === now ? 'now' : on ? (f.rest ? 'done' : 'seen') : undefined
        return { id: f.id, name: on ? `${f.name} ${bits}` : '', bits, tone }
      })
      // What is not decided yet stands at the end, without a border between fields.
      const parts = [...pieces.filter((p) => p.name), { id: 'open', name: '', bits: pieces.filter((p) => !p.name).reduce((a, p) => a + p.bits, 0) }]
      const all = known.size === d.fields.length ? pieces : parts
      const terms = d.fields.filter((f) => !f.rest).map((f) => (known.has(f.id) ? (f === now ? `\\now{${size(f)}}` : String(size(f))) : '?'))
      return [word('word', all), formula(['left', `${d.width} - ${terms.join(' - ')}${now?.rest ? ` = \\now{${left}}` : ''}`])]
    }
    c.step(`${d.width} bits to share out`, 'Everything the processor must know has to stand in these bits: what to do, and with what. Nothing is decided yet.', show())
    for (const f of d.fields.filter((x) => !x.rest)) {
      const again = known.size && d.fields.some((g) => g !== f && g.of && g.of === f.of && known.has(g.id))
      known.add(f.id)
      const bits = size(f)
      if (!f.of) {
        c.step(`${f.name}: ${plural(bits, 'bit')}, as given`, 'The question fixes this width. So there is nothing to work out, only to subtract.', show(f))
        continue
      }
      const n = Number(input[f.of])
      const { what } = d.sets[f.of]
      const why = again ? `One more ${f.name} is named, and it can be any of the same ${n}. So it needs the same ${bits} bits again.`
        : `${bits ? `${bits - 1} bits give only ${2 ** (bits - 1)} codes, too few for ${n}. ` : ''}${bits} bits give ${2 ** bits}. ${2 ** bits > n ? `${plural(2 ** bits - n, 'code')} stay${2 ** bits - n === 1 ? 's' : ''} unused, and nobody else can have them.` : 'Not one code is left over.'}`
      c.step(again ? `${f.name}: ${bits} bits again` : `${n} ${what} need ${plural(bits, 'bit')}`, why, show(f))
    }
    const rest = d.fields.find((f) => f.rest)!
    known.add(rest.id)
    const last = {
      unsigned: [`With ${left} bits an unsigned number goes from 0 to 2^${left} − 1.`, `${plural(left, 'bit')}, largest number ${commas(2 ** left - 1)}`],
      signed: [`In two's complement one half of the codes is for negative numbers: from −2^${left - 1} to 2^${left - 1} − 1.`, `${plural(left, 'bit')}, from −${commas(2 ** (left - 1))} to ${commas(2 ** (left - 1) - 1)}`],
      codes: [`${left} bits make 2^${left} different codes, so there can be that many operations.`, `${plural(left, 'bit')}, ${commas(2 ** left)} operations`],
      spare: ['Nobody needs them in this format. They stay empty, because every instruction shall have the same length.', plural(left, 'unused bit')],
    }[rest.rest!]
    c.step(`${rest.name}: ${plural(left, 'bit')} left`, last[0], show(rest), { result: last[1] })
    return c.done()
  },
})

interface Packed { bits: number; count: number; unit: number }
/** Instructions of an odd length laid into bytes or words. */
export const packed = view<Packed>({
  controls: (d) => [
    { kind: 'number', key: 'bits', label: 'Bits of one instruction', min: 9, max: 48, value: d.bits },
    { kind: 'number', key: 'count', label: 'Instructions', min: 10, max: 500, step: 10, value: d.count },
    { kind: 'choice', key: 'unit', label: 'Each one begins at', options: [['8', 'a byte'], ['32', 'a word of 4 bytes']], value: String(d.unit) },
  ],
  make: (_, input) => {
    const [bits, count, unit] = [Number(input.bits), Number(input.count), Number(input.unit)]
    const one = stored(bits, unit)
    const what = unit === 8 ? 'byte' : 'word'
    const max = one * 3
    const c = computer('Instructions in memory')
    const ticks = Array.from({ length: max / unit + 1 }, (_, i) => ({ at: i * unit, label: String((i * unit) / 8) }))
    const line = (tight: number, laid: number, now: string): LinePanel => ({
      id: 'mem', kind: 'line', max, ticks,
      rows: [
        { id: 'tight', name: 'back to back', bars: Array.from({ length: tight }, (_, i) => ({ id: `t${i}`, from: i * bits, to: (i + 1) * bits, label: `I${i + 1}`, tone: now === `t${i}` ? 'now' as Tone : now === 'bad' && i ? 'bad' as Tone : 'seen' as Tone })) },
        { id: 'laid', name: `from ${what} to ${what}`, bars: Array.from({ length: laid }, (_, i) => [
          { id: `l${i}`, from: i * one, to: i * one + bits, label: `I${i + 1}`, tone: now === `l${i}` ? 'now' as Tone : 'done' as Tone },
          ...(one > bits ? [{ id: `w${i}`, from: i * one + bits, to: (i + 1) * one, label: 'empty', tag: '', tone: 'gone' as Tone }] : []),
        ]).flat() },
      ],
    })
    const sum = (n: number) => formula(...[String.raw`\lceil ${bits} / ${unit} \rceil \times ${unit / 8} = \now{${one / 8}}\ \text{bytes}`, `${count} \\times ${one / 8} = \\now{${commas((count * one) / 8)}}`].slice(0, n))
    c.step(`One instruction has ${bits} bits`, `The numbers under the line are addresses, and an address names a whole byte. ${bits % 8 ? `${bits} bits end in the middle of byte ${Math.floor(bits / 8)}.` : `${bits} bits fill ${bits / 8} bytes exactly.`}`, [line(1, 0, 't0'), sum(0)])
    if (one > bits) c.step('The next one would begin in the middle', `Laid back to back, I2 begins at bit ${bits}. No address points there, so PC could never hold the place of I2.`, [line(3, 0, 'bad'), sum(0)])
    else c.step('The next one begins at an address', `${bits} divides by ${unit}, so every instruction begins where an address points. Nothing is wasted.`, [line(3, 0, 't1'), sum(0)])
    c.step(`So one takes ${one / 8} bytes`, one > bits ? `The instruction is rounded up to whole ${what}s. ${one - bits} bits behind it stay empty, once for every instruction.` : `It is a whole number of ${what}s already, so nothing has to be added.`, [line(3, 1, 'l0'), sum(1)])
    c.step(`${count} of them`, `Round up first, for one instruction, then multiply. ${one > bits ? `Multiplying first would give ${commas(Math.ceil((bits * count) / 8))} bytes, as if they were packed back to back.` : 'Here both orders give the same.'}`, [line(3, 3, 'l2'), sum(2)], { result: `${commas((count * one) / 8)} bytes` })
    return c.done()
  },
})

interface Named { name: string; fields: { name: string; bits: number }[]; used?: number; min?: number; max?: number }
interface Grown { width: number; kinds: Named[] }
const operands = (k: Named) => k.fields.reduce((a, f) => a + f.bits, 0)

/** Expanding opcodes: the codes that one kind leaves free open into its operand bits for the next. */
export const grow = view<Grown>({
  controls: (d) => d.kinds.flatMap((k, i): Control[] => (k.used === undefined ? [] : [{ kind: 'number', key: `k${i}`, label: `${k.name}`, min: k.min ?? 0, max: k.max ?? k.used, value: k.used }])),
  make: (d, input) => {
    const asked = d.kinds.findIndex((k) => k.used === undefined)
    const kinds = d.kinds.map((k, i) => ({ operands: operands(k), used: k.used === undefined ? 0 : Number(input[`k${i}`]) }))
    const first = expand(d.width, kinds)
    if (asked >= 0) kinds[asked].used = first[asked].open
    const levels = expand(d.width, kinds)
    const whole = 2 ** levels.at(-1)!.opcode
    const c = computer('Opcodes that grow')
    const code = (n: number, bits: number) => n.toString(2).padStart(bits, '0')
    const space = (n: number): LinePanel => ({
      id: 'space', kind: 'line', max: whole,
      rows: levels.map((l, i) => ({
        id: `s${i}`, name: d.kinds[i].name,
        bars: i > n ? [] : [
          ...(l.used ? [{ id: 'used', from: l.from, to: l.to, label: `${l.used} used`, tag: l.to - l.from > whole * 0.08 ? String(l.used) : '', tone: (i === n ? 'now' : 'done') as Tone }] : []),
          ...(l.left ? [{ id: 'left', from: l.to, to: whole, label: `${l.left} free`, tag: whole - l.to > whole * 0.08 ? String(l.left) : '', tone: 'seen' as Tone }] : []),
        ],
      })),
    })
    const shape = (i: number) => {
      const l = levels[i]
      // The first code this kind can use: where the kinds before it ended.
      const at = Math.floor(l.from / 2 ** (levels.at(-1)!.opcode - l.opcode))
      return word('shape', [{ id: 'op', name: `opcode ${l.opcode}`, bits: l.opcode, code: code(at, l.opcode), tone: 'now' }, ...d.kinds[i].fields.map((f, k): Piece => ({ id: `f${k}`, name: `${f.name} ${f.bits}`, bits: f.bits }))], { wrap: 8 })
    }
    const rows = (n: number) => levels.slice(0, n + 1).map((l, i) => ({ id: `r${i}`, cells: [d.kinds[i].name, String(l.open), String(l.used), String(l.left)], tone: (i === n ? 'now' : undefined) as Tone | undefined }))
    levels.forEach((l, i) => {
      const { name } = d.kinds[i]
      const freed = i ? l.opcode - levels[i - 1].opcode : 0
      const before = i ? levels[i - 1].left : 0
      const why = !i ? `Its operands take ${l.operands} of the ${d.width} bits. So ${l.opcode} bits are left for the opcode, and they make ${l.open} codes.`
        : freed ? `${plural(before, 'code')} of ${levels[i - 1].opcode} bits were left. This kind needs ${freed} operand bits fewer, so each of them opens into 2^${freed} = ${2 ** freed} longer codes.`
        : `Its operands take the same ${l.operands} bits. So it shares the codes that were left, and nothing opens.`
      c.step(`${name}: ${plural(l.open, 'code')} to give`, why, [shape(i), space(i), table(['Kind', 'open', 'used', 'left'], rows(i))], { result: i ? (freed ? `${before} × ${2 ** freed} = ${l.open} open, ${l.used} used, ${l.left} left` : `${l.open} open, ${l.used} used, ${l.left} left`) : `2^${l.opcode} = ${l.open} open, ${l.used} used, ${l.left} left` })
    })
    const end = levels.at(-1)!
    c.step(asked >= 0 ? `At most ${levels[asked].open} of the kind “${d.kinds[asked].name}”` : end.left ? `${plural(end.left, 'code')} stay free` : 'Every code is given away', 'Each row uses only what the row above it has left. That is why no two instructions can be mixed up: a taken code never opens.', [shape(levels.length - 1), space(levels.length - 1), table(['Kind', 'open', 'used', 'left'], rows(levels.length - 1))], { result: asked >= 0 ? `The answer: ${levels[asked].open}` : `${end.left} left` })
    return c.done()
  },
})

interface Compared { kinds: Named[] }
/** The same instructions with one opcode length and with opcodes that grow. */
export const compared = view<Compared>({
  controls: (d) => d.kinds.map((k, i): Control => ({ kind: 'number', key: `k${i}`, label: k.name, min: k.min ?? 1, max: k.max ?? 64, value: k.used ?? 1 })),
  make: (d, input) => {
    const kinds = d.kinds.map((k, i) => ({ operands: operands(k), used: Number(input[`k${i}`]) }))
    const { fixed, opcode, growing } = lengths(kinds)
    const levels = expand(growing, kinds)
    const c = computer('One length, or opcodes that grow')
    const line = (mode: 'fixed' | 'growing', upTo: number): LinePanel => ({
      id: 'bits', kind: 'line', max: Math.max(fixed, growing), ticks: [{ at: 0, label: '0' }, { at: growing, label: String(growing) }, ...(fixed > growing ? [{ at: fixed, label: String(fixed) }] : [])],
      rows: d.kinds.map((k, i) => {
        const [op, all] = mode === 'fixed' ? [opcode, fixed] : [levels[i].opcode, growing]
        const spare = all - op - kinds[i].operands
        return {
          id: `k${i}`, name: k.name,
          bars: i > upTo ? [] : [
            { id: 'op', from: 0, to: op, label: `opcode ${op}`, tag: String(op), tone: 'now' as Tone },
            ...(kinds[i].operands ? [{ id: 'arg', from: op, to: op + kinds[i].operands, label: `operands ${kinds[i].operands}`, tag: String(kinds[i].operands), tone: 'done' as Tone }] : []),
            ...(spare > 0 ? [{ id: 'spare', from: op + kinds[i].operands, to: all, label: `unused ${spare}`, tag: '', tone: 'gone' as Tone }] : []),
          ],
        }
      }),
    })
    const total = kinds.reduce((a, k) => a + k.used, 0)
    c.step('One opcode length for all', `${total} instructions in all need ${opcode} bits. The kind with the most operand bits decides how long every instruction is.`, [line('fixed', 0)], { result: `${opcode} + ${kinds[0].operands} = ${fixed} bits each` })
    c.step('The short kinds waste bits', 'They have fewer operands but the same length. The dashed part of each row is carried through memory and never read.', [line('fixed', d.kinds.length - 1)], { result: `${fixed} bits each` })
    c.step('Now the opcode may grow', 'Where operands need less room, the opcode takes the bits that became free. The kinds that are packed tightest get the shortest codes.', [line('growing', d.kinds.length - 1)], { result: `${growing} bits each` })
    c.step(fixed > growing ? `${plural(fixed - growing, 'bit')} saved in every instruction` : 'Nothing is saved here', `The price: the decoder must look at ${levels[0].opcode} bits first, and only then knows whether to look at ${levels.at(-1)!.opcode}. Machines that want quick decoding keep one length.`, [line('growing', d.kinds.length - 1)], { result: `${fixed} bits against ${growing}` })
    return c.done()
  },
})
