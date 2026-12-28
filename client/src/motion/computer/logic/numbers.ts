/* Bits that are read as a number, and how many things n bits can name. */
import { view } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type Tone } from '../picture.ts'

/* ------------------------------------------------ switches as a number */

const eight = (n: number): Drawing => {
  const w = 23.6 / Math.max(n, 6)
  const left = (23.6 - w * n) / 2
  const x = (i: number) => left + w * i + (w - 2.5) / 2
  return {
    cols: 23.6, rows: 10.4,
    parts: [
      ...Array.from({ length: n }, (_, i) => ({ id: `w${i}`, shape: 'text' as const, at: [x(i) - 0.2, 0, 2.9, 1.8] as [number, number, number, number], name: String(2 ** (n - 1 - i)) })),
      ...Array.from({ length: n }, (_, i) => ({ id: `b${i}`, shape: 'switch' as const, at: [x(i), 2, 2.5, 2.8] as [number, number, number, number] })),
      { id: 'sum', shape: 'reg', name: 'Read as a number', at: [2.6, 7, 18.4, 3], hue: 'register' },
    ],
    wires: [],
  }
}
export const switches = view<{ start: string }>({
  controls: (d) => [...d.start].map((b, i) => ({ kind: 'tap' as const, key: `b${i}`, label: `Switch ${2 ** (d.start.length - 1 - i)}`, options: ['0', '1'], value: b })),
  make: (d, input) => {
    const n = d.start.length
    const bits = [...d.start].map((b, i) => input[`b${i}`] ?? b)
    const wide = eight(n)
    const taps = Object.fromEntries(bits.map((b, i) => [`b${i}`, { set: { key: `b${i}`, value: b === '1' ? '0' : '1' }, label: `The switch worth ${2 ** (n - 1 - i)} is ${b}. Tap to change it.` }]))
    const worth = bits.flatMap((b, i) => (b === '1' ? [2 ** (n - 1 - i)] : []))
    const total = worth.reduce((a, b) => a + b, 0)
    const c = computer('A row of switches')
    const show = (tones: Record<string, Tone>, sum: string, tex: string): Panel[] => [
      { id: 's', kind: 'board', wide, taps, tones, values: { ...Object.fromEntries(bits.map((b, i) => [`b${i}`, b])), sum } } satisfies BoardPanel,
      { id: 'f', kind: 'formula', lines: [{ id: 'l', tex }] },
    ]
    c.step(bits.join(''), `These are ${n} separate switches, nothing more. We give each place a worth: 1 at the right end, and twice as much with every step to the left.`, show({}, '', '\\text{worth} = 2^{\\text{place}}'))
    const on = Object.fromEntries(bits.flatMap((b, i) => (b === '1' ? [[`w${i}`, 'seen' as Tone]] : [])))
    c.step(worth.length ? 'Take the places that are 1' : 'No place is 1', worth.length ? 'A switch at 1 counts with its worth. A switch at 0 counts nothing.' : 'Every switch stands at 0, so nothing is counted.', show(on, '', worth.length ? worth.join('+') : '0'))
    c.step(`The switches say ${total}`, `The switches do not know this. It is our way of reading them, and it works because everybody uses the same one.`, show({ sum: 'now' }, String(total), `${worth.length > 1 ? `${worth.join('+')} = ` : ''}\\now{${total}}`), { result: `${bits.join('')} is ${total}` })
    return c.done()
  },
})

/* --------------------------------------------- how many names n bits give */

export const names = view<{ bits: number; /** What the codes name, in order; only the codes when left out. */ things?: string[]; most?: number }>({
  controls: (d) => [{ kind: 'number', key: 'n', label: 'Bits', min: 1, max: d.most ?? 4, value: d.bits }],
  make: (d, input) => {
    const n = Number(input.n)
    const c = computer('Every bit doubles the list')
    const name = (v: number) => (d.things ? d.things[v] ?? 'free' : undefined)
    const list = (k: number): Panel => ({
      id: 'l', kind: 'bits', rows: Array.from({ length: 2 ** k }, (_, v) => ({ id: `r${v}`, name: name(v), cells: Array.from({ length: k }, (_, i) => ({ id: `r${v}.p${k - 1 - i}`, v: String((v >> (k - 1 - i)) & 1), tone: k > 1 && !i ? ('now' as const) : undefined })), shift: n - k })),
    })
    const count = (k: number): Panel => ({ id: 'f', kind: 'formula', lines: [{ id: 'c', tex: `${Array(k).fill('2').join(' \\cdot ')}${k > 1 ? ` = 2^{${k}}` : ''} = \\now{${2 ** k}}` }] })
    c.step('One bit: 2 codes', 'One switch has two positions, so it can tell two things apart. A third thing would need the same code as one of them.', [list(1), count(1)])
    for (let k = 2; k <= n; k++) c.step(`${k} bits: ${2 ** k} codes`, `Write the old list twice, one copy under the other. The new bit is 0 in the first copy and 1 in the second. So every code is different, and the list is twice as long.`, [list(k), count(k)], { result: `${2 ** k} codes, 0 to ${2 ** k - 1}` })
    return c.done()
  },
})
