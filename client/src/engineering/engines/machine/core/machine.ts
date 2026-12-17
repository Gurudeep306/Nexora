/*
  The toy machine (ENGINES.md §11): a deliberately tiny computer for learners
  who have never programmed. It is a model, and says so: it teaches what a
  processor and memory do, not any real processor's instruction set.

  - 16 memory cells, each holding one byte: a whole number from 0 to 255.
  - The working number: the one number the machine is holding (0 to 255).
  - The place it is on: the cell whose instruction runs next (0 to 15).

  An instruction is a number in a cell, like everything else: 16 × what to
  do + which cell. So 62 is 3 × 16 + 14, "add cell 14". A cell from 128 up
  holds no instruction; landing on one stops the machine.

    0 stop                 stop
    1 load c               the working number becomes cell c's number
    2 store c              cell c's number becomes the working number
    3 add c                add cell c's number to the working number
    4 subtract c           take cell c's number away from the working number
    5 jump c               go to cell c next
    6 ifzero c             go to cell c next if the working number is 0
    7 print                show the working number

  Numbers wrap like a byte: 250 + 10 is 4, and 3 − 5 is 254 (`wrapped` says
  so). After cell 15 comes cell 0. Pure: no time, no randomness, no I/O, so
  the same program always does exactly the same steps.
*/

export const CELLS = 16
export const BYTE = 256

export const OPS = ['stop', 'load', 'store', 'add', 'subtract', 'jump', 'ifzero', 'print'] as const
export type Op = (typeof OPS)[number]

/** Instructions that use their cell number (stop and print ignore it). */
export const USES_CELL: ReadonlySet<Op> = new Set(['load', 'store', 'add', 'subtract', 'jump', 'ifzero'])

export interface Instruction {
  op: Op
  cell: number
}

/** What a cell's number means as an instruction, or null when it is not one (128 and up). */
export function decode(value: number): Instruction | null {
  const op = Math.floor(value / CELLS)
  if (!Number.isInteger(value) || value < 0 || value >= BYTE || op >= OPS.length) return null
  return { op: OPS[op], cell: value % CELLS }
}

/** The number that stands for an instruction. */
export function encode(op: Op, cell = 0): number {
  const i = OPS.indexOf(op)
  if (i < 0) throw new RangeError(`toy machine: no instruction "${op}"`)
  if (!Number.isInteger(cell) || cell < 0 || cell >= CELLS) throw new RangeError(`toy machine: cell ${cell} is not 0 to 15`)
  return i * CELLS + cell
}

/** Writes a program the way a person reads it: ['load 13', 'add 14', 'print', 'stop']. */
export function assemble(lines: readonly string[]): number[] {
  return lines.map((line) => {
    const words = line.trim().split(/\s+/)
    const last = words[words.length - 1]
    if (/^\d+$/.test(last) && words.length === 1) return checkByte(Number(last))
    const hasCell = /^\d+$/.test(last)
    const op = (hasCell ? words.slice(0, -1) : words).join(' ') as Op
    return encode(op, hasCell ? Number(last) : 0)
  })
}

/** A program text a learner wrote has a line that is neither an instruction nor a number 0 to 255 (`line` counts from 1), or too many cells. */
export class ProgramError extends Error {
  readonly line: number
  constructor(line: number, message: string) {
    super(message)
    this.line = line
  }
}

/**
 * Reads a program as a learner writes it: one cell per line from cell 0, an
 * instruction ("load 13") or a plain number ("9"). Blank lines and anything
 * after "#" are notes, not cells. At most 16 cells; the rest stay 0.
 */
export function readProgram(text: string): number[] {
  const cells: number[] = []
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/#.*/, '').trim()
    if (!line) return
    if (cells.length === CELLS) throw new ProgramError(i + 1, `toy machine: more than ${CELLS} cells`)
    const words = line.toLowerCase().split(/\s+/)
    if (USES_CELL.has(words[0] as Op) && words.length !== 2) throw new ProgramError(i + 1, `toy machine: "${words[0]}" needs one cell number`)
    try {
      cells.push(assemble([words.join(' ')])[0])
    } catch (e) {
      throw new ProgramError(i + 1, (e as Error).message)
    }
  })
  return cells
}

export function checkByte(v: number): number {
  if (!Number.isInteger(v) || v < 0 || v >= BYTE) throw new RangeError(`toy machine: ${v} is not a whole number from 0 to 255`)
  return v
}

/** A number kept to one byte, and whether it had to wrap. */
export function wrap(n: number): { value: number; wrapped: boolean } {
  const value = ((n % BYTE) + BYTE) % BYTE
  return { value, wrapped: value !== n }
}

export interface MachineState {
  cells: number[]
  /** the working number */
  acc: number
  /** the cell whose instruction runs next */
  pc: number
  /** numbers shown by print, in order */
  shown: number[]
  /** why it stopped, once it has */
  halted: null | 'stop' | 'limit' | 'not-an-instruction'
  /** instructions run so far */
  count: number
}

export function machineState(cells: readonly number[] = []): MachineState {
  if (cells.length > CELLS) throw new RangeError(`toy machine: ${cells.length} numbers do not fit in ${CELLS} cells`)
  const all = Array.from({ length: CELLS }, (_, i) => checkByte(cells[i] ?? 0))
  return { cells: all, acc: 0, pc: 0, shown: [], halted: null, count: 0 }
}

/** What one instruction did: values only. */
export interface Tick {
  pc: number
  value: number
  op: Op | null
  cell: number
  read: { cell: number; value: number }[]
  /** what changed: a cell, or the working number ('acc') */
  wrote: { at: number | 'acc'; from: number; to: number }[]
  wrapped: boolean
  printed: number | null
  next: number
  halted: MachineState['halted']
}

/** Runs the instruction the machine is on, changing the state. */
export function tick(s: MachineState): Tick {
  const pc = s.pc
  const value = s.cells[pc]
  const ins = decode(value)
  const read: Tick['read'] = []
  const wrote: Tick['wrote'] = []
  let wrapped = false
  let printed: number | null = null
  let next = (pc + 1) % CELLS
  s.count += 1
  const setAcc = (n: number) => {
    const w = wrap(n)
    wrapped = w.wrapped
    if (w.value !== s.acc) wrote.push({ at: 'acc', from: s.acc, to: w.value })
    s.acc = w.value
  }
  const get = (c: number) => {
    read.push({ cell: c, value: s.cells[c] })
    return s.cells[c]
  }
  if (!ins) {
    s.halted = 'not-an-instruction'
    next = pc
  } else {
    switch (ins.op) {
      case 'stop':
        s.halted = 'stop'
        next = pc
        break
      case 'load':
        setAcc(get(ins.cell))
        break
      case 'store':
        if (s.cells[ins.cell] !== s.acc) wrote.push({ at: ins.cell, from: s.cells[ins.cell], to: s.acc })
        s.cells[ins.cell] = s.acc
        break
      case 'add':
        setAcc(s.acc + get(ins.cell))
        break
      case 'subtract':
        setAcc(s.acc - get(ins.cell))
        break
      case 'jump':
        next = ins.cell
        break
      case 'ifzero':
        if (s.acc === 0) next = ins.cell
        break
      case 'print':
        printed = s.acc
        s.shown.push(s.acc)
        break
    }
  }
  s.pc = next
  return { pc, value, op: ins?.op ?? null, cell: ins && USES_CELL.has(ins.op) ? ins.cell : -1, read, wrote, wrapped, printed, next, halted: s.halted }
}
