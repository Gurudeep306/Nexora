import type { PackSlips } from '../../pack'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('int sum = 0', 'int sum = many'),
    'one-group': right.groups.replace('<< sum << "\\n";', '<< sum << "\\n";\n        break;'),
  },
  winners: {
    'worst-first': right.winners.replace('a.second > b.second', 'a.second < b.second'),
    'from-zero': right.winners.replace('<< i + 1 <<', '<< i <<'),
  },
  sale: {
    'old-sum': right.sale.replace('total += price - 10', 'total += price'),
    'sale-first': right.sale.replace('price < 100', 'price - 10 < 100'),
    'above-only': right.sale.replace('< 100', '<= 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('iota(n + 1)', 'iota(n)'),
    'k-tries': right.mirror.replace('std::views::filter(mirror) | std::views::take(k)', 'std::views::take(k) | std::views::filter(mirror)'),
  },
  turns: {
    'one-by-one': right.turns.replace('int y = second()', 'int y = x != 0 ? 0 : second()'),
    'stop-together': right.turns.replace('x == 0 && y == 0', 'x == 0 || y == 0'),
  },
}
export default slips
