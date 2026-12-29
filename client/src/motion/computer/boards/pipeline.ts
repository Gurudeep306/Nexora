/*
  The processor as a pipeline: the parts of the whole computer in the order an
  instruction meets them, with a register (a latch) between two neighbours.
*/
import type { BoardPart, BoardWire, Drawing, Hue } from '../picture.ts'

export const STAGES = ['IF', 'ID', 'EX', 'ME', 'WB'] as const
export const LATCHES = ['IF/ID', 'ID/EX', 'EX/ME', 'ME/WB'] as const
const UNIT: [name: string, hue: Hue][] = [['Code', 'memory'], ['Registers', 'register'], ['ALU', 'alu'], ['Data', 'memory'], ['Registers', 'register']]
const NAMES = ['Fetch', 'Decode', 'Execute', 'Memory', 'Write back']

/** A phone gets the stages under each other. */
export const WIDE: Drawing = (() => {
  const W = 9.4
  const GAP = 4.25
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  STAGES.forEach((s, i) => {
    const x = 0.2 + i * (W + GAP)
    parts.push({ id: `t${i}`, shape: 'text', at: [x, 0, W, 1.8], name: `${s} ${NAMES[i]}`, short: s })
    parts.push({ id: `s${i}`, shape: 'box', at: [x, 2.2, W, 4.4], name: UNIT[i][0], hue: UNIT[i][1] })
    if (i === 4) return
    parts.push({ id: `l${i}`, shape: 'box', at: [x + W + 1.4, 1.2, 1.4, 6.4], hue: 'register' })
    parts.push({ id: `v${i}`, shape: 'box', at: [x + W - 1.7, 8.2, 7.6, 4.2], name: LATCHES[i], hue: 'register' })
    wires.push({ id: `a${i}`, pts: [[x + W, 4.4], [x + W + 1.4, 4.4]], arrow: 'end' })
    wires.push({ id: `b${i}`, pts: [[x + W + 2.8, 4.4], [x + W + GAP, 4.4]], arrow: 'end' })
  })
  const x = (i: number) => 0.2 + i * (W + GAP)
  wires.push({ id: 'back', pts: [[x(4) + 5, 6.6], [x(4) + 5, 13.6], [x(1) + 4.2, 13.6], [x(1) + 4.2, 6.6]], arrow: 'end' })
  return { cols: 64.4, rows: 14.4, parts, wires }
})()

export const NARROW: Drawing = (() => {
  const H = 3.2
  const STEP = 5.6
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  STAGES.forEach((s, i) => {
    const y = i * STEP
    parts.push({ id: `t${i}`, shape: 'text', at: [0, y, 3, H], name: s })
    parts.push({ id: `s${i}`, shape: 'box', at: [3.4, y, 12.4, H], name: ['Code', 'Regs', 'ALU', 'Data', 'Regs'][i], hue: UNIT[i][1] })
    if (i === 4) return
    parts.push({ id: `l${i}`, shape: 'box', at: [3.4, y + H + 0.8, 12.4, 0.9], hue: 'register' })
    parts.push({ id: `v${i}`, shape: 'reg', at: [17.4, y + H - 0.2, 13, 2.8], name: LATCHES[i], hue: 'register' })
    wires.push({ id: `a${i}`, pts: [[9.6, y + H], [9.6, y + H + 0.8]] })
    wires.push({ id: `b${i}`, pts: [[9.6, y + H + 1.7], [9.6, y + STEP]], arrow: 'end' })
  })
  wires.push({ id: 'back', pts: [[15.8, 4 * STEP + 1.6], [31.4, 4 * STEP + 1.6], [31.4, STEP + 0.9], [15.8, STEP + 0.9]], arrow: 'end' })
  return { cols: 32, rows: 4 * STEP + H + 0.2, parts, wires }
})()
