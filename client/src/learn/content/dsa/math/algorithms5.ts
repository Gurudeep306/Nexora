import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Math topic — animations, part 5: the pigeonhole principle. */

export const mathPigeon: Algorithm = {
  id: 'math-pigeon',
  title: 'Pigeonhole: n + 1 prefix sums, n remainders',
  blurb: 'There are n + 1 prefix sums but only n possible remainders mod n, so two must share one. The numbers between them add up to a multiple of n.',
  legend: { active: 'new prefix sum', found: 'same box', window: 'the subarray' },
  inputs: [{ name: 'arr', label: 'n numbers', type: 'array', default: '3 1 4 1 5', maxLen: 7 }],
  random: () => ({ arr: list(rarr(rint(4, 6), 1, 9)) }),
  code: {
    pseudo: `
seen[r] ← none for r in 0…n−1     // @start
s ← 0;  seen[0] ← 0               // @box
for i ← 1 to n
  s ← s + a[i]                    // @sum
  r ← s mod n                     // @box
  if seen[r] set: found!          // @clash
  seen[r] ← i
// n+1 sums, n boxes: a clash    @end`,
    cpp: `
vector<int> seen(n, -1);                   // @start
long long s = 0; seen[0] = 0;              // @box
for (int i = 1; i <= n; i++) {
    s += a[i - 1];                         // @sum
    int r = s % n;                         // @box
    if (seen[r] != -1) return {seen[r] + 1, i};   // @clash
    seen[r] = i;
}                                          // @end`,
    java: `
int[] seen = new int[n]; Arrays.fill(seen, -1);   // @start
long s = 0; seen[0] = 0;                   // @box
for (int i = 1; i <= n; i++) {
    s += a[i - 1];                         // @sum
    int r = (int) (s % n);                 // @box
    if (seen[r] != -1) return new int[] {seen[r] + 1, i};   // @clash
    seen[r] = i;
}                                          // @end`,
    python: `
seen = [-1] * n                            # @start
s = 0; seen[0] = 0                         # @box
for i in range(1, n + 1):
    s += a[i - 1]                          # @sum
    r = s % n                              # @box
    if seen[r] != -1: return seen[r] + 1, i   # @clash
    seen[r] = i
# a clash always happens                   # @end`,
    js: `
const seen = new Array(n).fill(-1);        // @start
let s = 0; seen[0] = 0;                    // @box
for (let i = 1; i <= n; i++) {
  s += a[i - 1];                           // @sum
  const r = s % n;                         // @box
  if (seen[r] !== -1) return [seen[r] + 1, i];   // @clash
  seen[r] = i;
}                                          // @end`,
    c: `
for (int r = 0; r < n; r++) seen[r] = -1;  // @start
long long s = 0; seen[0] = 0;              // @box
for (int i = 1; i <= n; i++) {
    s += a[i - 1];                         // @sum
    int r = s % n;                         // @box
    if (seen[r] != -1) { l = seen[r] + 1; rr = i; break; }   // @clash
    seen[r] = i;
}                                          // @end`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      const n = a.length
      if (n < 2) throw new Error('Give at least 2 numbers.')
      if (a.some((x) => x < 0)) throw new Error('Use non-negative numbers.')
      const va = t.array('a', a, { label: 'a (positions 1…n)' })
      const boxes = t.array('box', Array(n).fill(''), { label: `boxes: prefix sum mod ${n}` })
      t.step('start', `${n} numbers. Is there always a run of them whose sum is a multiple of ${n}? There are ${n} boxes, one for each remainder 0…${n - 1}.`, { n })
      const seen = Array(n).fill(-1)
      seen[0] = 0
      boxes.set(0, 's0')
      boxes.role(0, 'active')
      t.step('box', `The empty prefix has sum 0, remainder 0: it goes into box 0. Counting it, there are ${n + 1} prefix sums for ${n} boxes.`, { 'prefix sums': n + 1, boxes: n })
      let s = 0
      for (let i = 1; i <= n; i++) {
        s += a[i - 1]
        const r = s % n
        va.clear()
        for (let k = 0; k < i; k++) va.role(k, 'done')
        boxes.clear()
        t.step('sum', `Prefix sum s${i} = ${s} (the first ${i} number${i === 1 ? '' : 's'}).`, { i, s })
        if (seen[r] !== -1) {
          const l = seen[r] + 1
          boxes.role(r, 'found')
          va.clear()
          va.range([{ from: l - 1, to: i - 1, role: 'window', label: `sum ${a.slice(l - 1, i).reduce((x, y) => x + y, 0)}` }])
          t.step('clash', `${s} mod ${n} = ${r}, but box ${r} already holds s${seen[r]}. Two prefix sums with the same remainder: their difference, a[${l}] + … + a[${i}] = ${a.slice(l - 1, i).reduce((x, y) => x + y, 0)}, is a multiple of ${n}.`, { l, r: i })
          t.step('end', `This always happens: ${n + 1} prefix sums cannot fit into ${n} boxes without two sharing one. The pigeonhole principle proves the answer exists, and the boxes find it in O(n).`, {})
          return
        }
        seen[r] = i
        boxes.set(r, `s${i}`)
        boxes.role(r, 'active')
        t.step('box', `${s} mod ${n} = ${r}: box ${r} was empty, so s${i} goes there.`, { r })
      }
      t.step('end', 'Every prefix found an empty box (this cannot happen with n + 1 sums).', {})
    }),
}

export const algorithms5: Algorithm[] = [mathPigeon]
