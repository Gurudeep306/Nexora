/*
  The zoom from a laptop to a transistor: the addition that runs through its small stops. The reader's two numbers
  stand in a 64-bit adder; one of its bits is made of nine NAND gates; one of those of four transistors. What a stop
  shows is always worked out from the same two numbers. No drawing here.
*/
export const BITS = 64
/** The bit the zoom goes into, counted from 0. Its place is worth 16. */
export const DOOR_BIT = 4
export const PLACE = 2 ** DOOR_BIT
export const MOST = 9999

export type Bit = 0 | 1
export interface Sum { x: number; y: number }
export interface Column { a: Bit; b: Bit; carry: Bit; sum: Bit; out: Bit }

/** The nine NAND gates of one column, in the order the signals pass. Inputs are a, b, the carry c, or another gate. */
export const GATES = [
  ['g1', 'a', 'b'], ['g2', 'a', 'g1'], ['g3', 'b', 'g1'],
  ['g4', 'g2', 'g3'], ['g5', 'g4', 'c'], ['g6', 'g4', 'g5'],
  ['g7', 'c', 'g5'], ['g8', 'g6', 'g7'], ['g9', 'g1', 'g5'],
] as const
export const nand = (a: Bit, b: Bit): Bit => (a && b ? 0 : 1)

/** Every wire of one column: the inputs a, b, c and the output of each gate. g8 is the sum, g9 the carry. */
export function wires(a: Bit, b: Bit, c: Bit): Record<string, Bit> {
  const w: Record<string, Bit> = { a, b, c }
  for (const [id, p, q] of GATES) w[id] = nand(w[p], w[q])
  return w
}

const bit = (n: number, i: number): Bit => (Math.floor(n / 2 ** i) % 2 ? 1 : 0)
/** All columns of the adder, made only of the gates. */
export function columns({ x, y }: Sum): Column[] {
  let carry: Bit = 0
  return Array.from({ length: BITS }, (_, i) => {
    const [a, b] = [bit(x, i), bit(y, i)]
    const w = wires(a, b, carry)
    const col = { a, b, carry, sum: w.g8, out: w.g9 }
    carry = w.g9
    return col
  })
}

/** Changes one input of the zoomed column, and keeps the two numbers true to it. */
export function flip(s: Sum, what: 'a' | 'b' | 'c'): Sum {
  const col = columns(s)[DOOR_BIT]
  if (what === 'a') return { ...s, x: s.x + (col.a ? -PLACE : PLACE) }
  if (what === 'b') return { ...s, y: s.y + (col.b ? -PLACE : PLACE) }
  // A carry comes from the bits below: 15 + 1 makes one, 0 + 0 makes none.
  const low = (n: number, v: number) => n - (n % PLACE) + v
  return col.carry ? { x: low(s.x, 0), y: low(s.y, 0) } : { x: low(s.x, PLACE - 1), y: low(s.y, 1) }
}

/** Which of the four transistors of a NAND let current through, and what comes out. */
export const inside = (a: Bit, b: Bit) => ({ pa: !a, pb: !b, na: !!a, nb: !!b, out: nand(a, b) })

/* --------------------------------------------------------------- sizes */

/** A chip like Apple's M1 (BEYOND.md, `m1`): transistors, and square millimetres. */
export const CHIP = { transistors: 16e9, area: 120 }
export const COUNT = { gate: 4, column: GATES.length * 4, adder: BITS * GATES.length * 4 }
/** The side, in metres, of a square that holds this many transistors at the chip's average density. */
export const side = (transistors: number) => Math.sqrt((transistors * CHIP.area) / CHIP.transistors) / 1000

/** "30 cm", "11 mm", "4.2 µm", "87 nm". */
export function length(m: number): string {
  for (const [unit, size] of [['cm', 0.01], ['mm', 1e-3], ['µm', 1e-6]] as const) if (m >= size * (unit === 'cm' ? 2 : 1)) return `${Number((m / size).toPrecision(2))} ${unit}`
  return `${Number((m / 1e-9).toPrecision(2))} nm`
}
