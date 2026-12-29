/*
  The whole computer: the processor with its parts, the memory with its first
  words, the buses between them and a screen. Eight rows of memory, m0 to m7.
*/
import type { BoardPart, BoardWire, Drawing } from '../picture.ts'

export const ROWS = 8
/** The registers that stand in the picture. */
export const SHOWN = [1, 2, 3, 4]

const parts = (at: Record<string, BoardPart['at']>): BoardPart[] => {
  const all: (Omit<BoardPart, 'at'> & { id: string })[] = [
    { id: 'cpu', shape: 'group', name: 'Processor (CPU)' },
    { id: 'memory', shape: 'group', name: 'Memory', hue: 'memory' },
    { id: 'regs', shape: 'group', name: 'Registers', hue: 'register' },
    { id: 'pc', shape: 'reg', name: 'PC', hue: 'register' },
    { id: 'inc', shape: 'box', name: '+1', hue: 'alu' },
    { id: 'mar', shape: 'reg', name: 'MAR', hue: 'register' },
    { id: 'mdr', shape: 'box', name: 'MDR', hue: 'register' },
    { id: 'ir', shape: 'box', name: 'IR', hue: 'register' },
    { id: 'ctl', shape: 'box', name: 'Control unit', hue: 'control' },
    { id: 'alu', shape: 'alu', name: 'ALU', hue: 'alu' },
    { id: 'join', shape: 'dot' },
    { id: 'screen', shape: 'reg', name: 'Screen', hue: 'io' },
    ...SHOWN.map((r) => ({ id: `r${r}`, shape: 'reg' as const, name: `R${r}`, hue: 'register' as const })),
    ...Array.from({ length: ROWS }, (_, i) => ({ id: `m${i}`, shape: 'reg' as const, name: String(i), hue: 'memory' as const })),
  ]
  return all.map((p) => ({ ...p, at: at[p.id] }))
}
const rows = (f: (i: number) => BoardPart['at'], n: number, id: (i: number) => string) => Object.fromEntries(Array.from({ length: n }, (_, i) => [id(i), f(i)]))
const WIRES: Omit<BoardWire, 'pts'>[] = [
  { id: 'pc-mar', arrow: 'end' },
  { id: 'pc-inc', arrow: 'end' },
  { id: 'inc-pc', arrow: 'end' },
  { id: 'ir-pc', arrow: 'end' },
  { id: 'ir-mar', arrow: 'end' },
  { id: 'address', arrow: 'end', bus: true, name: 'address' },
  { id: 'data', arrow: 'both', bus: true, name: 'data' },
  { id: 'command', arrow: 'end', name: 'read/write' },
  { id: 'data-screen', arrow: 'end' },
  { id: 'mdr-ir', arrow: 'end' },
  { id: 'mdr-regs', arrow: 'both' },
  { id: 'ir-ctl', arrow: 'end' },
  { id: 'regs-alu-a', arrow: 'end' },
  { id: 'regs-alu-b', arrow: 'end' },
  { id: 'alu-regs', arrow: 'end' },
]
const wires = (at: Record<string, Omit<BoardWire, 'id'>>): BoardWire[] => WIRES.map((w) => ({ ...w, ...at[w.id] }))

export const WIDE: Drawing = {
  cols: 64, rows: 33,
  parts: parts({
    cpu: [0.2, 0.2, 41, 32.6], memory: [48.6, 0.2, 15.2, 26.8], regs: [22.6, 17, 9, 14.6],
    pc: [3.4, 4, 10, 3], inc: [5.4, 9.2, 6, 2.6], mar: [28, 4, 11, 3], mdr: [28, 11, 11, 4], ir: [2, 15, 15.5, 4.2], ctl: [2, 23, 15.5, 4.2], alu: [34.4, 19.4, 5.2, 10.4],
    join: [47, 12.5, 1, 1], screen: [48.6, 28.6, 15.2, 3.4],
    ...rows((i) => [23.4, 19.2 + i * 3.05, 7.4, 2.75], 4, (i) => `r${SHOWN[i]}`),
    ...rows((i) => [49.4, 2.4 + i * 3.02, 13.6, 2.75], ROWS, (i) => `m${i}`),
  }),
  wires: wires({
    'pc-mar': { pts: [[13.4, 5], [28, 5]] },
    'pc-inc': { pts: [[7, 7], [7, 9.2]] },
    'inc-pc': { pts: [[10, 9.2], [10, 7]] },
    'ir-pc': { pts: [[2, 17], [1.3, 17], [1.3, 5.5], [3.4, 5.5]] },
    'ir-mar': { pts: [[17.5, 18], [20.4, 18], [20.4, 6.2], [28, 6.2]] },
    address: { pts: [[39, 5.5], [48.6, 5.5]], nameAt: [44.8, 3.9] },
    data: { pts: [[48.6, 13], [39, 13]], nameAt: [44.8, 11.4] },
    command: { pts: [[17.5, 25.6], [20.2, 25.6], [20.2, 32.1], [43.2, 32.1], [43.2, 22], [48.6, 22]], nameAt: [44.5, 20.6] },
    'data-screen': { pts: [[47.5, 13], [47.5, 30.3], [48.6, 30.3]] },
    'mdr-ir': { pts: [[28, 13], [9.7, 13], [9.7, 15]] },
    'mdr-regs': { pts: [[30, 15], [30, 17]] },
    'ir-ctl': { pts: [[9.7, 19.2], [9.7, 23]] },
    'regs-alu-a': { pts: [[31.6, 21.4], [34.4, 21.4]] },
    'regs-alu-b': { pts: [[31.6, 27.8], [34.4, 27.8]] },
    'alu-regs': { pts: [[39.6, 24.6], [40.4, 24.6], [40.4, 16], [25, 16], [25, 17]] },
  }),
}

export const NARROW: Drawing = {
  cols: 32.6, rows: 63.6,
  parts: parts({
    cpu: [0.2, 0.2, 32.2, 40.4], memory: [0.2, 46.4, 32.2, 13.6], regs: [1.2, 25.4, 10.6, 14.4],
    pc: [2.2, 3.2, 8.6, 3], inc: [3.4, 8.2, 6, 2.6], mar: [19, 3.2, 10.6, 3], mdr: [16.2, 9.2, 13.4, 4], ir: [2.2, 13.6, 13, 4.2], ctl: [2.2, 19.6, 13, 4], alu: [16, 27.4, 5.6, 10.4],
    join: [23.1, 44.9, 1, 1], screen: [0.2, 60.6, 15.6, 3],
    ...rows((i) => [2.2, 27.4 + i * 3.02, 8.6, 2.75], 4, (i) => `r${SHOWN[i]}`),
    ...rows((i) => [1 + Math.floor(i / 4) * 15.6, 48.4 + (i % 4) * 2.85, 15, 2.6], ROWS, (i) => `m${i}`),
  }),
  wires: wires({
    'pc-mar': { pts: [[10.8, 4.2], [19, 4.2]] },
    'pc-inc': { pts: [[5, 6.2], [5, 8.2]] },
    'inc-pc': { pts: [[8, 8.2], [8, 6.2]] },
    'ir-pc': { pts: [[2.2, 15.6], [1.2, 15.6], [1.2, 4.7], [2.2, 4.7]] },
    'ir-mar': { pts: [[13, 13.6], [13, 5.6], [19, 5.6]] },
    address: { pts: [[29.6, 4.7], [31.4, 4.7], [31.4, 46.4]], nameAt: [28, 43.6] },
    data: { pts: [[23.6, 46.4], [23.6, 13.2]], nameAt: [21.2, 43.6] },
    command: { pts: [[15.2, 21.6], [18.6, 21.6], [18.6, 25.6], [14, 25.6], [14, 46.4]], nameAt: [8.6, 43.6] },
    'data-screen': { pts: [[23.6, 45.4], [32.4, 45.4], [32.4, 62.1], [15.8, 62.1]] },
    'mdr-ir': { pts: [[16.2, 11.4], [9, 11.4], [9, 13.6]] },
    'mdr-regs': { pts: [[20.6, 13.2], [20.6, 24.2], [4, 24.2], [4, 25.4]] },
    'ir-ctl': { pts: [[8.7, 17.8], [8.7, 19.6]] },
    'regs-alu-a': { pts: [[11.8, 29.4], [16, 29.4]] },
    'regs-alu-b': { pts: [[11.8, 35.8], [16, 35.8]] },
    'alu-regs': { pts: [[21.6, 32.6], [22.4, 32.6], [22.4, 39.2], [11.8, 39.2]] },
  }),
}
