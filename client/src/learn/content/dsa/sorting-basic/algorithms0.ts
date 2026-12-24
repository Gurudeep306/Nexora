import { list, rarr, rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Elementary sorts, the first lesson: looking for a repeat without sorting, to feel what order would save. */

export const sbDupesPairs: Algorithm = {
  id: 'sb-dupes-pairs',
  title: 'Looking for a repeat in an unsorted list',
  story: true,
  blurb: 'Nothing tells you where a twin could be, so every value has to be compared with every value after it.',
  legend: { active: 'the value held', compare: 'compared with it', found: 'the twins', dim: 'no twin behind it' },
  inputs: [{ name: 'arr', label: 'Roll numbers', type: 'array', default: '17 42 8 35 21 60 35', maxLen: 8 }],
  random: () => {
    const a = rarr(rint(5, 6), 1, 60)
    return { arr: list([...a, a[rint(2, a.length - 1)]]) }
  },
  code: {
    pseudo: `
for each i
  hold a[i]                             // @hold
  for each j after i
    compare a[i] with a[j]              // @cmp
    if equal: a repeat                  // @twin
no repeat                               // @none`,
    cpp: `
for (int i = 0; i < n; i++)                // @hold
    for (int j = i + 1; j < n; j++)        // @cmp
        if (a[i] == a[j]) return true;     // @twin
return false;                              // @none`,
    java: `
for (int i = 0; i < n; i++)                // @hold
    for (int j = i + 1; j < n; j++)        // @cmp
        if (a[i] == a[j]) return true;     // @twin
return false;                              // @none`,
    python: `
for i in range(n):                 # @hold
    for j in range(i + 1, n):      # @cmp
        if a[i] == a[j]:
            return True            # @twin
return False                       # @none`,
    js: `
for (let i = 0; i < n; i++)                // @hold
  for (let j = i + 1; j < n; j++)          // @cmp
    if (a[i] === a[j]) return true;        // @twin
return false;                              // @none`,
    c: `
for (int i = 0; i < n; i++)                // @hold
    for (int j = i + 1; j < n; j++)        // @cmp
        if (a[i] == a[j]) return 1;        // @twin
return 0;                                  // @none`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      const n = a.length
      if (n < 2) throw new Error('Give at least two numbers.')
      const A = t.array('a', a, { label: 'in the order they arrived' })
      const m = t.meter('cmp', 'comparisons')
      m.role = 'dim'
      for (let i = 0; i < n - 1; i++) {
        A.clear()
        for (let d = 0; d < i; d++) A.role(d, 'dim')
        A.role(i, 'active')
        t.step('hold', `Hold ${a[i]}. Its twin could be anywhere to the right.`, { held: a[i] })
        for (let j = i + 1; j < n; j++) {
          m.add()
          if (j > i + 1) A.role(j - 1, null)
          if (a[i] === a[j]) {
            A.role(i, 'found').role(j, 'found')
            t.step('twin', `${a[j]} again: a repeat, after ${m.value} comparison${m.value > 1 ? 's' : ''}. In a sorted list the two would stand side by side.`, { held: a[i] })
            return
          }
          A.role(j, 'compare')
          t.step('cmp', `${a[i]} and ${a[j]} differ. That says nothing about the next one.`, { held: a[i] })
        }
      }
      A.clear()
      t.step('none', `No repeat. To be sure of it took all ${m.value} pairs.`)
    }),
}
