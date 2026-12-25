import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  ropes: {
    'keeps-going': prog`
ropes = sorted(int(x) for x in input().split())
cost = 0
rope = ropes[0]
for x in ropes[1:]:
    rope += x
    cost += rope
print(cost)
`,
    length: swap(s.ropes, ['print(cost)', 'print(ropes[0])']),
  },
  doctor: {
    'by-name': swap(s.doctor, ['next(numbers), name', 'name, name']),
    least: swap(s.doctor, ['(int(p),', '(-int(p),']),
    'as-text': swap(s.doctor, ['(int(p),', '(p,']),
  },
  budget: {
    'both-left': swap(s.budget, ['bisect_right(prices, high)', 'bisect_left(prices, high)']),
    'both-right': swap(s.budget, ['bisect_left(prices, low)', 'bisect_right(prices, low)']),
  },
  parcel: {
    'too-strict': swap(s.parcel, ['import bisect_left', 'import bisect_right as bisect_left']),
    'one-less': swap(s.parcel, ['(limits, w)]', '(limits, w) - 1]']),
  },
}
export default slips
