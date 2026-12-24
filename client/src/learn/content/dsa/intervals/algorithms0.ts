import { rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { fillRow, paintRow, pairs, show, timeline } from './algorithms1'

/* Intervals, the opening lesson: one booking slides past another, and two short questions decide whether they clash. */

export const ivRelations: Algorithm = {
  id: 'iv-relations',
  title: 'Two bookings: when do they clash?',
  story: true,
  blurb: 'Booking B moves through the day while booking A stays. Two comparisons are enough to tell at every moment whether they share some time.',
  legend: { found: 'time they share', dim: 'no shared time' },
  inputs: [
    { name: 'a', label: 'Booking A: start end', type: 'array', default: '4 8', maxLen: 2 },
    { name: 'len', label: 'Length of B', type: 'number', default: '2', min: 0, max: 8 },
  ],
  random: () => {
    const s = rint(3, 5)
    return { a: `${s} ${s + rint(1, 4)}`, len: String(rint(1, 5)) }
  },
  code: {
    pseudo: `
for each place of B                         // @place
  if B ends before A starts: apart          // @before
  if A ends before B starts: apart          // @after
  otherwise they clash, from
    max(starts) to min(ends)                // @clash`,
    cpp: `
bool clash(int as, int ae, int bs, int be) {   // @place
    if (be < as) return false;                 // @before
    if (ae < bs) return false;                 // @after
    // shared time: [max(as, bs), min(ae, be)]
    return true;                               // @clash
}`,
    java: `
static boolean clash(int as, int ae, int bs, int be) {   // @place
    if (be < as) return false;                 // @before
    if (ae < bs) return false;                 // @after
    // shared time: [max(as, bs), min(ae, be)]
    return true;                               // @clash
}`,
    python: `
def clash(a_start, a_end, b_start, b_end):     # @place
    if b_end < a_start: return False           # @before
    if a_end < b_start: return False           # @after
    # shared: max(a_start, b_start) to min(a_end, b_end)
    return True                                # @clash`,
    js: `
function clash(as, ae, bs, be) {               // @place
  if (be < as) return false;                   // @before
  if (ae < bs) return false;                   // @after
  // shared time: [max(as, bs), min(ae, be)]
  return true;                                 // @clash
}`,
    c: `
int clash(int as, int ae, int bs, int be) {    /* both ends included */  // @place
    if (be < as) return 0;                     // @before
    if (ae < bs) return 0;                     // @after
    return 1;                                  // @clash
}`,
  },
  run: ({ a, len }) =>
    trace((t) => {
      const T = 12
      const [A] = pairs(a, 1, 1, T)
      const L = len as number
      const rows = [
        { name: 'A', iv: A },
        { name: 'B', iv: null },
        { name: 'both', iv: null },
      ]
      const G = timeline(t, 'day', rows, T, 'hours of the day')
      t.step('place', `Booking A holds the room for hours ${A[0]} to ${A[1]}, both included. Now B asks for ${L + 1} hour${L ? 's' : ''}, at every possible time.`)
      let clashes = 0
      for (let s = 0; s + L <= T; s++) {
        const B: [number, number] = [s, s + L]
        G.clear()
        fillRow(G, 1, T, B, 'B')
        const lo = Math.max(A[0], B[0])
        const hi = Math.min(A[1], B[1])
        fillRow(G, 2, T, lo <= hi ? [lo, hi] : null, '✕')
        const vars = { A: show(A), B: show(B) }
        if (B[1] < A[0]) {
          paintRow(G, 1, B, 'dim')
          t.step('before', `B ends at ${B[1]}, before A starts at ${A[0]}. No clash.`, vars)
        } else if (A[1] < B[0]) {
          paintRow(G, 1, B, 'dim')
          t.step('after', `A ends at ${A[1]}, before B starts at ${B[0]}. No clash.`, vars)
        } else {
          clashes++
          paintRow(G, 2, [lo, hi], 'found')
          t.step('clash', `Neither ends before the other starts, so they clash. From the later start, ${lo}, to the earlier end, ${hi}.`, vars)
        }
      }
      G.clear()
      fillRow(G, 1, T, null, null)
      fillRow(G, 2, T, null, null)
      t.step('place', `B clashed at ${clashes} of its ${T - L + 1} possible places. Two comparisons decided each one, however long the bookings are.`)
    }),
}
