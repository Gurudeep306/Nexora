/*
  Memory chips, converters and voltages (docs/ui/chip-figures.md, Digital Logic
  chapter 7). Every value on the screen comes from here. No React: the notes
  build loads it in Node, and content/gate-notes/_checks/dl/_bench.py answers
  the same questions.
*/
export type BenchShow = 'cells' | 'leak' | 'banks' | 'map' | 'race' | 'wave' | 'pass' | 'noise' | 'loads'
export const BENCHES: BenchShow[] = ['cells', 'leak', 'banks', 'map', 'race', 'wave', 'pass', 'noise', 'loads']
export interface BenchSpec { kind: 'bench'; title: string; hint?: string; show: BenchShow; start?: Record<string, number | string> }
export const round = (v: number, n = 3) => Number(v.toFixed(n))

/* ------------------------------------------------------------------- cells */
/** Six address bits, `r` of them for the row. */
export const ADDRESS = 6
export const split = (a: number, r: number) => ({ row: a >> (ADDRESS - r), col: a & (2 ** (ADDRESS - r) - 1) })
export const linesOf = (r: number, k = ADDRESS) => (r ? 2 ** r : 0) + (k - r ? 2 ** (k - r) : 0)

/* -------------------------------------------------------------- inside a cell */
export type CellKind = 'sram' | 'dram'
export type CellAct = 'read' | 'write0' | 'write1'
/** `line` and `other` are the levels of the bit line and its opposite (0 to 1), `held` what the cell keeps: a bit, or the charge of the capacitor. */
export interface CellFrame { word: 0 | 1; line: number; other: number; held: number; title: string; text: string }
/** The bit line holds this many times the charge of one cell. Real chips: about 5 to 10. */
export const LINE_SIZE = 9
export const shared = (bit: number) => round((LINE_SIZE * 0.5 + bit) / (LINE_SIZE + 1))
/** What happens in one cell, moment by moment. The last frame is the cell at rest again. */
export function cellFrames(kind: CellKind, bit: 0 | 1, act: CellAct): CellFrame[] {
  const no = 1 - bit
  if (act !== 'read') {
    const v = act === 'write1' ? 1 : 0
    const same = v === bit
    return [
      { word: 0, line: v, other: 1 - v, held: bit, title: `The bit line is driven to ${v}.`, text: kind === 'sram' ? `Its partner on the other side gets the opposite, ${1 - v}. The word line is still low, so the cell notices nothing.` : 'The word line is still low, so the cell notices nothing.' },
      { word: 1, line: v, other: 1 - v, held: v, title: kind === 'sram' ? (same ? `The loop already holds ${v}.` : 'The loop is pushed over.') : v ? (same ? 'The capacitor is topped up.' : 'The capacitor fills.') : same ? 'The capacitor stays empty.' : 'The capacitor empties.', text: kind === 'sram' ? 'The word line opens both access transistors. The strong bit lines win against the small transistors of the cell.' : 'The word line opens the one transistor, and charge flows until line and capacitor are level.' },
      { word: 0, line: 0.5, other: 0.5, held: v, title: `The door is shut, and ${v} is inside.`, text: kind === 'sram' ? 'The two inverters now hold each other in place.' : v ? 'Nothing holds the charge but the shut door, and that door leaks a little.' : 'An empty capacitor has nothing to lose.' },
    ]
  }
  if (kind === 'sram') return [
    { word: 0, line: 1, other: 1, held: bit, title: 'First both bit lines are charged.', text: 'Then they are let go. They stay high by themselves for a moment.' },
    { word: 1, line: bit ? 1 : 0.8, other: bit ? 0.8 : 1, held: bit, title: `The ${bit ? 'right' : 'left'} line sinks a little.`, text: 'On the side that holds 0, two open transistors lead down to ground. The sense amplifier sees which line is lower.' },
    { word: 0, line: bit, other: no, held: bit, title: `The answer is ${bit}, and the cell still has it.`, text: 'The loop was never let go. Reading an SRAM cell does no harm.' },
  ]
  return [
    { word: 0, line: 0.5, other: 0.5, held: bit, title: 'First the bit line is set to half.', text: 'It is long, so it holds far more charge than one cell: here 9 times as much.' },
    { word: 1, line: shared(bit), other: 0.5, held: shared(bit), title: `The line moves from 50% to only ${Math.round(shared(bit) * 100)}%.`, text: `Cell and line share their charge. The cell is now at ${Math.round(shared(bit) * 100)}% too: its bit is gone.` },
    { word: 1, line: bit, other: no, held: bit, title: `The sense amplifier pulls the line to ${bit}.`, text: 'It saw the small step and made it big. The door is still open, so the cell gets its full value back.' },
    { word: 0, line: bit, other: no, held: bit, title: `The answer is ${bit}, and the cell is as before.`, text: 'Every read ends with this writing back. A refresh is a read whose answer nobody takes.' },
  ]
}
export const restFrame = (kind: CellKind, bit: 0 | 1): CellFrame => ({ word: 0, line: 0.5, other: 0.5, held: bit, title: kind === 'sram' ? `Six transistors hold a ${bit}.` : `One transistor and one capacitor hold a ${bit}.`, text: kind === 'sram' ? 'Two inverters in a loop: each keeps the other where it is. The two outer transistors are the doors to the bit lines.' : bit ? 'The capacitor is full. The transistor is the door to the bit line.' : 'The capacitor is empty. The transistor is the door to the bit line.' })

/* -------------------------------------------------------------------- leak */
/** A full cell can be read as 1 while at least half of its charge is there: 80 ms in this model. */
export const HOLD = 80
export const TICK = 4
export const ROWS = 8
export interface Dram { t: number; /** For every row: when it was last refreshed. */ at: number[]; bits: boolean[][]; lost: number }
export const DRAM_START = ['1011', '0110', '1101', '0011', '1110', '1001', '0101', '1111']
export const dram = (): Dram => ({ t: 0, at: Array(ROWS).fill(0), bits: DRAM_START.map((r) => [...r].map((b) => b === '1')), lost: 0 })
export const charge = (s: Dram, row: number) => 0.5 ** ((s.t - s.at[row]) / HOLD)
/** One tick on. With a period, row i has its turn at i/8 of it, and again after every period; a refresh writes back what it reads. */
export function tick(s: Dram, period: number | null): Dram {
  const t = s.t + TICK
  const n = { t, at: [...s.at], bits: s.bits.map((r) => [...r]), lost: s.lost }
  if (!period) return n
  for (let i = 0; i < ROWS; i++) {
    if ((t - (i * period) / ROWS) % period !== 0 || t < (i * period) / ROWS) continue
    if (charge({ ...n }, i) < 0.5) { n.lost += n.bits[i].filter(Boolean).length; n.bits[i] = n.bits[i].map(() => false) }
    n.at[i] = t
  }
  return n
}
export const turnOf = (t: number, period: number) => Array.from({ length: ROWS }, (_, i) => i).find((i) => t >= (i * period) / ROWS && (t - (i * period) / ROWS) % period === 0) ?? null

/* ------------------------------------------------------------------- banks */
export interface Plan { name: string; words: number; width: number; chipWords: number; chipWidth: number }
export const PLANS: Plan[] = [
  { name: '4K × 8 from 1K × 4', words: 4096, width: 8, chipWords: 1024, chipWidth: 4 },
  { name: '1K × 8 from 1K × 4', words: 1024, width: 8, chipWords: 1024, chipWidth: 4 },
  { name: '4K × 8 from 1K × 8', words: 4096, width: 8, chipWords: 1024, chipWidth: 8 },
  { name: '3K × 8 from 1K × 8', words: 3072, width: 8, chipWords: 1024, chipWidth: 8 },
]
export const gridOf = (p: Plan) => ({ rows: Math.ceil(p.words / p.chipWords), cols: Math.ceil(p.width / p.chipWidth) })
/** Bits that choose the row, and how many rows they could choose. */
export const chooser = (p: Plan) => { const bits = Math.ceil(Math.log2(p.words / p.chipWords)); return { bits, outputs: bits ? 2 ** bits : 1 } }
export const where = (p: Plan, a: number) => ({ row: Math.floor(a / p.chipWords), word: a % p.chipWords })
export const hex = (v: number, n: number) => v.toString(16).toUpperCase().padStart(n, '0')

/* --------------------------------------------------------------------- map */
/** Which of the 16 blocks of 4K answer when the chip select wants `want` on A15 to A12: 1, 0, or - for a bit it does not look at. */
export const blocks = (want: string) => Array.from({ length: 16 }, (_, b) => b).filter((b) => [...want].every((w, i) => w === '-' || w === String((b >> (3 - i)) & 1)))

/* -------------------------------------------------------------------- race */
/** Four bits and steps of 1 V. After `clock` clocks: what each converter knows. */
export function racers(v: number, clock: number) {
  const answer = Math.max(0, Math.min(15, Math.floor(v)))
  let [lo, hi] = [0, 16]
  const tries: { trial: number; keep: boolean }[] = []
  for (let k = 3; k >= 4 - Math.min(clock, 4); k--) { const trial = lo + 2 ** k; const keep = v >= trial; tries.push({ trial, keep }); if (keep) lo = trial; else hi = trial }
  const climbed = Math.min(clock, answer)
  return {
    answer,
    flash: { done: clock >= 1, guards: Array.from({ length: 15 }, (_, i) => v >= i + 1), code: clock >= 1 ? answer : null, clocks: 1 },
    sar: { done: clock >= 4, lo, hi, tries, code: clock >= 4 ? lo : null, clocks: 4 },
    counter: { done: climbed === answer, at: climbed, code: climbed === answer ? answer : null, clocks: answer },
  }
}

/* -------------------------------------------------------------------- wave */
/** A sound between 0 and 1, one period for t from 0 to 1. */
export const sound = (t: number) => 0.5 + 0.34 * Math.sin(2 * Math.PI * t) + 0.12 * Math.sin(6 * Math.PI * t + 0.6)
export const levels = (v: number, bits: number) => Math.max(0, Math.min(2 ** bits - 1, Math.floor(v * 2 ** bits + 0.5)))
export function recorded(bits: number, samples: number) {
  const codes = Array.from({ length: samples }, (_, i) => levels(sound(i / samples), bits))
  const worst = Math.max(...codes.map((c, i) => Math.abs(c / 2 ** bits - sound(i / samples))))
  let far = 0
  for (let i = 0; i < 960; i++) far = Math.max(far, Math.abs(sound(i / 960) - codes[Math.floor((i / 960) * samples)] / 2 ** bits))
  return { codes, worst, far }
}

/* -------------------------------------------------------------------- pass */
export const [VDD, VT] = [5, 0.7]
export type Switch = 'n' | 'p' | 'tg'
/** What comes out in the end, after `n` switches one behind the other; with `drives`, each output opens the next switch instead. */
export function passed(kind: Switch, bit: 0 | 1, n = 1, drives = false): number {
  const loses = (kind === 'n' && bit === 1) || (kind === 'p' && bit === 0)
  const off = loses ? VT * (drives ? n : 1) : 0
  return round(bit ? VDD - off : off, 6)
}
/** The voltage behind one switch while it moves, from the other end: the switch gets weaker as its own opening voltage runs out. */
export function curve(kind: Switch, bit: 0 | 1, points = 60): number[] {
  const goal = passed(kind, bit)
  let v = bit ? 0 : VDD
  const out = [v]
  const weak = goal !== (bit ? VDD : 0)
  for (let i = 1; i < points; i++) {
    const left = Math.abs(goal - v)
    const pull = weak ? (left * left) / (VDD - VT) : left
    v += (bit ? 1 : -1) * pull * 0.14
    out.push(v)
  }
  return out
}

/* ------------------------------------------------------------------- noise */
export type Family = 'ttl' | 'cmos'
export const FAMILIES: Record<Family, { name: string; OH: number; OL: number; IH: number; IL: number }> = {
  ttl: { name: 'TTL', OH: 2.4, OL: 0.4, IH: 2, IL: 0.8 },
  cmos: { name: '5 V CMOS', OH: 4.9, OL: 0.1, IH: 3.5, IL: 1.5 },
}
export const margins = (from: Family, to: Family) => ({ high: round(FAMILIES[from].OH - FAMILIES[to].IH), low: round(FAMILIES[to].IL - FAMILIES[from].OL) })
export const heard = (v: number, to: Family) => (v >= FAMILIES[to].IH - 1e-9 ? '1' : v <= FAMILIES[to].IL + 1e-9 ? '0' : '?')
/** The worst that can arrive for each bit. */
export const worst = (from: Family, bit: string, noise: number) => (bit === '1' ? FAMILIES[from].OH - noise : FAMILIES[from].OL + noise)

/* ------------------------------------------------------------------- loads */
/** Currents in µA: what an output can take in for a 0 and give for a 1, what an input needs. */
export const LOADS = { std: { name: 'Standard TTL', OL: 16000, OH: 400, IL: 1600, IH: 40 }, ls: { name: '74LS', OL: 8000, OH: 400, IL: 400, IH: 20 } }
export type Load = keyof typeof LOADS
export const fanOut = (from: Load, to: Load) => ({ low: Math.floor(LOADS[from].OL / LOADS[to].IL), high: Math.floor(LOADS[from].OH / LOADS[to].IH) })

export function benchProblems(v: unknown): string[] {
  const s = v as BenchSpec
  const out = Object.keys(s).filter((k) => !['kind', 'title', 'hint', 'show', 'start'].includes(k)).map((k) => `there is no field “${k}”`)
  if (!s.title) out.push('title is missing')
  if (!BENCHES.includes(s.show)) out.push(`show is one of ${BENCHES.join(', ')}`)
  return out
}
