import type { PackSlips } from '../../pack'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('int sum = 0', 'int sum = many'),
    'one-group': right.groups.replace('println(sum);', 'println(sum);\n            break;'),
  },
  winners: {
    'worst-first': right.winners.replace('.reversed()', ''),
    'from-zero': right.winners.replace('(i + 1)', 'i'),
  },
  sale: {
    'old-sum': right.sale.replace('fresh.stream().reduce', 'xs.stream().filter(p -> p >= 100).reduce'),
    'sale-first': right.sale.replace('.filter(p -> p >= 100).map(p -> p - 10)', '.map(p -> p - 10).filter(p -> p >= 100)'),
    'above-only': right.sale.replace('>= 100', '> 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('iterate(n + 1', 'iterate(n'),
    'k-tries': right.mirror.replace('                .filter(x -> mirror(x))\n                .limit(k)\n', '                .limit(k)\n                .filter(x -> mirror(x))\n'),
  },
  turns: {
    'one-by-one': right.turns.replace('int y = second.getAsInt()', 'int y = x != 0 ? 0 : second.getAsInt()'),
    'stop-together': right.turns.replace('x == 0 && y == 0', 'x == 0 || y == 0'),
  },
}
export default slips
