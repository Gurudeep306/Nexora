/* Microinstructions with a bit for each signal, or with codes for groups of them. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type Tone } from '../picture.ts'
import { bars, choice, formula, part, plural, tap, wire } from '../alu/common.ts'
import { field } from '../rules/control.ts'

/** A field of n bits, a decoder, and a lamp for each code. */
function decoder(n: number, names: string[]): Drawing {
  const h = 3.4
  const H = names.length * h
  const y = (i: number) => H / 2 - (n * 4) / 2 + i * 4 + 0.5
  return {
    cols: 23.8, rows: H + 0.4,
    parts: [
      ...Array.from({ length: n }, (_, i) => part(`x${i}`, 'switch', [0.4, y(i), 3, 3], { name: `b${n - 1 - i}` })),
      part('dec', 'box', [6, 0.4, 4.6, H - 0.4], { name: 'Dec', hue: 'control' }),
      ...names.map((_, i) => part(`l${i}`, 'lamp', [13, 0.5 + i * h, 2.6, 2.6])),
      ...names.map((name, i) => part(`n${i}`, 'text', [16.2, 0.9 + i * h, 7.4, 1.8], { name })),
    ],
    wires: [
      ...Array.from({ length: n }, (_, i) => wire(`i${i}`, [[3.4, y(i) + 1.5], [6, y(i) + 1.5]])),
      ...names.map((_, i) => wire(`o${i}`, [[10.6, 1.8 + i * h], [13, 1.8 + i * h]])),
    ],
  }
}

export const coded: Views = {
  /** Two or three bits, and one of the lamps. */
  decode: view<{ names: string[]; code?: string; unused?: string; what?: string }>({
    controls: (d) => { const n = field(d.names.length, false); return Array.from({ length: n }, (_, i) => tap(`x${i}`, `b${n - 1 - i}`, d.code?.[i] ?? '0')) },
    make: (d, input) => {
      const n = field(d.names.length, false)
      const names = Array.from({ length: 2 ** n }, (_, i) => d.names[i] ?? d.unused ?? 'not used')
      const code = Array.from({ length: n }, (_, i) => input[`x${i}`]).join('')
      const k = parseInt(code, 2)
      const drawing = decoder(n, names)
      const taps = Object.fromEntries(Array.from({ length: n }, (_, i) => [`x${i}`, { set: { key: `x${i}`, value: code[i] === '1' ? '0' : '1' }, label: `Bit b${n - 1 - i} is ${code[i]}. Tap to change it.` }]))
      const b = (on: boolean): BoardPanel => ({ id: 'b', kind: 'board', wide: drawing, taps, bits: { ...Object.fromEntries([...code].map((v, i) => [`i${i}`, Number(v) as 0 | 1])), ...Object.fromEntries(names.map((_, i) => [`o${i}`, on ? (i === k ? 1 : 0) : 'x'])) }, values: { ...Object.fromEntries([...code].map((v, i) => [`x${i}`, v])), ...(on ? Object.fromEntries(names.map((_, i) => [`l${i}`, i === k ? '1' : '0'])) : {}) }, tones: on ? { [`o${k}`]: 'now', [`l${k}`]: 'now' } : { dec: 'now' } })
      const c = computer('A code and its decoder')
      c.step(`The code is ${code}`, `${plural(n, 'wire')} can carry ${2 ** n} different patterns. Tap a bit to change it.`, [b(false)])
      c.step(`Only “${names[k]}” is on`, `The decoder switches on the one line that belongs to ${code}. Two at the same time are impossible.`, [b(true)], { result: `${2 ** n} ${d.what ?? 'choices'} on ${plural(n, 'wire')}` })
      return c.done()
    },
  }),
  /** Groups fold into codes. */
  groups: view<{ tries: string[]; none?: boolean; ask?: false }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Signals in each group', tries: d.tries, max: 30 }, ...(d.ask === false ? [] : [choice('none', 'May a group be off?', [['0', 'no, always one is on'], ['1', 'yes, one code for “none”']], d.none ? '1' : '0')])],
    make: (d, input) => {
      const g = input.g.trim().split(/[\s,+]+/).map(Number)
      if (!g.length || g.length > 8 || g.some((x) => !(Number.isInteger(x) && x >= 1 && x <= 999))) throw new Error(`Write up to 8 numbers from 1 to 999: ${d.tries[0]}.`)
      const none = (input.none ?? (d.none ? '1' : '0')) === '1'
      const total = g.reduce((a, b) => a + b, 0)
      const f = g.map((x) => field(x, none))
      const sum = f.reduce((a, b) => a + b, 0)
      const c = computer('Groups fold into codes')
      const max = total
      const t = (k: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Group', 'Signals', none ? 'Codes, with “none”' : 'Codes', 'Bits'], rows: g.map((x, i) => ({ id: `g${i}`, cells: [String(i + 1), String(x), i <= k ? String(x + Number(none)) : '', i <= k ? String(f[i]) : ''], tone: i === k ? ('now' as Tone) : undefined })) })
      const start = (list: number[], i: number) => list.slice(0, i).reduce((a, b) => a + b, 0)
      const l = (k: number) => bars('l', max, [0, max], [
        { id: 'h', name: 'A bit each', bars: g.map((x, i) => ({ id: `h${i}`, from: start(g, i), to: start(g, i) + x, label: String(x), tag: '', tone: i === k ? ('now' as Tone) : undefined })) },
        { id: 'v', name: 'Coded', bars: f.flatMap((x, i) => (i <= k && x ? [{ id: `v${i}`, from: start(f, i), to: start(f, i) + x, label: String(x), tag: '', tone: i === k ? ('now' as Tone) : undefined }] : [])) },
      ])
      c.step(`${total} signals, ${total} bits`, `Each signal has a bit of its own. In a group only one signal is ever on, so most of these bits are 0 all the time.`, [l(-1), t(-1)])
      g.forEach((x, i) => c.step(`Group ${i + 1}: ${x} signals need ${plural(f[i], 'bit')}`, f[i] ? `2 to the power ${f[i]} is ${2 ** f[i]}, enough for ${x + Number(none)} codes${f[i] > 1 || x + Number(none) > 1 ? `; ${2 ** (f[i] - 1)} would be too few` : ''}.` : 'A signal that is always on needs no bit at all.', [l(i), t(i)]))
      c.step(`${sum} bits instead of ${total}`, `The fields add up: ${f.join(' + ')} = ${sum}. Behind each field a decoder makes the signals again.`, [l(g.length), t(g.length), formula(String.raw`${total} - ${sum} = \now{${total - sum}}\ \text{bits saved}`)], { result: `${plural(total - sum, 'bit')} saved in every word` })
      return c.done()
    },
  }),
  /** The same work with wide and with coded words. */
  price: view<{ steps: string[][]; groups: string[][]; /** The form it opens with. */ open?: 'mid' }>({
    controls: (d) => [choice('w', 'Word', [['wide', 'a bit for each'], ['mid', 'groups'], ['one', 'one code only']], d.open ?? 'wide')],
    make: (d, input) => {
      const all = d.groups.flat()
      const groups = input.w === 'wide' ? all.map((x) => [x]) : input.w === 'mid' ? d.groups : [all]
      const width = input.w === 'wide' ? all.length : groups.reduce((a, g) => a + field(g.length, true), 0)
      const out: { from: number; on: string[] }[] = []
      d.steps.forEach((s, i) => {
        const need = Math.max(...groups.map((g) => s.filter((x) => g.includes(x)).length))
        for (let k = 0; k < need; k++) out.push({ from: i, on: groups.map((g) => s.filter((x) => g.includes(x))[k]).filter(Boolean) })
      })
      const c = computer('Bits against steps')
      const t = (k: number): Panel => ({ id: 't', kind: 'table', cols: ['Word', 'Belongs to', 'Signals it switches on'], rows: out.map((o, i) => ({ id: `w${i}`, cells: i <= k ? [String(i + 1), `T${o.from + 1}`, o.on.join(', ')] : ['', '', ''], tone: i === k ? ('now' as Tone) : undefined })) })
      const name = { wide: 'A bit for each signal', mid: 'Groups with codes', one: 'One code for everything' }[input.w as 'wide']
      c.step(`${name}: ${plural(width, 'bit')}`, input.w === 'wide' ? 'Any signals can be on together.' : input.w === 'mid' ? 'From each group one signal can be on. Signals that are needed together stand in different groups.' : 'Only one signal can be on at a time.', [t(-1)])
      d.steps.forEach((s, i) => { const k = out.map((o) => o.from).lastIndexOf(i); const n = out.filter((o) => o.from === i).length; c.step(`T${i + 1} needs ${plural(n, 'word')}`, `It wants ${s.join(', ')}. ${n === 1 ? 'One word can say all of that.' : `They have to share a field, so they come one after the other.`}`, [t(k)]) })
      c.step(`${plural(out.length, 'word')} of ${plural(width, 'bit')}`, 'Fewer bits in a word can mean more words, and every word is a cycle.', [t(out.length), formula(String.raw`${out.length} \times ${width} = \now{${out.length * width}}\ \text{bits},\quad ${out.length}\ \text{cycles}`)], { result: `${plural(out.length, 'cycle')} for ${plural(d.steps.length, 'step')}` })
      return c.done()
    },
  }),
}
