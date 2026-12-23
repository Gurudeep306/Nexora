import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rint } from '../../../algorithms/util'
import { bin, bitsOf, num, positions } from './algorithms1'

/* Bit manipulation — animations, part 2: XOR tricks, counting bits, subsets as masks, and interview tricks. */

/** Numbers from an array input, each a whole number in [lo, hi], at most max of them. */
const nums = (v: unknown, lo: number, hi: number, max: number, name: string): number[] => {
  const a = Array.isArray(v) ? v.map(Number) : String(v ?? '').split(/[\s,]+/).filter(Boolean).map(Number)
  if (!a.length) throw new Error(`Type some numbers for ${name}.`)
  if (a.length > max) throw new Error(`At most ${max} numbers for ${name}.`)
  for (const x of a) if (!Number.isInteger(x) || x < lo || x > hi) throw new Error(`Every number in ${name} must be a whole number from ${lo} to ${hi}.`)
  return a
}
const shuffle = <T,>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rint(0, i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
/** Pairs of distinct values plus the given singles, shuffled. */
const pairsPlus = (pairs: number, singles: number, hi: number): number[] => {
  const vals = shuffle(Array.from({ length: hi }, (_, k) => k + 1)).slice(0, pairs + singles)
  return shuffle([...vals.slice(0, pairs).flatMap((v) => [v, v]), ...vals.slice(pairs)])
}

/* ───────────────────────── 1. XOR cancels pairs ───────────────────────── */

export const bitXorCancel: Algorithm = {
  id: 'bit-xor-cancel',
  title: 'XOR everything: the pairs cancel',
  blurb: 'a ^ a = 0 and a ^ 0 = a, in any order. XOR the whole array and each pair wipes itself out; the number without a partner is left.',
  legend: { active: 'XORed in now', dim: 'already XORed in', found: 'the number left over' },
  inputs: [{ name: 'arr', label: 'Numbers (pairs and one single, 1 to 15)', type: 'array', default: '5 3 9 3 5', maxLen: 9 }],
  random: () => ({ arr: list(pairsPlus(rint(1, 4), 1, 15)) }),
  code: {
    pseudo: `
x ← 0                       // @start
for v in a: x ← x ^ v       // @xor
return x                    // @done`,
    cpp: `
int x = 0;                          // @start
for (int v : a) x ^= v;             // @xor
return x;                           // @done`,
    java: `
int x = 0;                          // @start
for (int v : a) x ^= v;             // @xor
return x;                           // @done`,
    python: `
x = 0                               # @start
for v in a: x ^= v                  # @xor
return x                            # @done`,
    js: `
let x = 0;                          // @start
for (const v of a) x ^= v;          // @xor
return x;                           // @done`,
    c: `
int x = 0;                          // @start
for (int i = 0; i < n; i++) x ^= a[i];   // @xor
return x;                           // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 15, 9, 'the array')
      const A = t.array('a', a, { label: 'a' })
      const G = t.grid('x', [bitsOf(0, 4)], { label: 'x in binary', rowLabels: ['x'], colLabels: ['8', '4', '2', '1'] })
      t.step('start', 'x starts at 0, which changes nothing when XORed in.', { x: 0 })
      let x = 0
      a.forEach((v, i) => {
        const was = x
        x ^= v
        bitsOf(x, 4).forEach((b, c) => G.set(0, c, b))
        A.role(i, 'active')
        const seen = a.slice(0, i).includes(v) && a.slice(0, i).filter((u) => u === v).length % 2 === 1
        t.step('xor', `x = ${was} ^ ${v} = ${bin(was, 4)} ^ ${bin(v, 4)} = ${bin(x, 4)} = ${x}.${seen ? ` ${v} came before, so its bits flip back: the pair has cancelled.` : ''}`, { v, x })
        A.role(i, 'dim')
      })
      a.forEach((v, i) => A.role(i, v === x && a.filter((u) => u === v).length % 2 === 1 ? 'found' : 'dim'))
      t.step('done', `Every pair XORed to 0, so x = ${x} is the number without a partner. One pass, one variable.`, { answer: x })
    }),
}

/* ───────────────────────── 2. Two singles: split by a differing bit ───────────────────────── */

export const bitTwoSingles: Algorithm = {
  id: 'bit-two-singles',
  title: 'Two singles: split by a bit where they differ',
  blurb: 'XOR everything to get p ^ q. Any 1 bit in it is a bit where p and q differ, so split the numbers by that bit: each group holds one single and whole pairs.',
  legend: { active: 'placed now', compare: 'being XORed in', found: 'a single' },
  inputs: [{ name: 'arr', label: 'Numbers (pairs and two singles, 1 to 15)', type: 'array', default: '1 2 1 3 2 5', maxLen: 10 }],
  random: () => ({ arr: list(pairsPlus(rint(1, 3), 2, 15)) }),
  code: {
    pseudo: `
x ← XOR of all numbers      // @xor
low ← x & −x                // @low
for v in a: put v in group (v & low ≠ 0)   // @split
p ← XOR of group 1; q ← XOR of group 0     // @done`,
    cpp: `
int x = 0; for (int v : a) x ^= v;          // @xor
int low = x & -x;                           // @low
int p = 0, q = 0;
for (int v : a) (v & low ? p : q) ^= v;     // @split
// p and q are the singles                  // @done`,
    java: `
int x = 0; for (int v : a) x ^= v;          // @xor
int low = x & -x;                           // @low
int p = 0, q = 0;
for (int v : a) if ((v & low) != 0) p ^= v; else q ^= v;   // @split
// p and q are the singles                  // @done`,
    python: `
x = 0
for v in a: x ^= v                          # @xor
low = x & -x                                # @low
p = q = 0
for v in a:
    if v & low: p ^= v
    else: q ^= v                            # @split
# p and q are the singles                   # @done`,
    js: `
let x = 0; for (const v of a) x ^= v;       // @xor
const low = x & -x;                         // @low
let p = 0, q = 0;
for (const v of a) if (v & low) p ^= v; else q ^= v;   // @split
// p and q are the singles                  // @done`,
    c: `
int x = 0; for (int i = 0; i < n; i++) x ^= a[i];   // @xor
int low = x & -x;                           // @low
int p = 0, q = 0;
for (int i = 0; i < n; i++) if (a[i] & low) p ^= a[i]; else q ^= a[i];   // @split
/* p and q are the singles */               // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 15, 10, 'the array')
      const x = a.reduce((s, v) => s ^ v, 0)
      if (x === 0) throw new Error('Give exactly two numbers without a partner (and they must differ).')
      const A = t.array('a', a, { label: 'a' })
      t.step('xor', `XOR of everything: the pairs cancel, leaving p ^ q = ${x} = ${bin(x, 4)}. Not the answer yet, but it is not 0, so p and q differ somewhere.`, { x })
      const low = x & -x
      t.step('low', `low = x & −x = ${low} = ${bin(low, 4)}: bit ${Math.log2(low)} is 1 in one single and 0 in the other. Split every number by that bit.`, { low })
      const G1 = t.array('g1', [], { label: `bit ${Math.log2(low)} set` })
      const G0 = t.array('g0', [], { label: `bit ${Math.log2(low)} clear` })
      let p = 0
      let q = 0
      a.forEach((v, i) => {
        A.role(i, 'compare')
        const into = v & low ? G1 : G0
        G1.clear()
        G0.clear()
        into.push(v)
        into.role(into.values().length - 1, 'active')
        if (v & low) p ^= v
        else q ^= v
        t.step('split', `${v} = ${bin(v, 4)}: bit ${Math.log2(low)} is ${v & low ? 1 : 0}, so it goes to the ${v & low ? 'first' : 'second'} group. Both copies of a pair always land together.`, { v, p, q })
        A.role(i, 'dim')
      })
      G1.clear()
      G0.clear()
      G1.values().forEach((v, k) => v === p && G1.role(k, 'found'))
      G0.values().forEach((v, k) => v === q && G0.role(k, 'found'))
      t.step('done', `XOR each group: the pairs cancel inside it, leaving p = ${p} and q = ${q}. Two passes, O(1) memory.`, { p, q })
    }),
}

/* ───────────────────────── 3. Prefix XOR ───────────────────────── */

export const bitXorPrefix: Algorithm = {
  id: 'bit-xor-prefix',
  title: 'Prefix XOR: any range in one step',
  blurb: 'p[i] is the XOR of the first i numbers. XOR undoes itself, so the range l..r is p[r] ^ p[l − 1]: the shared beginning cancels.',
  legend: { compare: 'p[r] and p[l − 1]', active: 'written now', found: 'the range asked about' },
  inputs: [
    { name: 'arr', label: 'Numbers (0 to 15)', type: 'array', default: '3 6 1 7 2 5', maxLen: 8 },
    { name: 'l', label: 'l (from 1)', type: 'number', default: '2' },
    { name: 'r', label: 'r', type: 'number', default: '5' },
  ],
  random: () => {
    const n = rint(4, 8)
    const l = rint(1, n)
    return { arr: list(Array.from({ length: n }, () => rint(0, 15))), l: String(l), r: String(rint(l, n)) }
  },
  code: {
    pseudo: `
p[0] ← 0                              // @start
for i in 1..n: p[i] ← p[i−1] ^ a[i]   // @build
answer ← p[r] ^ p[l−1]                // @query`,
    cpp: `
vector<int> p(n + 1, 0);                        // @start
for (int i = 1; i <= n; i++) p[i] = p[i - 1] ^ a[i];   // @build
int answer = p[r] ^ p[l - 1];                   // @query`,
    java: `
int[] p = new int[n + 1];                       // @start
for (int i = 1; i <= n; i++) p[i] = p[i - 1] ^ a[i];   // @build
int answer = p[r] ^ p[l - 1];                   // @query`,
    python: `
p = [0] * (n + 1)                               # @start
for i in range(1, n + 1): p[i] = p[i - 1] ^ a[i]   # @build
answer = p[r] ^ p[l - 1]                        # @query`,
    js: `
const p = new Array(n + 1).fill(0);             // @start
for (let i = 1; i <= n; i++) p[i] = p[i - 1] ^ a[i];   // @build
const answer = p[r] ^ p[l - 1];                 // @query`,
    c: `
int p[N + 1]; p[0] = 0;                         // @start
for (int i = 1; i <= n; i++) p[i] = p[i - 1] ^ a[i];   // @build
int answer = p[r] ^ p[l - 1];                   // @query`,
  },
  run: ({ arr, l, r }) =>
    trace((t) => {
      const a = nums(arr, 0, 15, 8, 'the array')
      const n = a.length
      const lo = num(l, 1, n, 'l')
      const hi = num(r, lo, n, 'r')
      const A = t.array('a', a, { label: 'a[1..n]' })
      const P = t.array('p', [0], { label: 'p[0..n]' })
      P.role(0, 'active')
      t.step('start', 'p[0] = 0: the XOR of no numbers at all.', { 'p[0]': 0 })
      let acc = 0
      a.forEach((v, i) => {
        const was = acc
        acc ^= v
        P.clear().push(acc)
        P.role(i + 1, 'active')
        A.clear().role(i, 'compare')
        t.step('build', `p[${i + 1}] = p[${i}] ^ a[${i + 1}] = ${was} ^ ${v} = ${acc}.`, { i: i + 1, ['p[i]']: acc })
      })
      const p = P.values().map(Number)
      A.clear()
      P.clear().role(hi, 'compare').role(lo - 1, 'compare')
      for (let k = lo - 1; k < hi; k++) A.role(k, 'found')
      t.step('query', `XOR of a[${lo}..${hi}] = p[${hi}] ^ p[${lo - 1}] = ${p[hi]} ^ ${p[lo - 1]} = ${p[hi] ^ p[lo - 1]}. p[${hi}] holds a[1..${hi}], p[${lo - 1}] holds a[1..${lo - 1}]; that shared part cancels.`, { answer: p[hi] ^ p[lo - 1] })
    }),
}

/* ───────────────────────── 4. Kernighan's popcount ───────────────────────── */

export const bitKernighan: Algorithm = {
  id: 'bit-kernighan',
  title: 'Counting 1 bits: one step per 1',
  blurb: 'n & (n − 1) clears the lowest 1 bit. Repeat until n is 0 and count the steps: the loop runs once per 1 bit, not once per bit.',
  legend: { removed: 'the 1 bit cleared now', found: 'a 1 still to count', dim: 'already counted' },
  inputs: [{ name: 'n', label: 'n (1 to 255)', type: 'number', default: '108' }],
  random: () => ({ n: String(rint(1, 255)) }),
  code: {
    pseudo: `
count ← 0                        // @start
while n ≠ 0:
  n ← n & (n − 1); count ← count + 1   // @clear
return count                     // @done`,
    cpp: `
int count = 0;                              // @start
while (n) { n &= n - 1; count++; }          // @clear
return count;                               // @done`,
    java: `
int count = 0;                              // @start
while (n != 0) { n &= n - 1; count++; }     // @clear
return count;                               // @done`,
    python: `
count = 0                                   # @start
while n: n &= n - 1; count += 1             # @clear
return count                                # @done`,
    js: `
let count = 0;                              // @start
while (n) { n &= n - 1; count++; }          // @clear
return count;                               // @done`,
    c: `
int count = 0;                              // @start
while (n) { n &= n - 1; count++; }          // @clear
return count;                               // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const v = num(n, 1, 255, 'n')
      const A = t.array('bits', bitsOf(v), { label: `n = ${v}`, dense: true })
      for (let c = 0; c < 8; c++) if ((v >> (7 - c)) & 1) A.role(c, 'found')
      t.step('start', `n = ${bin(v)}. Count its 1 bits without looking at the zeros.`, { n: v, count: 0 })
      let x = v
      let count = 0
      while (x) {
        const low = x & -x
        const c = 7 - Math.log2(low)
        A.role(c, 'removed')
        const was = x
        x &= x - 1
        count++
        t.step('clear', `n & (n − 1) = ${bin(was)} & ${bin(was - 1)} = ${bin(x)}: the lowest 1 (bit ${7 - c}) is gone. count = ${count}.`, { n: x, count })
        A.set(c, '0')
        A.role(c, 'dim')
      }
      t.step('done', `n is 0 after ${count} step${count === 1 ? '' : 's'}, so ${v} has ${count} one bit${count === 1 ? '' : 's'}. A plain loop over all 8 bits would take 8 steps.`, { count })
    }),
}

/* ───────────────────────── 5. Bit counts table ───────────────────────── */

export const bitCountTable: Algorithm = {
  id: 'bit-count-table',
  title: 'Bit counts from 0 to n, reusing answers',
  blurb: 'i >> 1 is i without its last bit, and it is smaller, so its count is already known. bits[i] = bits[i >> 1] + (i & 1).',
  legend: { compare: 'bits[i >> 1], already known', new: 'bits[i], written now' },
  inputs: [{ name: 'n', label: 'n (1 to 15)', type: 'number', default: '10' }],
  random: () => ({ n: String(rint(5, 15)) }),
  code: {
    pseudo: `
bits[0] ← 0                             // @start
for i in 1..n:
  bits[i] ← bits[i >> 1] + (i & 1)      // @fill
// one step per number                  @done`,
    cpp: `
vector<int> bits(n + 1, 0);                     // @start
for (int i = 1; i <= n; i++)
    bits[i] = bits[i >> 1] + (i & 1);           // @fill
// O(n) in all                                  // @done`,
    java: `
int[] bits = new int[n + 1];                    // @start
for (int i = 1; i <= n; i++)
    bits[i] = bits[i >> 1] + (i & 1);           // @fill
// O(n) in all                                  // @done`,
    python: `
bits = [0] * (n + 1)                            # @start
for i in range(1, n + 1):
    bits[i] = bits[i >> 1] + (i & 1)            # @fill
# O(n) in all                                   # @done`,
    js: `
const bits = new Array(n + 1).fill(0);          // @start
for (let i = 1; i <= n; i++)
  bits[i] = bits[i >> 1] + (i & 1);             // @fill
// O(n) in all                                  // @done`,
    c: `
int bits[N + 1]; bits[0] = 0;                   // @start
for (int i = 1; i <= n; i++)
    bits[i] = bits[i >> 1] + (i & 1);           // @fill
/* O(n) in all */                               // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = num(n, 1, 15, 'n')
      const B = t.array('bits', [0], { label: 'bits[0..n]' })
      t.step('start', 'bits[0] = 0: zero has no 1 bits.', { i: 0 })
      const bits = [0]
      for (let i = 1; i <= N; i++) {
        bits.push(bits[i >> 1] + (i & 1))
        B.clear().push(bits[i])
        B.role(i, 'new').role(i >> 1, 'compare').arrow(i >> 1, i, `+${i & 1}`)
        t.step('fill', `i = ${i} = ${bin(i, 4)}. Drop the last bit: ${bin(i >> 1, 4)} = ${i >> 1}, which has ${bits[i >> 1]}. The dropped bit is ${i & 1}, so bits[${i}] = ${bits[i >> 1]} + ${i & 1} = ${bits[i]}.`, { i, 'bits[i]': bits[i] })
      }
      B.clear()
      t.step('done', `All ${N + 1} counts with one addition each: O(n), no inner loop.`, { n: N })
    }),
}

/* ───────────────────────── 6. Count by columns ───────────────────────── */

export const bitColumns: Algorithm = {
  id: 'bit-columns',
  title: 'Count by columns, not by pairs',
  blurb: 'At one bit position, c numbers have a 1 and n − c have a 0, so c · (n − c) pairs differ there. Add that over the columns: the total Hamming distance, without looking at any pair.',
  legend: { compare: 'the column counted now', found: 'a 1 in that column' },
  inputs: [{ name: 'arr', label: 'Numbers (0 to 15)', type: 'array', default: '4 14 2 7', maxLen: 6 }],
  random: () => ({ arr: list(Array.from({ length: rint(3, 6) }, () => rint(0, 15))) }),
  code: {
    pseudo: `
total ← 0                                   // @start
for each bit b:
  c ← how many numbers have bit b set
  total ← total + c · (n − c)               // @col
return total                                // @done`,
    cpp: `
long long total = 0;                            // @start
for (int b = 0; b < 31; b++) {
    long long c = 0;
    for (int v : a) c += v >> b & 1;
    total += c * (n - c);                       // @col
}
return total;                                   // @done`,
    java: `
long total = 0;                                 // @start
for (int b = 0; b < 31; b++) {
    long c = 0;
    for (int v : a) c += v >> b & 1;
    total += c * (n - c);                       // @col
}
return total;                                   // @done`,
    python: `
total = 0                                       # @start
for b in range(31):
    c = sum(v >> b & 1 for v in a)
    total += c * (n - c)                        # @col
return total                                    # @done`,
    js: `
let total = 0;                                  // @start
for (let b = 0; b < 31; b++) {
  let c = 0;
  for (const v of a) c += (v >> b) & 1;
  total += c * (n - c);                         // @col
}
return total;                                   // @done`,
    c: `
long long total = 0;                            // @start
for (int b = 0; b < 31; b++) {
    long long c = 0;
    for (int i = 0; i < n; i++) c += a[i] >> b & 1;
    total += c * (n - c);                       // @col
}
return total;                                   // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 0, 15, 6, 'the array')
      const n = a.length
      const G = t.grid('g', a.map((v) => bitsOf(v, 4)), { label: 'one row per number', rowLabels: a.map(String), colLabels: ['bit 3', 'bit 2', 'bit 1', 'bit 0'] })
      t.step('start', `${n} numbers make ${(n * (n - 1)) / 2} pairs. Instead of comparing each pair, count each column once.`, { n, total: 0 })
      let total = 0
      for (let c = 3; c >= 0; c--) {
        G.clear()
        let ones = 0
        a.forEach((v, r) => {
          if ((v >> (3 - c)) & 1) {
            ones++
            G.role(r, c, 'found')
          }
        })
        total += ones * (n - ones)
        t.step('col', `Bit ${3 - c}: ${ones} number${ones === 1 ? ' has' : 's have'} a 1, ${n - ones} a 0. Every 1 with every 0 is a pair that differs here: ${ones} × ${n - ones} = ${ones * (n - ones)}. total = ${total}.`, { bit: 3 - c, c: ones, total })
      }
      G.clear()
      t.step('done', `Total Hamming distance = ${total}. Columns × numbers work, O(31 · n), instead of O(n²) pairs. The same column count, taken mod 3, finds the one number among triples.`, { total })
    }),
}

/* ───────────────────────── 7. Subsets as bitmasks ───────────────────────── */

export const bitSubsets: Algorithm = {
  id: 'bit-subsets',
  title: 'Every subset is a number',
  blurb: 'With n items, bit i of a mask says whether item i is taken. Counting from 0 to 2ⁿ − 1 visits every subset once, with no recursion.',
  legend: { found: 'taken by this mask' },
  inputs: [
    { name: 'arr', label: 'Items (up to 4 numbers)', type: 'array', default: '3 5 2 7', maxLen: 4 },
    { name: 'S', label: 'Target sum', type: 'number', default: '10' },
  ],
  random: () => {
    const a = Array.from({ length: rint(3, 4) }, () => rint(1, 9))
    return { arr: list(a), S: String(a.filter(() => Math.random() < 0.5).reduce((s, v) => s + v, 0) || a[0]) }
  },
  code: {
    pseudo: `
for mask in 0 .. 2ⁿ − 1:                      // @start
  sum ← Σ a[i] over bits i set in mask      // @mask
  if sum = S: count it                      // @hit
// 2ⁿ subsets checked                       @done`,
    cpp: `
int count = 0;                                  // @start
for (int mask = 0; mask < (1 << n); mask++) {
    int sum = 0;
    for (int i = 0; i < n; i++) if (mask >> i & 1) sum += a[i];   // @mask
    if (sum == S) count++;                      // @hit
}
// 2^n subsets checked                          // @done`,
    java: `
int count = 0;                                  // @start
for (int mask = 0; mask < (1 << n); mask++) {
    int sum = 0;
    for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) sum += a[i];   // @mask
    if (sum == S) count++;                      // @hit
}
// 2^n subsets checked                          // @done`,
    python: `
count = 0                                       # @start
for mask in range(1 << n):
    s = sum(a[i] for i in range(n) if mask >> i & 1)   # @mask
    if s == S: count += 1                       # @hit
# 2^n subsets checked                           # @done`,
    js: `
let count = 0;                                  // @start
for (let mask = 0; mask < (1 << n); mask++) {
  let sum = 0;
  for (let i = 0; i < n; i++) if ((mask >> i) & 1) sum += a[i];   // @mask
  if (sum === S) count++;                       // @hit
}
// 2^n subsets checked                          // @done`,
    c: `
int count = 0;                                  // @start
for (int mask = 0; mask < (1 << n); mask++) {
    int sum = 0;
    for (int i = 0; i < n; i++) if (mask >> i & 1) sum += a[i];   // @mask
    if (sum == S) count++;                      // @hit
}
/* 2^n subsets checked */                       // @done`,
  },
  run: ({ arr, S }) =>
    trace((t) => {
      const a = nums(arr, 0, 99, 4, 'the items')
      const target = num(S, 0, 400, 'the target')
      const n = a.length
      const A = t.array('a', a, { label: 'items a[0..n−1]' })
      const M = t.array('mask', bitsOf(0, n), { label: `mask (bit ${n - 1} … bit 0)`, dense: true })
      t.step('start', `${n} items, so 2^${n} = ${1 << n} masks: 0 to ${(1 << n) - 1}. Bit i of the mask means “take a[i]”.`, { n, S: target })
      let count = 0
      for (let mask = 0; mask < 1 << n; mask++) {
        A.clear()
        M.clear()
        let sum = 0
        for (let i = 0; i < n; i++) {
          M.set(n - 1 - i, String((mask >> i) & 1))
          if ((mask >> i) & 1) {
            sum += a[i]
            A.role(i, 'found')
            M.role(n - 1 - i, 'found')
          }
        }
        const taken = a.filter((_, i) => (mask >> i) & 1)
        if (sum === target) {
          count++
          t.step('hit', `mask ${mask} = ${bin(mask, n)}: take {${taken.join(', ')}}, sum ${sum}. That is the target S: subset number ${count} found.`, { mask, sum, count })
        } else {
          t.step('mask', `mask ${mask} = ${bin(mask, n)}: take {${taken.join(', ') || 'nothing'}}, sum ${sum}.`, { mask, sum, count })
        }
      }
      A.clear()
      M.clear()
      t.step('done', `${1 << n} masks, ${count} subset${count === 1 ? '' : 's'} with sum ${target}. Fine up to about n = 20 (a million masks).`, { count })
    }),
}

/* ───────────────────────── 8. Submasks ───────────────────────── */

export const bitSubmasks: Algorithm = {
  id: 'bit-submasks',
  title: 'Jumping straight to the next submask',
  blurb: 'sub = (sub − 1) & m: subtracting 1 flips the low bits, and AND with m throws away every bit m does not have. Only submasks are ever visited.',
  legend: { found: 'a 1 in this submask', dim: 'not in m: always 0' },
  inputs: [{ name: 'm', label: 'm (0 to 255, at most 4 bits set)', type: 'number', default: '44' }],
  random: () => {
    const pos = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, rint(2, 4))
    return { m: String(pos.reduce((s, p) => s | (1 << p), 0)) }
  },
  code: {
    pseudo: `
sub ← m                                  // @start
loop:
  visit sub                              // @sub
  if sub = 0: stop                       // @stop
  sub ← (sub − 1) & m`,
    cpp: `
for (int sub = m; ; sub = (sub - 1) & m) {      // @start
    visit(sub);                                 // @sub
    if (sub == 0) break;                        // @stop
}`,
    java: `
for (int sub = m; ; sub = (sub - 1) & m) {      // @start
    visit(sub);                                 // @sub
    if (sub == 0) break;                        // @stop
}`,
    python: `
sub = m                                         # @start
while True:
    visit(sub)                                  # @sub
    if sub == 0: break                          # @stop
    sub = (sub - 1) & m`,
    js: `
for (let sub = m; ; sub = (sub - 1) & m) {      // @start
  visit(sub);                                   // @sub
  if (sub === 0) break;                         // @stop
}`,
    c: `
for (int sub = m; ; sub = (sub - 1) & m) {      // @start
    visit(sub);                                 // @sub
    if (sub == 0) break;                        // @stop
}`,
  },
  run: ({ m }) =>
    trace((t) => {
      const v = num(m, 0, 255, 'm')
      const k = bitsOf(v).filter((b) => b === '1').length
      if (k > 4) throw new Error('Use at most 4 set bits, so the list stays short.')
      const A = t.array('sub', bitsOf(v), { label: 'sub', dense: true, })
      const paint = (s: number) => {
        A.clear()
        for (let c = 0; c < 8; c++) {
          A.set(c, String((s >> (7 - c)) & 1))
          if (!((v >> (7 - c)) & 1)) A.role(c, 'dim')
          else if ((s >> (7 - c)) & 1) A.role(c, 'found')
        }
      }
      paint(v)
      t.step('start', `m = ${v} = ${bin(v)} has ${k} bit${k === 1 ? '' : 's'} set, so it has 2^${k} = ${1 << k} submasks. Start from m itself.`, { m: v, sub: v })
      let sub = v
      let seen = 0
      for (;;) {
        paint(sub)
        seen++
        if (sub === 0) {
          t.step('stop', `sub = 0, the empty submask: stop. ${seen} submasks, exactly 2^${k}, and no number outside m was tried.`, { sub, seen })
          break
        }
        const next = (sub - 1) & v
        t.step('sub', `Submask ${seen}: ${bin(sub)} = ${sub}. Next: (${sub} − 1) & m = ${bin(sub - 1)} & ${bin(v)} = ${next}.`, { sub, next })
        sub = next
      }
    }),
}

/* ───────────────────────── 9. Add without + ───────────────────────── */

export const bitAdd: Algorithm = {
  id: 'bit-add',
  title: 'Adding with XOR and AND',
  blurb: 'a ^ b adds without carries; (a & b) << 1 is the carries, already moved left. Add those two the same way until no carry is left.',
  legend: { found: 'a carry bit' },
  inputs: [
    { name: 'a', label: 'a (0 to 127)', type: 'number', default: '27' },
    { name: 'b', label: 'b (0 to 127)', type: 'number', default: '15' },
  ],
  random: () => ({ a: String(rint(1, 127)), b: String(rint(1, 127)) }),
  code: {
    pseudo: `
while b ≠ 0:                                 // @start
  carry ← (a & b) << 1                       // @round
  a ← a ^ b; b ← carry
return a                                     // @done`,
    cpp: `
while (b != 0) {                                // @start
    unsigned carry = (a & b) << 1;              // @round
    a ^= b; b = carry;
}
return a;                                       // @done`,
    java: `
while (b != 0) {                                // @start
    int carry = (a & b) << 1;                   // @round
    a ^= b; b = carry;
}
return a;                                       // @done`,
    python: `
while b:                                        # @start
    carry = ((a & b) << 1) & 0xFFFFFFFF         # @round
    a ^= b; b = carry
return a                                        # @done`,
    js: `
while (b !== 0) {                               // @start
  const carry = (a & b) << 1;                   // @round
  a ^= b; b = carry;
}
return a;                                       // @done`,
    c: `
while (b != 0) {                                // @start
    unsigned carry = (a & b) << 1;              // @round
    a ^= b; b = carry;
}
return a;                                       // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      let x = num(a, 0, 127, 'a')
      let y = num(b, 0, 127, 'b')
      const sum = x + y
      const blank = bitsOf(0).map(() => '·')
      const G = t.grid('g', [bitsOf(x), bitsOf(y), [...blank], [...blank]], { label: `${x} + ${y} without +`, rowLabels: ['a', 'b', 'a ^ b', '(a & b) << 1'], colLabels: positions() })
      t.step('start', `Add ${x} + ${y} with bit operators only. Each round splits the sum into “without carries” and “the carries”.`, { a: x, b: y })
      let round = 0
      while (y) {
        round++
        const s = x ^ y
        const carry = (x & y) << 1
        bitsOf(x).forEach((v, c) => G.set(0, c, v))
        bitsOf(y).forEach((v, c) => G.set(1, c, v))
        bitsOf(s).forEach((v, c) => G.set(2, c, v))
        bitsOf(carry).forEach((v, c) => G.set(3, c, v))
        G.clear()
        for (let c = 0; c < 8; c++) if ((carry >> (7 - c)) & 1) G.role(3, c, 'found')
        t.step('round', `Round ${round}: a ^ b = ${s} (sum ignoring carries), carries = ${carry}. Still a + b = ${s} + ${carry} = ${sum}. ${carry ? 'A carry is left, so add these two next.' : 'No carry: done.'}`, { 'a^b': s, carry })
        x = s
        y = carry
      }
      G.clear()
      t.step('done', `b is 0, so a = ${x} is the answer: ${sum}. Each round pushes the carries at least one place left, so at most 32 rounds in a 32-bit int.`, { answer: x, rounds: round })
    }),
}

/* ───────────────────────── 10. Gosper's hack ───────────────────────── */

export const bitGosper: Algorithm = {
  id: 'bit-gosper',
  title: 'Next number with the same count of 1 bits',
  blurb: 'Move the lowest block of 1s: its top 1 steps up one place and the rest drop to the very bottom. Gosper’s hack does it with + , & , ^ and one division.',
  legend: { found: 'the lowest block of 1s', active: 'the 1 that steps up' },
  inputs: [{ name: 'x', label: 'x (1 to 255)', type: 'number', default: '92' }],
  random: () => ({ x: String(rint(1, 200)) }),
  code: {
    pseudo: `
c ← x & −x            // lowest 1     @low
r ← x + c             // carry up     @carry
ones ← ((r ^ x) >> 2) / c             // @ones
answer ← r | ones                     // @done`,
    cpp: `
unsigned c = x & -x;                    // @low
unsigned r = x + c;                     // @carry
unsigned ones = ((r ^ x) >> 2) / c;     // @ones
unsigned next = r | ones;               // @done`,
    java: `
int c = x & -x;                         // @low
int r = x + c;                          // @carry
int ones = ((r ^ x) >> 2) / c;          // @ones
int next = r | ones;                    // @done`,
    python: `
c = x & -x                              # @low
r = x + c                               # @carry
ones = ((r ^ x) >> 2) // c              # @ones
nxt = r | ones                          # @done`,
    js: `
const c = x & -x;                       // @low
const r = x + c;                        // @carry
const ones = (((r ^ x) >> 2) / c) | 0;  // @ones
const next = r | ones;                  // @done`,
    c: `
unsigned c = x & -x;                    // @low
unsigned r = x + c;                     // @carry
unsigned ones = ((r ^ x) >> 2) / c;     // @ones
unsigned next = r | ones;               // @done`,
  },
  run: ({ x }) =>
    trace((t) => {
      const v = num(x, 1, 255, 'x')
      const W = 10
      const c = v & -v
      const r = v + c
      const ones = Math.floor(((r ^ v) >> 2) / c)
      const nxt = r | ones
      const blank = bitsOf(0, W).map(() => '·')
      const G = t.grid('g', [bitsOf(v, W), [...blank], [...blank], [...blank]], { label: `the next number after ${v} with as many 1s`, rowLabels: [`x = ${v}`, `r = x + c`, 'ones', 'answer'], colLabels: positions(W) })
      const lowPos = Math.log2(c)
      let top = lowPos
      while ((v >> (top + 1)) & 1) top++
      for (let p = lowPos; p <= top; p++) G.role(0, W - 1 - p, 'found')
      t.step('low', `c = x & −x = ${c}: the lowest 1 is bit ${lowPos}. The lowest block of 1s runs from bit ${lowPos} to bit ${top} (${top - lowPos + 1} one${top === lowPos ? '' : 's'}).`, { c })
      bitsOf(r, W).forEach((b, k) => G.set(1, k, b))
      G.role(1, W - 2 - top, 'active')
      t.step('carry', `r = x + c = ${r}: adding c carries through the whole block, clears it, and sets bit ${top + 1}. One 1 has stepped up; ${top - lowPos} must come back.`, { r })
      bitsOf(ones, W).forEach((b, k) => G.set(2, k, b))
      t.step('ones', `(r ^ x) marks the block and the new bit (${top - lowPos + 2} ones). Shift right by 2 and divide by c to line ${top - lowPos} of them up at the bottom: ${bin(ones, W)} = ${ones}.`, { ones })
      bitsOf(nxt, W).forEach((b, k) => G.set(3, k, b))
      t.step('done', `answer = r | ones = ${nxt} = ${bin(nxt, W)}. Same number of 1s as ${v}, and the smallest such number above it.`, { next: nxt })
    }),
}

/* ───────────────────────── 11. Max XOR pair with a trie ───────────────────────── */

export const bitTrie: Algorithm = {
  id: 'bit-trie',
  title: 'Largest XOR of two: a bit trie',
  blurb: 'Store every number as a path of its bits, top bit first. For each number walk down choosing the opposite bit whenever it exists: a 1 high up beats everything below.',
  legend: { new: 'just added', found: 'the path walked', active: 'where the walk ends' },
  inputs: [{ name: 'arr', label: 'Numbers (0 to 15, up to 5)', type: 'array', default: '3 10 5 8', maxLen: 5 }],
  random: () => ({ arr: list(shuffle(Array.from({ length: 16 }, (_, k) => k)).slice(0, rint(3, 5))) }),
  code: {
    pseudo: `
for v in a: insert the bits of v, top first     // @insert
for v in a:
  walk down, prefer the child with the opposite bit   // @walk
  best ← max(best, v ^ the leaf reached)
return best                                     // @done`,
    cpp: `
for (int v : a) insert(v);                      // @insert
int best = 0;
for (int v : a) best = max(best, walk(v));      // @walk
return best;                                    // @done`,
    java: `
for (int v : a) insert(v);                      // @insert
int best = 0;
for (int v : a) best = Math.max(best, walk(v)); // @walk
return best;                                    // @done`,
    python: `
for v in a: insert(v)                           # @insert
best = 0
for v in a: best = max(best, walk(v))           # @walk
return best                                     # @done`,
    js: `
for (const v of a) insert(v);                   // @insert
let best = 0;
for (const v of a) best = Math.max(best, walk(v));   // @walk
return best;                                    // @done`,
    c: `
for (int i = 0; i < n; i++) insert(a[i]);       // @insert
int best = 0;
for (int i = 0; i < n; i++) { int x = walk(a[i]); if (x > best) best = x; }   // @walk
return best;                                    // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 0, 15, 5, 'the array')
      const T = t.tree('trie', { label: 'bit trie (left = 0, right = 1)', binary: true })
      const root = T.node('·')
      T.setRoot(root)
      const kids = new Map<string, [string | null, string | null]>([[root, [null, null]]])
      for (const v of a) {
        let cur = root
        const path: string[] = []
        for (let b = 3; b >= 0; b--) {
          const bit = (v >> b) & 1
          const ch = kids.get(cur)!
          if (!ch[bit]) {
            const id = T.node(bin(v >> b, 4 - b))
            T.setChild(cur, bit, id, String(bit))
            kids.set(id, [null, null])
            ch[bit] = id
          }
          cur = ch[bit]!
          path.push(cur)
        }
        T.keep()
        T.role(cur, 'new')
        t.step('insert', `Insert ${v} = ${bin(v, 4)}: go left for 0 and right for 1, making nodes that are missing.`, { v })
      }
      T.keep()
      let best = 0
      for (const v of a) {
        let cur = root
        let x = 0
        let leafVal = 0
        T.keep()
        for (let b = 3; b >= 0; b--) {
          const want = ((v >> b) & 1) ^ 1
          const ch = kids.get(cur)!
          const go = ch[want] ? want : want ^ 1
          if (go === want) x |= 1 << b
          leafVal |= go << b
          cur = ch[go]!
          T.role(cur, b === 0 ? 'active' : 'found')
        }
        best = Math.max(best, x)
        t.step('walk', `From ${v} = ${bin(v, 4)}: take the opposite bit where the trie has it. The walk ends at ${leafVal} = ${bin(leafVal, 4)}, and ${v} ^ ${leafVal} = ${x}. best = ${best}.`, { v, partner: leafVal, xor: x, best })
      }
      T.keep()
      t.step('done', `The largest XOR of two numbers is ${best}. Each walk takes one step per bit, so O(bits · n) in all, not O(n²).`, { best })
    }),
}

export const algorithms2: Algorithm[] = [bitXorCancel, bitTwoSingles, bitXorPrefix, bitKernighan, bitCountTable, bitColumns, bitSubsets, bitSubmasks, bitAdd, bitGosper, bitTrie]
