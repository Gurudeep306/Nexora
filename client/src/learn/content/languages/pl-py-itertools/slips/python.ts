import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  turns: {
    'runs-out': swap(s.turns, ['cycle(names))', 'names)']),
    everyone: swap(s.turns, ['zip(jobs, cycle(names))', '((j, n) for j in jobs for n in names)']),
  },
  voucher: {
    'both-orders': swap(s.voucher, ['import combinations', 'import permutations'], ['in combinations(', 'in permutations(']),
    itself: swap(s.voucher, ['import combinations', 'import product'], ['in combinations(prices, 2)', 'in product(prices, repeat=2)']),
  },
  squeeze: {
    'all-together': swap(s.squeeze, ['groupby(word)', 'groupby(sorted(word))']),
    'no-one': prog`
from itertools import groupby

out = []
for k, run in groupby(input()):
    n = len(list(run))
    out.append(k + str(n) if n > 1 else k)
print(" ".join(out))
`,
  },
  stairs: {
    'one-behind': swap(s.stairs, ['n < 2', 'n < 3']),
    'no-order': prog`
n = int(input())
print(n // 2 + 1)
`,
    slow: swap(s.stairs, ['@cache\n', '']),
  },
}
export default slips
