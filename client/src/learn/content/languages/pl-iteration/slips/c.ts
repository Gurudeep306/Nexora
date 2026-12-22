import type { PackSlips } from '../../pack'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('int sum = 0', 'int sum = many'),
    'one-group': right.groups.replace('printf("%d\\n", sum);', 'printf("%d\\n", sum);\n        break;'),
  },
  winners: {
    'worst-first': right.winners.replace('.mark < r.mark', '.mark > r.mark'),
    'from-zero': right.winners.replace('i + 1, rows', 'i, rows'),
  },
  sale: {
    'old-sum': right.sale.replace('total += price', 'total += xs[i]'),
    'sale-first': right.sale.replace('xs[i] < 100', 'xs[i] - 10 < 100'),
    'above-only': right.sale.replace('xs[i] < 100', 'xs[i] <= 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('x = n + 1', 'x = n'),
    'k-tries': right.mirror.replace('found < k;', 'found < k && x <= n + k;'),
  },
  turns: {
    'one-by-one': right.turns.replace('int y = next(&b)', 'int y = a != 0 ? 0 : next(&b)'),
    'stop-together': right.turns.replace('a != 0 || b != 0', 'a != 0 && b != 0'),
  },
}
export default slips
