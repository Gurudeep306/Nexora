import type { PackSlips } from '../../pack'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('print(sum(next(it) for _ in range(n)))', 'print(n + sum(next(it) for _ in range(n)))'),
    'one-group': right.groups.replace('in range(n)))', 'in range(n)))\n    break'),
  },
  winners: {
    'worst-first': right.winners.replace(', reverse=True', ''),
    'from-zero': right.winners.replace('start=1', 'start=0'),
  },
  sale: {
    'old-sum': right.sale.replace('sum(new)', 'sum(p for p in prices if p >= 100)'),
    'sale-first': right.sale.replace('if p >= 100', 'if p - 10 >= 100'),
    'above-only': right.sale.replace('>= 100', '> 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('count(n + 1)', 'count(n)'),
    'k-tries': right.mirror.replace('count(n + 1)', 'islice(count(n + 1), k)').replace('islice(mirrors, k)', 'mirrors'),
  },
  turns: {
    'one-by-one': right.turns.replace('for pair in zip_longest(steps(a), steps(b)):\n    for x in pair:\n        if x is not None:      # None: this one is over\n            print(x)', 'for x in [*steps(a), *steps(b)]:\n    print(x)'),
    'stop-together': right.turns.replace('for pair in zip_longest', 'for pair in zip'),
  },
}
export default slips
