import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/* Bit manipulation — animations, part 1: binary, two's complement, the operators, shifts and masks. */

/** The w bits of x, most significant first, as '0'/'1' cells. */
export const bitsOf = (x: number, w = 8): string[] => Array.from({ length: w }, (_, c) => String((x >> (w - 1 - c)) & 1))
/** Bit positions w−1 … 0, the column labels of a bit grid. */
export const positions = (w = 8): string[] => Array.from({ length: w }, (_, c) => String(w - 1 - c))
/** A whole number from an input, clamped to [lo, hi]. */
export const num = (v: unknown, lo: number, hi: number, name: string): number => {
  const x = Math.trunc(Number(v))
  if (!Number.isFinite(x) || x < lo || x > hi) throw new Error(`${name} must be a whole number from ${lo} to ${hi}.`)
  return x
}
/** x written in w binary digits. */
export const bin = (x: number, w = 8) => bitsOf(x, w).join('')

/* ───────────────────────── 1. Place value ───────────────────────── */

export const bitPlaceValue: Algorithm = {
  id: 'bit-place-value',
  title: 'Writing a number in binary',
  blurb: 'Every place is worth twice the one to its right. Take the biggest place that still fits, write 1, and carry on with what is left.',
  legend: { compare: 'the place we try', active: 'the digit we write', found: 'a 1: this place is used', dim: 'a 0: this place is skipped' },
  inputs: [{ name: 'n', label: 'n (0 to 255)', type: 'number', default: '77' }],
  random: () => ({ n: String(rint(1, 255)) }),
  code: {
    pseudo: `
left ← n                          // @start
for w in 128, 64, …, 1:
  if w ≤ left: digit ← 1; left ← left − w   // @one
  else: digit ← 0                 // @zero
// n = the sum of the places marked 1   @done`,
    cpp: `
int left = n;                                   // @start
for (int w = 128; w >= 1; w /= 2) {
    if (w <= left) { cout << 1; left -= w; }    // @one
    else cout << 0;                             // @zero
}
// n is the sum of the places with a 1          // @done`,
    java: `
int left = n;                                   // @start
for (int w = 128; w >= 1; w /= 2) {
    if (w <= left) { System.out.print(1); left -= w; }   // @one
    else System.out.print(0);                   // @zero
}
// n is the sum of the places with a 1          // @done`,
    python: `
left = n                                        # @start
for w in [128, 64, 32, 16, 8, 4, 2, 1]:
    if w <= left: print(1, end=''); left -= w   # @one
    else: print(0, end='')                      # @zero
# n is the sum of the places with a 1           # @done`,
    js: `
let left = n;                                   // @start
let out = '';
for (let w = 128; w >= 1; w /= 2) {
  if (w <= left) { out += '1'; left -= w; }     // @one
  else out += '0';                              // @zero
}
// n is the sum of the places with a 1          // @done`,
    c: `
int left = n;                                   // @start
for (int w = 128; w >= 1; w /= 2) {
    if (w <= left) { putchar('1'); left -= w; } // @one
    else putchar('0');                          // @zero
}
/* n is the sum of the places with a 1 */       // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const x = num(n, 0, 255, 'n')
      const weights = [128, 64, 32, 16, 8, 4, 2, 1]
      const G = t.grid('g', [weights.map(String), weights.map(() => '·')], { label: `${x} in binary`, rowLabels: ['place', 'digit'] })
      t.step('start', `Write ${x} in binary. The places are worth 128, 64, …, 1, each twice the next. Go from the biggest place down.`, { n: x, left: x })
      let left = x
      const used: number[] = []
      for (let c = 0; c < 8; c++) {
        const w = weights[c]
        G.keep('found', 'dim').role(0, c, 'compare')
        if (w <= left) {
          left -= w
          used.push(w)
          G.set(1, c, '1')
          G.role(1, c, 'active')
          t.step('one', `${w} fits into what is left (${left + w}), so this digit is 1 and ${left + w} − ${w} = ${left} is left.`, { w, left })
          G.role(1, c, 'found').role(0, c, 'found')
        } else {
          G.set(1, c, '0')
          G.role(1, c, 'active')
          t.step('zero', `${w} is more than what is left (${left}), so this digit is 0.`, { w, left })
          G.role(1, c, 'dim').role(0, c, 'dim')
        }
      }
      G.keep('found', 'dim')
      t.step('done', `${x} = ${used.length ? used.join(' + ') : '0'}, so ${x} in binary is ${bin(x)}. Reading back works the same way: add the places that hold a 1.`, { n: x, binary: bin(x) })
    }),
}

/* ───────────────────────── 2. Two's complement ───────────────────────── */

export const bitTwos: Algorithm = {
  id: 'bit-twos',
  title: 'Negative numbers: flip the bits, add 1',
  blurb: 'In two’s complement the top bit is worth −128 (in a byte). To store −x, write x, flip every bit, and add 1.',
  legend: { active: 'the digit being added', compare: 'the digit above it', found: 'the sign bit', dim: 'unchanged' },
  inputs: [{ name: 'x', label: 'x (−128 to 127)', type: 'number', default: '-6' }],
  random: () => ({ x: String(rint(-128, 127)) }),
  code: {
    pseudo: `
if x ≥ 0: store x as it is              // @pos
bits ← binary of |x|                   // @abs
bits ← NOT bits   (flip every bit)     // @flip
bits ← bits + 1   (carry from the right)   // @add
// top bit worth −128: the value is x  @done`,
    cpp: `
uint8_t bits;
if (x >= 0) bits = x;                   // @pos
else {
    bits = -x;                          // @abs
    bits = ~bits;                       // @flip
    bits = bits + 1;                    // @add
}
// (int8_t)bits == x                    // @done`,
    java: `
int bits;
if (x >= 0) bits = x;                   // @pos
else {
    bits = -x;                          // @abs
    bits = ~bits & 0xFF;                // @flip
    bits = (bits + 1) & 0xFF;           // @add
}
// (byte) bits == x                     // @done`,
    python: `
if x >= 0: bits = x                     # @pos
else:
    bits = -x                           # @abs
    bits = ~bits & 0xFF                 # @flip
    bits = (bits + 1) & 0xFF            # @add
# bits - 256 if bits >= 128 else bits == x   # @done`,
    js: `
let bits;
if (x >= 0) bits = x;                   // @pos
else {
  bits = -x;                            // @abs
  bits = ~bits & 0xFF;                  // @flip
  bits = (bits + 1) & 0xFF;             // @add
}
// (bits << 24 >> 24) === x             // @done`,
    c: `
unsigned char bits;
if (x >= 0) bits = x;                   // @pos
else {
    bits = -x;                          // @abs
    bits = ~bits;                       // @flip
    bits = bits + 1;                    // @add
}
/* (signed char)bits == x */            // @done`,
  },
  run: ({ x }) =>
    trace((t) => {
      const v = num(x, -128, 127, 'x')
      const cols = ['−128', '64', '32', '16', '8', '4', '2', '1']
      const blank = cols.map(() => '·')
      const stored = v & 0xff
      const value = (bits: string[]) =>
        bits.map((b, c) => (b === '1' ? (c === 0 ? -128 : 128 >> c) : 0)).filter((w) => w !== 0)
      if (v >= 0) {
        const G = t.grid('g', [bitsOf(v)], { label: `${v} as a signed byte`, rowLabels: ['stored'] })
        G.role(0, 0, 'found')
        t.step('pos', `${v} is not negative, so it is stored in plain binary: ${bin(v)}. The sign bit (worth −128) is 0.`, { x: v, bits: bin(v) })
        const parts = value(bitsOf(v))
        t.step('done', `Check: ${parts.length ? parts.join(' + ') : '0'} = ${v}. Positive numbers look the same as unsigned ones.`, { x: v, bits: bin(v) })
        return
      }
      const a = -v
      const G = t.grid('g', [bitsOf(a), [...blank], [...blank]], { label: `Storing ${v} in a byte`, rowLabels: [`|x| = ${a}`, 'flipped', '+ 1'] })
      t.step('abs', `${v} is negative. Start from |x| = ${a}, which is ${bin(a)} in binary.`, { x: v, abs: a })
      const flipped = bitsOf(a).map((b) => (b === '1' ? '0' : '1'))
      flipped.forEach((b, c) => G.set(1, c, b))
      t.step('flip', `Flip every bit (NOT): ${bin(a)} becomes ${flipped.join('')}. This is −${a} − 1, one too small.`, { flipped: flipped.join('') })
      let carry = 1
      let c = 7
      while (c >= 0 && carry) {
        const s = Number(flipped[c]) + carry
        G.set(2, c, String(s & 1))
        G.keep('dim').role(1, c, 'compare').role(2, c, 'active')
        carry = s >> 1
        t.step('add', `Column ${cols[c]}: ${flipped[c]} + 1 = ${s === 2 ? '10' : '1'}: write ${s & 1}${carry ? ', carry 1 to the left' : ', no carry left'}.`, { carry })
        G.role(1, c, null).role(2, c, null)
        c--
      }
      for (let k = c; k >= 0; k--) {
        G.set(2, k, flipped[k])
        G.role(2, k, 'dim')
      }
      G.keep('dim').role(2, 0, 'found')
      const parts = value(bitsOf(stored))
      t.step('done', `${v} is stored as ${bin(stored)}. Check with the top bit worth −128: ${parts.join(' + ').replace('+ -', '− ')} = ${v}.`, { x: v, bits: bin(stored) })
    }),
}

/* ───────────────────────── 3. AND, OR, XOR column by column ───────────────────────── */

const OPS: Record<string, { sym: string; f: (a: number, b: number) => number; why: (a: number, b: number) => string }> = {
  AND: { sym: '&', f: (a, b) => a & b, why: (a, b) => (a & b ? 'both are 1' : 'not both are 1') },
  OR: { sym: '|', f: (a, b) => a | b, why: (a, b) => (a | b ? 'at least one is 1' : 'both are 0') },
  XOR: { sym: '^', f: (a, b) => a ^ b, why: (a, b) => (a ^ b ? 'exactly one is 1' : 'they are the same') },
}

export const bitOps: Algorithm = {
  id: 'bit-ops',
  title: 'AND, OR, XOR: one column at a time',
  blurb: 'Bitwise operators never carry. Each column of the answer depends only on the two bits above it.',
  legend: { compare: 'the two input bits', active: 'the answer bit', found: 'a 1 in the answer' },
  inputs: [
    { name: 'a', label: 'a (0 to 255)', type: 'number', default: '12' },
    { name: 'b', label: 'b (0 to 255)', type: 'number', default: '10' },
    { name: 'op', label: 'AND, OR or XOR', type: 'string', default: 'AND' },
  ],
  random: () => ({ a: String(rint(0, 255)), b: String(rint(0, 255)), op: ['AND', 'OR', 'XOR'][rint(0, 2)] }),
  code: {
    pseudo: `
for each bit position i:            // @start
  r[i] ← a[i] op b[i]               // @col
// r = a op b, no carries           @done`,
    cpp: `
int r = 0;                                      // @start
for (int i = 7; i >= 0; i--) {
    int x = a >> i & 1, y = b >> i & 1;
    r |= (x & y) << i;   // or |, ^              // @col
}
// r == (a & b)                                 // @done`,
    java: `
int r = 0;                                      // @start
for (int i = 7; i >= 0; i--) {
    int x = a >> i & 1, y = b >> i & 1;
    r |= (x & y) << i;   // or |, ^              // @col
}
// r == (a & b)                                 // @done`,
    python: `
r = 0                                           # @start
for i in range(7, -1, -1):
    x, y = a >> i & 1, b >> i & 1
    r |= (x & y) << i    # or |, ^               # @col
# r == a & b                                    # @done`,
    js: `
let r = 0;                                      // @start
for (let i = 7; i >= 0; i--) {
  const x = (a >> i) & 1, y = (b >> i) & 1;
  r |= (x & y) << i;     // or |, ^              // @col
}
// r === (a & b)                                // @done`,
    c: `
int r = 0;                                      // @start
for (int i = 7; i >= 0; i--) {
    int x = a >> i & 1, y = b >> i & 1;
    r |= (x & y) << i;   /* or |, ^ */           // @col
}
/* r == (a & b) */                              // @done`,
  },
  run: ({ a, b, op }) =>
    trace((t) => {
      const x = num(a, 0, 255, 'a')
      const y = num(b, 0, 255, 'b')
      const name = String(op ?? 'AND').trim().toUpperCase()
      const O = OPS[name]
      if (!O) throw new Error('Choose AND, OR or XOR.')
      const r = O.f(x, y)
      const G = t.grid('g', [bitsOf(x), bitsOf(y), bitsOf(0).map(() => '·')], { label: `a ${O.sym} b`, rowLabels: [`a = ${x}`, `b = ${y}`, `a ${O.sym} b`], colLabels: positions() })
      t.step('start', `${name} works on each bit position on its own. Line up a = ${bin(x)} and b = ${bin(y)} and go column by column.`, { a: x, b: y })
      for (let c = 0; c < 8; c++) {
        const p = (x >> (7 - c)) & 1
        const q = (y >> (7 - c)) & 1
        const v = O.f(p, q)
        G.set(2, c, String(v))
        G.keep('found').role(0, c, 'compare').role(1, c, 'compare').role(2, c, 'active')
        t.step('col', `Bit ${7 - c}: ${p} ${O.sym} ${q} = ${v}, because ${O.why(p, q)}.`, { i: 7 - c, bit: v })
        G.role(0, c, null).role(1, c, null).role(2, c, v ? 'found' : null)
      }
      G.keep('found')
      t.step('done', `a ${O.sym} b = ${bin(r)} = ${r}. No column looked at any other column: that is why bitwise operators are so fast.`, { result: r })
    }),
}

/* ───────────────────────── 4. AND of a range ───────────────────────── */

export const bitRangeAnd: Algorithm = {
  id: 'bit-range-and',
  title: 'AND of a whole range: keep the common prefix',
  blurb: 'Drop the lowest bit of l and r until they agree. Every dropped bit is 0 somewhere in the range, so only the shared prefix survives.',
  legend: { dim: 'dropped: becomes 0 somewhere in the range', found: 'the shared prefix' },
  inputs: [
    { name: 'l', label: 'l (0 to 255)', type: 'number', default: '26' },
    { name: 'r', label: 'r (l to 255)', type: 'number', default: '30' },
  ],
  random: () => {
    const l = rint(0, 240)
    return { l: String(l), r: String(Math.min(255, l + rint(0, 15))) }
  },
  code: {
    pseudo: `
s ← 0                                  // @start
while l ≠ r:
  l ← l >> 1; r ← r >> 1; s ← s + 1    // @shift
answer ← l << s                        // @done`,
    cpp: `
int s = 0;                                      // @start
while (l != r) { l >>= 1; r >>= 1; s++; }       // @shift
long long answer = (long long)l << s;           // @done`,
    java: `
int s = 0;                                      // @start
while (l != r) { l >>= 1; r >>= 1; s++; }       // @shift
long answer = l << s;                           // @done`,
    python: `
s = 0                                           # @start
while l != r: l >>= 1; r >>= 1; s += 1          # @shift
answer = l << s                                 # @done`,
    js: `
let s = 0;                                      // @start
while (l !== r) { l >>= 1; r >>= 1; s++; }      // @shift
const answer = l << s;                          // @done`,
    c: `
int s = 0;                                      // @start
while (l != r) { l >>= 1; r >>= 1; s++; }       // @shift
long long answer = (long long)l << s;           // @done`,
  },
  run: ({ l, r }) =>
    trace((t) => {
      const lo = num(l, 0, 255, 'l')
      const hi = num(r, lo, 255, 'r')
      const G = t.grid('g', [bitsOf(lo), bitsOf(hi), bitsOf(0).map(() => '·')], { label: `AND of ${lo} … ${hi}`, rowLabels: [`l = ${lo}`, `r = ${hi}`, 'answer'], colLabels: positions() })
      t.step('start', `AND of every number from ${lo} to ${hi}. Looping is slow for big ranges; look at l and r only.`, { l: lo, r: hi, s: 0 })
      let a = lo
      let b = hi
      let s = 0
      while (a !== b) {
        const c = 7 - s
        G.role(0, c, 'dim').role(1, c, 'dim')
        a >>= 1
        b >>= 1
        s++
        t.step('shift', `l and r still differ, so drop bit ${s - 1}: somewhere between them it is 0, and one 0 makes the AND 0. Now l = ${a}, r = ${b} (shifted ${s}).`, { l: a, r: b, s })
      }
      const ans = a << s
      for (let c = 0; c < 8; c++) {
        G.set(2, c, String((ans >> (7 - c)) & 1))
        if (c < 8 - s) G.role(0, c, 'found').role(1, c, 'found').role(2, c, 'found')
        else G.role(2, c, 'dim')
      }
      t.step('done', `l = r = ${a}: the shared prefix. Put back ${s} zero${s === 1 ? '' : 's'}: ${a} << ${s} = ${ans} = ${bin(ans)}. That is the AND of the whole range.`, { answer: ans, s })
    }),
}

/* ───────────────────────── 5. Shifts ───────────────────────── */

export const bitShift: Algorithm = {
  id: 'bit-shift',
  title: 'Shifting: ×2 and ÷2 in one step',
  blurb: 'A left shift slides every bit one place up and puts a 0 at the bottom: the number doubles. A right shift drops the last bit: it halves, rounding down.',
  legend: { new: 'the new 0 that came in', removed: 'the bit that falls off' },
  inputs: [
    { name: 'x', label: 'x (0 to 255)', type: 'number', default: '13' },
    { name: 'k', label: 'k (0 to 4)', type: 'number', default: '3' },
    { name: 'dir', label: 'left or right', type: 'string', default: 'left' },
  ],
  random: () => ({ x: String(rint(1, 255)), k: String(rint(1, 4)), dir: Math.random() < 0.5 ? 'left' : 'right' }),
  code: {
    pseudo: `
// x << k = x · 2^k,  x >> k = ⌊x / 2^k⌋   @start
repeat k times:
  left:  slide up, new 0 at the bottom     // @shift
  right: slide down, the last bit falls off   // @drop
// done                                    @done`,
    cpp: `
long long y = x;                       // @start
for (int i = 0; i < k; i++) {
    if (left) y <<= 1;                 // @shift
    else y >>= 1;                      // @drop
}
// y == (left ? x << k : x >> k)       // @done`,
    java: `
long y = x;                            // @start
for (int i = 0; i < k; i++) {
    if (left) y <<= 1;                 // @shift
    else y >>= 1;                      // @drop
}
// y == (left ? x << k : x >> k)       // @done`,
    python: `
y = x                                  # @start
for _ in range(k):
    if left: y <<= 1                   # @shift
    else: y >>= 1                      # @drop
# y == (x << k if left else x >> k)    # @done`,
    js: `
let y = x;                             // @start
for (let i = 0; i < k; i++) {
  if (left) y <<= 1;                   // @shift
  else y >>= 1;                        // @drop
}
// y === (left ? x << k : x >> k)      // @done`,
    c: `
long long y = x;                       // @start
for (int i = 0; i < k; i++) {
    if (left) y <<= 1;                 // @shift
    else y >>= 1;                      // @drop
}
/* y == (left ? x << k : x >> k) */    // @done`,
  },
  run: ({ x, k, dir }) =>
    trace((t) => {
      const v = num(x, 0, 255, 'x')
      const kk = num(k, 0, 4, 'k')
      const d = String(dir ?? 'left').trim().toLowerCase()
      if (d !== 'left' && d !== 'right') throw new Error('Direction must be left or right.')
      const W = 12
      const A = t.array('bits', bitsOf(v, W), { label: `${v} in ${W} bits`, dense: true })
      t.step('start', d === 'left' ? `Shift ${v} = ${bin(v, W)} left by ${kk}. Each step should double it.` : `Shift ${v} = ${bin(v, W)} right by ${kk}. Each step should halve it, rounding down.`, { x: v, k: kk })
      let y = v
      for (let i = 0; i < kk; i++) {
        A.clear()
        if (d === 'left') {
          A.remove(0)
          A.push('0')
          A.role(W - 1, 'new')
          y <<= 1
          t.step('shift', `Every bit slides one place up and a 0 comes in at the bottom: ${y >> 1} × 2 = ${y}.`, { y })
        } else {
          A.role(W - 1, 'removed')
          const lost = y & 1
          t.step('drop', `The last bit (${lost}) falls off${lost ? ': that is the remainder thrown away' : ''}.`, { y })
          A.remove(W - 1)
          A.insert(0, '0')
          A.clear().role(0, 'new')
          y >>= 1
          t.step('shift', `Everything slides down one place: ⌊${lost ? 2 * y + 1 : 2 * y} / 2⌋ = ${y}.`, { y })
        }
      }
      A.clear()
      t.step('done', d === 'left' ? `${v} << ${kk} = ${v} × ${1 << kk} = ${y}.` : `${v} >> ${kk} = ⌊${v} / ${1 << kk}⌋ = ${y}.`, { result: y })
    }),
}

/* ───────────────────────── 6. Masks ───────────────────────── */

export const bitMasks: Algorithm = {
  id: 'bit-masks',
  title: 'Masks: set, clear, toggle and test one bit',
  blurb: 'Build a mask with a single 1 at bit i, then one operator does the job: OR sets, AND with the flipped mask clears, XOR toggles, AND tests.',
  legend: { compare: 'bit i of x', active: 'bit i of the answer', found: 'a 1 in the mask' },
  inputs: [
    { name: 'x', label: 'x (0 to 255)', type: 'number', default: '82' },
    { name: 'i', label: 'bit i (0 to 7)', type: 'number', default: '3' },
    { name: 'op', label: 'set, clear, toggle or test', type: 'string', default: 'set' },
  ],
  random: () => ({ x: String(rint(0, 255)), i: String(rint(0, 7)), op: ['set', 'clear', 'toggle', 'test'][rint(0, 3)] }),
  code: {
    pseudo: `
// change bit i of x              @start
mask ← 1 << i                    // @mask
set:    x ← x | mask             // @set
clear:  x ← x & ~mask            // @clear
toggle: x ← x ^ mask             // @toggle
test:   (x & mask) ≠ 0           // @test
// one bit changed, the rest kept   @done`,
    cpp: `
// change bit i of x             // @start
int mask = 1 << i;               // @mask
x |= mask;                       // @set
x &= ~mask;                      // @clear
x ^= mask;                       // @toggle
bool on = (x & mask) != 0;       // @test
// every other bit is unchanged    // @done`,
    java: `
// change bit i of x             // @start
int mask = 1 << i;               // @mask
x |= mask;                       // @set
x &= ~mask;                      // @clear
x ^= mask;                       // @toggle
boolean on = (x & mask) != 0;    // @test
// every other bit is unchanged    // @done`,
    python: `
# change bit i of x              # @start
mask = 1 << i                    # @mask
x |= mask                        # @set
x &= ~mask                       # @clear
x ^= mask                        # @toggle
on = (x & mask) != 0             # @test
# every other bit is unchanged     # @done`,
    js: `
// change bit i of x             // @start
const mask = 1 << i;             // @mask
x |= mask;                       // @set
x &= ~mask;                      // @clear
x ^= mask;                       // @toggle
const on = (x & mask) !== 0;     // @test
// every other bit is unchanged    // @done`,
    c: `
/* change bit i of x */          // @start
int mask = 1 << i;               // @mask
x |= mask;                       // @set
x &= ~mask;                      // @clear
x ^= mask;                       // @toggle
int on = (x & mask) != 0;        // @test
/* every other bit is unchanged */ // @done`,
  },
  run: ({ x, i, op }) =>
    trace((t) => {
      const v = num(x, 0, 255, 'x')
      const b = num(i, 0, 7, 'i')
      const o = String(op ?? 'set').trim().toLowerCase()
      if (!['set', 'clear', 'toggle', 'test'].includes(o)) throw new Error('Choose set, clear, toggle or test.')
      const c = 7 - b
      const mask = 1 << b
      const shown = o === 'clear' ? ~mask & 0xff : mask
      const label = { set: 'x | mask', clear: 'x & ~mask', toggle: 'x ^ mask', test: 'x & mask' }[o]!
      const G = t.grid('g', [bitsOf(v), bitsOf(0).map(() => '·'), bitsOf(0).map(() => '·')], { label: `${o} bit ${b} of ${v}`, rowLabels: [`x = ${v}`, o === 'clear' ? '~mask' : 'mask', label], colLabels: positions() })
      G.role(0, c, 'compare')
      t.step('start', `x = ${v} = ${bin(v)}. Bit ${b} is ${(v >> b) & 1}. We want to ${o} it without touching any other bit.`, { x: v, i: b })
      G.clear()
      bitsOf(shown).forEach((bit, k) => G.set(1, k, bit))
      G.role(1, c, 'found')
      t.step('mask', o === 'clear' ? `mask = 1 << ${b} = ${bin(mask)}. Flip it: ~mask = ${bin(shown)}, a 0 only at bit ${b}.` : `mask = 1 << ${b} = ${bin(mask)}: a single 1, at bit ${b}.`, { mask })
      const r = o === 'set' ? v | mask : o === 'clear' ? v & ~mask : o === 'toggle' ? v ^ mask : v & mask
      bitsOf(r).forEach((bit, k) => G.set(2, k, bit))
      G.role(0, c, 'compare').role(2, c, 'active')
      const before = (v >> b) & 1
      const why = {
        set: `OR with 1 forces bit ${b} to 1 (it was ${before}); OR with 0 leaves every other bit alone.`,
        clear: `AND with 0 forces bit ${b} to 0 (it was ${before}); AND with 1 leaves every other bit alone.`,
        toggle: `XOR with 1 flips bit ${b} from ${before} to ${before ^ 1}; XOR with 0 changes nothing else.`,
        test: `AND with the mask wipes every other bit. What is left is ${r ? 'not zero, so bit ' + b + ' is 1' : 'zero, so bit ' + b + ' is 0'}.`,
      }[o]!
      t.step(o, `${label} = ${bin(r)} = ${r}. ${why}`, { result: r })
      G.clear()
      for (let k = 0; k < 8; k++) if (k !== c && o !== 'test') G.role(2, k, 'found')
      G.role(2, c, o === 'test' ? 'found' : null)
      t.step('done', o === 'test' ? `Bit ${b} of ${v} is ${(v >> b) & 1}. x itself was not changed.` : `Only bit ${b} changed (${before} → ${(r >> b) & 1}). Every other column of the answer matches x: the mask touched nothing else.`, { x: o === 'test' ? v : r })
    }),
}

/* ───────────────────────── 7. n & (n − 1) ───────────────────────── */

export const bitPow2: Algorithm = {
  id: 'bit-pow2',
  title: 'n & (n − 1): drop the lowest 1 bit',
  blurb: 'Subtracting 1 flips the lowest 1 and every 0 below it. AND with n wipes exactly that block, so a power of two (one 1 bit) becomes 0.',
  legend: { compare: 'the lowest 1 bit of n', dim: 'the flipped block', found: 'bits that survive' },
  inputs: [{ name: 'n', label: 'n (1 to 255)', type: 'number', default: '40' }],
  random: () => ({ n: String(Math.random() < 0.4 ? 1 << rint(0, 7) : rint(1, 255)) }),
  code: {
    pseudo: `
// n in binary               @start
m ← n − 1                    // @minus
r ← n & m                    // @and
power of two ⇔ n > 0 and r = 0   // @verdict`,
    cpp: `
// n in binary                          // @start
int m = n - 1;                          // @minus
int r = n & m;                          // @and
bool pow2 = n > 0 && r == 0;            // @verdict`,
    java: `
// n in binary                          // @start
int m = n - 1;                          // @minus
int r = n & m;                          // @and
boolean pow2 = n > 0 && r == 0;         // @verdict`,
    python: `
# n in binary                           # @start
m = n - 1                               # @minus
r = n & m                               # @and
pow2 = n > 0 and r == 0                 # @verdict`,
    js: `
// n in binary                          // @start
const m = n - 1;                        // @minus
const r = n & m;                        // @and
const pow2 = n > 0 && r === 0;          // @verdict`,
    c: `
/* n in binary */                       // @start
int m = n - 1;                          // @minus
int r = n & m;                          // @and
int pow2 = n > 0 && r == 0;             // @verdict`,
  },
  run: ({ n }) =>
    trace((t) => {
      const v = num(n, 1, 255, 'n')
      const low = v & -v
      const lc = 7 - Math.log2(low)
      const G = t.grid('g', [bitsOf(v), bitsOf(0).map(() => '·'), bitsOf(0).map(() => '·')], { label: `n & (n − 1) for n = ${v}`, rowLabels: [`n = ${v}`, `n − 1 = ${v - 1}`, 'n & (n − 1)'], colLabels: positions() })
      t.step('start', `n = ${v} = ${bin(v)}. Is it a power of two, a number with a single 1 bit? One subtraction and one AND will tell.`, { n: v })
      bitsOf(v - 1).forEach((bit, k) => G.set(1, k, bit))
      G.role(0, lc, 'compare')
      for (let c = lc; c < 8; c++) G.role(1, c, 'dim')
      t.step('minus', `n − 1 borrows from the lowest 1 bit (bit ${7 - lc}): that bit becomes 0 and the ${7 - lc} zero${7 - lc === 1 ? '' : 's'} below it become 1. Everything above stays.`, { n: v, 'n-1': v - 1 })
      const r = v & (v - 1)
      bitsOf(r).forEach((bit, k) => G.set(2, k, bit))
      G.clear()
      for (let c = 0; c < 8; c++) if ((r >> (7 - c)) & 1) G.role(2, c, 'found')
      for (let c = lc; c < 8; c++) G.role(2, c, 'dim')
      t.step('and', `AND keeps a bit only where both rows have 1. The flipped block never does, so it is wiped: n & (n − 1) = ${bin(r)} = ${r}, which is n without its lowest 1 bit (worth ${low}).`, { result: r })
      t.step('verdict', r === 0 ? `Nothing is left, so ${v} had a single 1 bit: it is a power of two (2^${Math.log2(v)}).` : `Bits are left over, so ${v} had more than one 1 bit: not a power of two. (And n − (n & (n − 1)) = ${low} is its lowest bit, the same as n & −n.)`, { pow2: r === 0 })
    }),
}

export const algorithms1: Algorithm[] = [bitPlaceValue, bitTwos, bitOps, bitRangeAnd, bitShift, bitMasks, bitPow2]
