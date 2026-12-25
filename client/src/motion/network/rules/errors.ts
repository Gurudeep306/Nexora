/*
  Computer Networks, one link: framing and codes. Pure rules, no drawing: each
  function returns the steps a figure shows, and the lessons' numbers come from
  the same steps. Bits are strings of 0 and 1. The Python twin is
  content/gate-notes/_checks/cn/_lib_link.py; tests/network-link.test.js compares them.

  Exports: stuff, unstuff, lastOut, runLimit, byteStuff; distance, closest;
  twoWay, badLines; checksum; divide, crc, crcPasses, flip, polynomial;
  checkBits, group, hammingEncode, hammingCheck; waveform, moves,
  character; missed.
*/

export const isBits = (s: string) => /^[01]+$/.test(s)
const ones = (s: string) => [...s].filter((b) => b === '1').length

// ------------------------------------------------------------------- framing

export interface StuffStep {
  /** Place of the bit read, in the input. */
  at: number
  bit: string
  /** 1s in a row, this bit included. */
  run: number
  /** What the machine does with it. `stuff` writes the bit and a 0 after it; `drop` takes a stuffed 0 out. */
  does: 'copy' | 'stuff' | 'drop'
  out: string
}

/** How many 1s in a row a flag such as 01111110 or 0111 allows in the data: one fewer than its own. */
export function runLimit(flag: string): number {
  const m = /^0(1+)0?$/.exec(flag)
  if (!m || m[1].length < 2) throw new Error('The flag must be a 0, then two or more 1s, then a 0 or nothing.')
  return m[1].length - 1
}

export function stuff(bits: string, flag = '01111110'): StuffStep[] {
  const limit = runLimit(flag)
  let [run, out] = [0, '']
  return [...bits].map((bit, at) => {
    run = bit === '1' ? run + 1 : 0
    const full = run === limit
    out += full ? bit + '0' : bit
    const step: StuffStep = { at, bit, run, does: full ? 'stuff' : 'copy', out }
    if (full) run = 0
    return step
  })
}

export function unstuff(bits: string, flag = '01111110'): StuffStep[] {
  const limit = runLimit(flag)
  let [run, out] = [0, '']
  return [...bits].map((bit, at) => {
    if (run === limit) {
      if (bit === '1') throw new Error(`${limit + 1} ones in a row: this is a flag or a damaged frame, not data.`)
      run = 0
      return { at, bit, run, does: 'drop', out }
    }
    run = bit === '1' ? run + 1 : 0
    out += bit
    return { at, bit, run, does: 'copy', out }
  })
}
export const lastOut = (steps: StuffStep[]) => steps.at(-1)?.out ?? ''

/** Byte stuffing: an escape goes in front of every data byte that is a flag or an escape. */
export const byteStuff = (data: string[], flag = 'FLAG', esc = 'ESC') => data.flatMap((b) => (b === flag || b === esc ? [esc, b] : [b]))

// ------------------------------------------------------------ distance, parity

export const distance = (a: string, b: string) => [...a].filter((x, i) => x !== b[i]).length

/** The closest pair of a code: its distance is the distance of the code. */
export function closest(words: string[]): { d: number; pair: [string, string] } {
  let best = { d: Infinity, pair: ['', ''] as [string, string] }
  words.forEach((a, i) => words.slice(i + 1).forEach((b) => { if (distance(a, b) < best.d) best = { d: distance(a, b), pair: [a, b] } }))
  return best
}

/** Even parity over the rows and the columns of a block; returns the block with its parity row and column. */
export function twoWay(rows: string[]): string[] {
  const wide = rows.map((r) => r + (ones(r) % 2))
  return [...wide, [...wide[0]].map((_, c) => String(ones(wide.map((r) => r[c]).join('')) % 2)).join('')]
}
export const badLines = (block: string[]) => ({
  rows: block.flatMap((r, i) => (ones(r) % 2 ? [i] : [])),
  cols: [...block[0]].flatMap((_, c) => (ones(block.map((r) => r[c]).join('')) % 2 ? [c] : [])),
})

export interface SumStep { word: number; sum: number; carry: number; folded: number }
/** The Internet checksum: each word added, each carry brought round, and the sum turned over at the end. */
export function checksum(words: number[], bits = 16): { steps: SumStep[]; sum: number; check: number } {
  const full = 2 ** bits
  let total = 0
  const steps = words.map((word) => {
    const sum = total + word
    const carry = Math.floor(sum / full)
    total = (sum % full) + carry
    return { word, sum, carry, folded: total }
  })
  return { steps, sum: total, check: full - 1 - total }
}

// ----------------------------------------------------------------------- CRC

export interface DivideStep {
  /** The generator stands under the bits from here. */
  at: number
  /** The bits it stands under, and what the XOR leaves there. */
  top: string
  left: string
  /** False when the first bit is 0: nothing is taken away and the next bit comes down. */
  takes: boolean
  /** The whole row after this step. */
  row: string
}

export function divide(word: string, generator: string): { steps: DivideStep[]; quotient: string; rest: string } {
  if (generator.length < 2 || generator[0] !== '1') throw new Error('The generator must start with a 1 and have at least two bits.')
  const n = generator.length
  let row = word
  const steps: DivideStep[] = []
  for (let at = 0; at + n <= word.length; at++) {
    const top = row.slice(at, at + n)
    const takes = top[0] === '1'
    const left = takes ? [...top].map((b, i) => (b === generator[i] ? '0' : '1')).join('') : top
    row = row.slice(0, at) + left + row.slice(at + n)
    steps.push({ at, top, left, takes, row })
  }
  return { steps, quotient: steps.map((s) => (s.takes ? '1' : '0')).join(''), rest: row.slice(1 - n) }
}

/** The sender: zeros, one for each degree of the generator, make room for the remainder. */
export function crc(message: string, generator: string) {
  const d = divide(message + '0'.repeat(generator.length - 1), generator)
  return { ...d, frame: message + d.rest }
}
export const crcPasses = (frame: string, generator: string) => !divide(frame, generator).rest.includes('1')
export const flip = (bits: string, places: number[]) => [...bits].map((b, i) => (places.includes(i) ? (b === '1' ? '0' : '1') : b)).join('')

/** x³ + x + 1 for 1011. */
export function polynomial(bits: string): string {
  const sup = (k: number) => [...String(k)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')
  const terms = [...bits].flatMap((b, i) => {
    const k = bits.length - 1 - i
    return b === '0' ? [] : [k === 0 ? '1' : k === 1 ? 'x' : `x${sup(k)}`]
  })
  return terms.join(' + ') || '0'
}

// ------------------------------------------------------------------- Hamming

/** The fewest check bits r with 2^r at least data + r + 1. */
export function checkBits(data: number): number {
  let r = 0
  while (2 ** r < data + r + 1) r++
  return r
}

export interface Group { check: number; places: number[]; ones: number }
/** The places that check bit `check` (1, 2, 4 …) looks after: those with that bit in their number. */
export const group = (word: string, check: number): Group => {
  const places = [...word].map((_, i) => i + 1).filter((p) => p & check)
  return { check, places, ones: places.filter((p) => word[p - 1] === '1').length }
}
const checksOf = (n: number) => Array.from({ length: 31 }, (_, i) => 2 ** i).filter((c) => c <= n)

/** Place 1 comes first in every word here. The data fills the places that are no power of 2, in order. */
export function hammingEncode(data: string): { word: string; groups: Group[] } {
  const n = data.length + checkBits(data.length)
  let k = 0
  let word = Array.from({ length: n }, (_, i) => ((i + 1) & i ? data[k++] : '0')).join('')
  for (const c of checksOf(n)) if (group(word, c).ones % 2) word = flip(word, [c - 1])
  return { word, groups: checksOf(n).map((c) => group(word, c)) }
}

/** The failed groups add up to the place of a single wrong bit; 0 says that all is well. */
export function hammingCheck(word: string): { groups: Group[]; place: number; repaired: string | null } {
  const groups = checksOf(word.length).map((c) => group(word, c))
  const place = groups.filter((g) => g.ones % 2).reduce((s, g) => s + g.check, 0)
  return { groups, place, repaired: place > word.length ? null : place ? flip(word, [place - 1]) : word }
}

// ---------------------------------------------------------- bits on the wire

export type LineCode = 'nrz' | 'nrzi' | 'rz' | 'ami' | 'manchester' | 'thomas' | 'differential'
/** The level in each half of each bit cell: +1, 0 or -1. NRZ: 1 high, 0 low. NRZ-I: a move at the start for a 1. RZ: + or -, then
    back to 0. AMI: 0 is no voltage, 1s take turns. Manchester as in 802.3: a 1 rises in the middle, a 0 falls; `thomas` turns that
    round, as GATE 2007 IT does. Differential: always a move in the middle, one at the start for a 0. */
export function waveform(bits: string, code: LineCode, before: 1 | -1 = 1): [number, number][] {
  let last: number = before
  return [...bits].map((b) => {
    const one = b === '1'
    if (code === 'nrz') return one ? [1, 1] : [-1, -1]
    if (code === 'rz') return [one ? 1 : -1, 0]
    if (code === 'nrzi' || code === 'ami') {
      if (one) last = -last
      return code === 'ami' && !one ? [0, 0] : [last, last]
    }
    const first = code === 'manchester' ? (one ? -1 : 1) : code === 'thomas' ? (one ? 1 : -1) : one ? last : -last
    last = -first
    return [first, last]
  })
}
/** Times, in bit cells, at which the level changes; the first cell starts from `before`. */
export function moves(wave: [number, number][]): number[] {
  const flat = wave.flat()
  return flat.flatMap((v, i) => (i && v !== flat[i - 1] ? [i / 2] : []))
}

/** Which errors a generator misses: the share of all error patterns of a kind, over a frame of n bits, tried one by one. */
export function missed(generator: string, n: number) {
  const slip = (all: string[]) => ({ all: all.length, missed: all.filter((e) => crcPasses(e, generator)).length })
  const every = Array.from({ length: 2 ** n - 1 }, (_, i) => (i + 1).toString(2).padStart(n, '0'))
  const burst = (len: number) => every.filter((e) => e.lastIndexOf('1') - e.indexOf('1') + 1 === len)
  const r = generator.length - 1
  return { one: slip(every.filter((e) => ones(e) === 1)), two: slip(every.filter((e) => ones(e) === 2)), odd: slip(every.filter((e) => ones(e) % 2 === 1)), short: slip(every.filter((e) => e.lastIndexOf('1') - e.indexOf('1') < r)), next: slip(burst(r + 1)), long: n > r + 1 ? slip(burst(r + 2)) : { all: 0, missed: 0 } }
}

/** One character on an asynchronous line, in the order it is sent. */
export const character = (data: string, o: { start: number; parity: 'none' | 'even' | 'odd'; stop: number }) => ({
  start: '0'.repeat(o.start),
  data,
  parity: o.parity === 'none' ? '' : String((ones(data) + (o.parity === 'odd' ? 1 : 0)) % 2),
  stop: '1'.repeat(o.stop),
})
