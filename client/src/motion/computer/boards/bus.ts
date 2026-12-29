/*
  Data paths of N16 inside the processor. Both are narrow enough for a phone; on a wide page a table stands beside them.
  A bus is a chain of short wires between the places where something joins it, so a value can be seen going from any part to any other.
*/
import type { BoardPart, BoardWire, Drawing } from '../picture.ts'
import { part, wire } from '../alu/common.ts'

/** A straight bus along x, cut at the heights where parts join it. */
function chain(id: string, x: number, taps: Record<string, number>, from: number, to: number) {
  const at = [...new Set(Object.values(taps))].sort((a, b) => a - b)
  const ends = [from, ...at, to]
  const wires = ends.slice(1).map((y, i): BoardWire => wire(`${id}${i}`, [[x, ends[i]], [x, y]], { bus: true }))
  /** The pieces between two of its parts, in the order they are passed. */
  const between = (a: string, b: string): string[] => {
    const [i, j] = [at.indexOf(taps[a]), at.indexOf(taps[b])]
    return i < j ? Array.from({ length: j - i }, (_, k) => `${id}${i + 1 + k}`) : Array.from({ length: i - j }, (_, k) => `-${id}${i - k}`)
  }
  return { wires, between }
}
const REG = { hue: 'register' as const }
const rows = (n: number, x: number, y: number, w: number): BoardPart[] => Array.from({ length: n }, (_, i) => part(`r${i + 1}`, 'reg', [x, y + i * 3.05, w, 2.75], { name: `R${i + 1}`, ...REG }))

/* ----------------------------------------------------------- one bus */

const ONE = chain('bus', 15, { PC: 2.3, IR: 7.8, MAR: 9.4, MDR: 12.6, Y: 16.3, R: 20.6, ALU: 24.6, Z: 35.1 }, 0.6, 36.6)
export const ONE_BUS: Drawing = {
  cols: 32, rows: 37.2,
  parts: [
    part('PC', 'reg', [0, 0.8, 11.5, 3], { name: 'PC', ...REG }), part('IR', 'box', [0, 5.8, 11.5, 4], { name: 'IR', ...REG }),
    part('regs', 'group', [0, 12.4, 11.5, 15], { name: 'Registers', ...REG }), ...rows(4, 0.8, 14.7, 9.9),
    part('mem', 'box', [18, 0.2, 14, 4], { name: 'Memory', hue: 'memory' }),
    part('MAR', 'box', [18, 6.8, 6.6, 4], { name: 'MAR', ...REG }), part('MDR', 'box', [25.4, 6.8, 6.6, 4], { name: 'MDR', ...REG }),
    part('Y', 'reg', [18, 14.8, 9.6, 3], { name: 'Y', ...REG }), part('one', 'box', [29, 14.8, 3, 3], { name: '1' }),
    part('mux', 'mux', [21, 20, 11, 2.8], { dir: 'down', hue: 'control' }),
    part('alu', 'alu', [18, 26.4, 13, 5], { name: 'ALU', dir: 'down', hue: 'alu' }), part('Z', 'reg', [18, 33.6, 13, 3], { name: 'Z', ...REG }),
  ],
  wires: [
    ...ONE.wires,
    wire('s-PC', [[11.5, 2.3], [15, 2.3]]), wire('s-IR', [[11.5, 7.8], [15, 7.8]]), wire('s-R', [[11.5, 20.6], [15, 20.6]]),
    wire('s-MAR', [[18, 9.4], [15, 9.4]]), wire('s-MDR', [[28.7, 10.8], [28.7, 12.6], [15, 12.6]]), wire('s-Y', [[18, 16.3], [15, 16.3]]),
    wire('s-ALU', [[21.2, 26.4], [21.2, 24.6], [15, 24.6]]), wire('s-Z', [[18, 35.1], [15, 35.1]]),
    wire('mar-mem', [[21.3, 6.8], [21.3, 4.2]], { arrow: 'end' }), wire('mem-mdr', [[28.7, 4.2], [28.7, 6.8]], { arrow: 'both' }),
    wire('y-mux', [[24, 17.8], [24, 20]], { arrow: 'end' }), wire('one-mux', [[30.5, 17.8], [30.5, 20]], { arrow: 'end' }), wire('mux-alu', [[26.5, 22.8], [26.5, 26.4]], { arrow: 'end' }),
    wire('alu-z', [[24.5, 31.4], [24.5, 33.6]], { arrow: 'end' }),
  ],
}
/** The way a value takes over the one bus. */
export const oneWay = (from: string, to: string) => [`s-${from}`, ...ONE.between(from, to), `-s-${to}`]

/* -------------------------------------------------------- three buses */

const A = chain('a', 25, { PC: 3, R: 9.4, ALU: 22 }, 2, 23)
const B = chain('b', 30, { PC: 4, R: 13.4, ALU: 26, IR: 31.3, MDR: 37.4 }, 2, 38.4)
const C = chain('c', 2, { PC: 3.5, R: 11.4, ALU: 24, IR: 31.3, MDR: 34.2, MAR: 37.4 }, 2, 38.4)
export const THREE_BUS: Drawing = {
  cols: 32, rows: 45,
  parts: [
    part('cn', 'text', [0.8, 0, 2.4, 1.6], { name: 'C' }), part('an', 'text', [23.8, 0, 2.4, 1.6], { name: 'A' }), part('bn', 'text', [28.8, 0, 2.4, 1.6], { name: 'B' }),
    part('PC', 'reg', [6, 2, 14, 3], { name: 'PC', ...REG }),
    part('regs', 'group', [6, 6.8, 14, 12], { name: 'Registers', ...REG }), ...rows(3, 6.8, 9.2, 12.4),
    part('alu', 'alu', [8, 20, 7, 8], { name: 'ALU', dir: 'left', hue: 'alu' }),
    part('IR', 'reg', [6, 29.8, 14, 3], { name: 'IR', ...REG }),
    part('MAR', 'box', [6, 35.4, 6.6, 4], { name: 'MAR', ...REG }), part('MDR', 'box', [13.4, 35.4, 6.6, 4], { name: 'MDR', ...REG }),
    part('mem', 'reg', [6, 41.6, 14, 3], { name: 'Memory', hue: 'memory' }),
  ],
  wires: [
    ...A.wires, ...B.wires, ...C.wires,
    wire('a-PC', [[20, 3], [25, 3]]), wire('b-PC', [[20, 4], [30, 4]]), wire('a-R', [[20, 9.4], [25, 9.4]]), wire('b-R', [[20, 13.4], [30, 13.4]]),
    wire('a-ALU', [[25, 22], [15, 22]], { arrow: 'end' }), wire('b-ALU', [[30, 26], [15, 26]], { arrow: 'end' }),
    wire('b-IR', [[20, 31.3], [30, 31.3]]), wire('b-MDR', [[20, 37.4], [30, 37.4]]),
    wire('c-ALU', [[8, 24], [2, 24]]),
    wire('c-PC', [[2, 3.5], [6, 3.5]], { arrow: 'end' }), wire('c-R', [[2, 11.4], [6, 11.4]], { arrow: 'end' }), wire('c-IR', [[2, 31.3], [6, 31.3]], { arrow: 'end' }),
    wire('c-MDR', [[2, 34.2], [16.7, 34.2], [16.7, 35.4]], { arrow: 'end' }), wire('c-MAR', [[2, 37.4], [6, 37.4]], { arrow: 'end' }),
    wire('mar-mem', [[9.3, 39.4], [9.3, 41.6]], { arrow: 'end' }), wire('mem-mdr', [[16.7, 41.6], [16.7, 39.4]], { arrow: 'both' }),
  ],
}
export const toAlu = (bus: 'A' | 'B', from: string) => (bus === 'A' ? [`a-${from}`, ...A.between(from, 'ALU'), 'a-ALU'] : [`b-${from}`, ...B.between(from, 'ALU'), 'b-ALU'])
export const fromAlu = (to: string) => ['c-ALU', ...C.between('ALU', to), `c-${to}`]
