import type { PackSlips } from '../../pack'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('sum := 0', 'sum := many'),
    'one-group': right.groups.replace('fmt.Println(sum)', 'fmt.Println(sum)\n\t\tbreak'),
  },
  winners: {
    'worst-first': right.winners.replace('b.mark - a.mark', 'a.mark - b.mark'),
    'from-zero': right.winners.replace('i+1', 'i'),
  },
  sale: {
    'old-sum': right.sale.replace('total += price - 10', 'total += price'),
    'sale-first': right.sale.replace('price < 100', 'price-10 < 100'),
    'above-only': right.sale.replace('< 100', '<= 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('x := n + 1', 'x := n'),
    'k-tries': right.mirror.replace('found < k;', 'found < k && x <= n+k;'),
  },
  turns: {
    'one-by-one': right.turns.replace('\t\t\tfmt.Println(x)\n', '\t\t\tfmt.Println(x)\n\t\t\tcontinue\n'),
    'stop-together': right.turns.replace('\t\ty, okY := second()\n\t\tif okY {', '\t\tif okY {').replace('x, okX := first()', 'x, okX := first()\n\t\ty, okY := second()\n\t\tif !okX || !okY {\n\t\t\tbreak\n\t\t}'),
  },
}
export default slips
