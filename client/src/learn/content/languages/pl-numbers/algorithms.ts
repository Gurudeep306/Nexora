import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Numbers and arithmetic — what the bits do: a fixed-width counter that wraps
 * around, the two ways of rounding an integer division, and why 0.1 has no
 * exact binary form.
 */

const int = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : d)

/* ───────────── An 8-bit integer counting past its maximum ───────────── */

const bitsOf = (n: number) => Array.from({ length: 8 }, (_, i) => (n >> (7 - i)) & 1)
const signed8 = (n: number) => (n & 0x80 ? n - 256 : n)

export const wrap8: Algorithm = {
  id: 'pl-num-wrap',
  title: 'Counting past the top of an 8-bit integer',
  blurb: 'Eight bits hold 256 patterns. Add 1 to the largest and the carry falls off the end: the pattern starts again.',
  legend: { write: 'bit just changed', removed: 'carry lost off the end', active: 'sign bit' },
  inputs: [
    { name: 'start', label: 'Start (0 to 255)', type: 'number', default: '125', min: 0, max: 255 },
    { name: 'steps', label: 'How many + 1', type: 'number', default: '5', min: 1, max: 8 },
  ],
  random: () => ({ start: String(Math.random() < 0.5 ? rint(122, 127) : rint(250, 255)), steps: String(rint(3, 7)) }),
  code: {
    pseudo: `
x ← start                  // @start
repeat steps times
    x ← x + 1              // @add,wrap,sign`,
    c: `
unsigned char u = start;   // @start
signed char s = start;
for (int i = 0; i < steps; i++) {
    u = u + 1;             // @add,wrap,sign
    s = s + 1;             // 128 does not fit back: GCC gives -128
}`,
    java: `
byte b = (byte) start;     // @start
for (int i = 0; i < steps; i++)
    b++;                   // @add,wrap,sign`,
  },
  run: (inp) => {
    const start = Math.min(255, Math.max(0, int(inp.start, 125)))
    const steps = Math.min(8, Math.max(1, int(inp.steps, 5)))
    return trace((t) => {
      let x = start
      const bits = t.array('bits', bitsOf(x), { label: 'The 8 bits (left one: sign bit when signed)', dense: true })
      bits.role(0, 'active')
      t.step('start', `Start at ${x}: in binary ${bitsOf(x).join('')}. Read unsigned it is ${x}; read signed (two's complement) it is ${signed8(x)}.`, { unsigned: x, signed: signed8(x) })
      for (let k = 0; k < steps; k++) {
        const before = bitsOf(x)
        const next = (x + 1) & 0xff
        const after = bitsOf(next)
        bits.clear()
        after.forEach((b, i) => {
          bits.set(i, b)
          if (b !== before[i]) bits.role(i, 'write')
        })
        if (bits.roles[0] !== 'write') bits.role(0, 'active')
        let step = 'add'
        let note = `Add 1: the lowest bits flip until a 0 becomes 1. ${x} + 1 = ${next}.`
        if (x === 255) {
          step = 'wrap'
          for (let i = 0; i < 8; i++) bits.role(i, 'removed')
          note = 'Add 1 to 11111111: every bit flips to 0 and the carry has nowhere to go. It falls off the end, so the unsigned value wraps from 255 to 0.'
        } else if (x === 127) {
          step = 'sign'
          note = `Add 1 to 01111111: the carry reaches the leftmost bit. Unsigned, that is just 128. Signed, the leftmost bit means −128, so the value jumps from 127 to −128.`
        }
        x = next
        t.step(step, note, { unsigned: x, signed: signed8(x) })
      }
    })
  },
}

/* ───────────── Integer division: toward zero or down? ───────────── */

export const divRound: Algorithm = {
  id: 'pl-num-divide',
  title: 'Two ways to round an integer division',
  blurb: 'An integer division has to throw the fraction away. C, C++, Java, JavaScript, Go and Rust cut it toward zero; Python rounds down. The remainder follows the quotient.',
  legend: { found: 'toward zero (C, C++, Java, JS, Go, Rust)', best: 'down, the floor (Python //)', window: 'exact answer lies here' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '-7', min: -99, max: 99 },
    { name: 'b', label: 'b (not 0)', type: 'number', default: '2', min: -20, max: 20 },
  ],
  random: () => ({ a: String(rint(-30, 30)), b: String((Math.random() < 0.5 ? -1 : 1) * rint(2, 6)) }),
  code: {
    pseudo: `
exact ← a / b              // @exact
q1 ← cut toward zero       // @trunc
r1 ← a − b × q1            // @trunc
q2 ← round down (floor)    // @floor
r2 ← a − b × q2            // @floor`,
    c: `
int q1 = a / b;            // @trunc
int r1 = a % b;            // @trunc`,
    java: `
int q1 = a / b;            // @trunc
int r1 = a % b;            // @trunc
int q2 = Math.floorDiv(a, b);   // @floor
int r2 = Math.floorMod(a, b);   // @floor`,
    python: `
q2 = a // b                # @floor
r2 = a % b                 # @floor`,
    js: `
const q1 = Math.trunc(a / b);   // @trunc
const r1 = a % b;               // @trunc`,
  },
  run: (inp) => {
    const a = int(inp.a, -7)
    let b = int(inp.b, 2)
    if (b === 0) b = 2
    const exact = a / b
    const tq = Math.trunc(exact)
    const fq = Math.floor(exact)
    return trace((t) => {
      const lo = Math.min(tq, fq) - 2
      const hi = Math.max(tq, fq) + 2
      const line = t.array(
        'line',
        Array.from({ length: hi - lo + 1 }, (_, i) => lo + i),
        { label: 'The whole numbers around a / b' },
      )
      const idx = (v: number) => v - lo
      const whole = Number.isInteger(exact)
      if (!whole) line.range([{ from: idx(Math.floor(exact)), to: idx(Math.ceil(exact)), role: 'window', label: String(exact) }])
      else line.role(idx(exact), 'window')
      t.step('exact', whole ? `${a} / ${b} = ${exact} exactly: nothing to throw away, so every language agrees.` : `${a} / ${b} = ${exact}. That is not a whole number, so integer division must pick one of its two neighbours.`, { a, b, exact })
      line.ptr('toward zero', idx(tq)).role(idx(tq), 'found')
      const r1 = a - b * tq
      t.step('trunc', `Cut toward zero: drop the fraction, giving ${tq}. Then the remainder is ${a} − ${b} × ${tq} = ${r1}. It takes the sign of a.`, { a, b, quotient: tq, remainder: r1 })
      line.ptr('floor', idx(fq))
      if (fq !== tq) line.role(idx(fq), 'best')
      const r2 = a - b * fq
      t.step(
        'floor',
        fq === tq
          ? `Rounding down gives the same ${fq} here (the answer is ${exact >= 0 ? 'positive' : 'whole'}), so Python agrees: remainder ${r2}.`
          : `Round down (toward minus infinity), Python's //: ${fq}. Its remainder is ${a} − ${b} × ${fq} = ${r2}, which takes the sign of b. Same a and b, different answers.`,
        { a, b, quotient: fq, remainder: r2 },
      )
    })
  },
}

/* ───────────── Why 0.1 is not exact in binary ───────────── */

export const binaryFraction: Algorithm = {
  id: 'pl-num-binary-fraction',
  title: 'Writing 0.1 in binary',
  blurb: 'To find a fraction\'s binary digits, keep doubling: each time the result reaches 1, the next digit is 1. For 0.1 the digits repeat for ever, so a double must cut them off.',
  legend: { new: 'digit just found', window: 'the repeating part' },
  inputs: [
    { name: 'tenths', label: 'Fraction in tenths (1 = 0.1, 5 = 0.5)', type: 'number', default: '1', min: 1, max: 9 },
    { name: 'digits', label: 'Digits to find', type: 'number', default: '10', min: 4, max: 14 },
  ],
  random: () => ({ tenths: String(rint(1, 9)), digits: String(rint(8, 12)) }),
  code: {
    pseudo: `
x ← 0.1                         // @start
repeat
    x ← x × 2                   // @double
    if x ≥ 1: digit 1, x ← x − 1     // @one
    else: digit 0               // @zero`,
  },
  run: (inp) => {
    const tenths = Math.min(9, Math.max(1, int(inp.tenths, 1)))
    const n = Math.min(14, Math.max(4, int(inp.digits, 10)))
    return trace((t) => {
      // Exact arithmetic in tenths, so the animation itself has no rounding.
      let x = tenths
      const out = t.array('digits', [], { label: `0.${tenths} in binary: 0.…`, capacity: n, dense: true })
      t.step('start', `Start with 0.${tenths}. Each doubling moves the binary point one place right; the whole part that appears is the next digit.`, { x: `0.${tenths}` })
      const seen = new Map<number, number>()
      for (let i = 0; i < n; i++) {
        if (x === 0) {
          t.step('zero', `The fraction is used up after ${i} digit${i === 1 ? '' : 's'}: 0.${tenths} = 0.${out.values().join('')} in binary exactly. A double stores it with no error.`, { x: '0' })
          return
        }
        seen.set(x, i)
        x *= 2
        out.clear()
        if (x >= 10) {
          x -= 10
          out.push(1)
          out.role(i, 'new')
          t.step('one', `Double: ${(x + 10) / 10}. It reached 1, so digit ${i + 1} is 1; keep the fraction 0.${x}.`, { x: `0.${x}` })
        } else {
          out.push(0)
          out.role(i, 'new')
          t.step('zero', `Double: 0.${x}. Still below 1, so digit ${i + 1} is 0.`, { x: `0.${x}` })
        }
        if (seen.has(x)) {
          const from = seen.get(x)!
          out.clear().range([{ from, to: i, role: 'window', label: 'repeats' }])
          t.step('double', `The fraction 0.${x} has appeared before, so the digits from here repeat for ever: 0.${tenths} has no exact binary form. A double keeps 52 binary digits and rounds the rest, which is where 0.1 + 0.2 ≠ 0.3 comes from.`, { x: `0.${x}` })
          return
        }
      }
    })
  },
}

export const algorithms: Algorithm[] = [wrap8, divRound, binaryFraction]
