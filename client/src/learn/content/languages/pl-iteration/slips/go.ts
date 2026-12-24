import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('sum := 0', 'sum := many'),
    'one-group': right.groups.replace('fmt.Println(sum)', 'fmt.Println(sum)\n\t\tbreak'),
    'runs-on': swap(right.groups, ['\tfor i < len(xs) {', '\tsum := 0\n\tfor i < len(xs) {'], ['\t\tsum := 0\n', '']),
    'no-empty': swap(right.groups, ['\t\tfmt.Println(sum)', '\t\tif many > 0 {\n\t\t\tfmt.Println(sum)\n\t\t}']),
  },
  winners: {
    'worst-first': right.winners.replace('b.mark - a.mark', 'a.mark - b.mark'),
    'from-zero': right.winners.replace('i+1', 'i'),
    'ties-turned': swap(right.winners, ['return b.mark - a.mark })', 'return a.mark - b.mark })\n\tslices.Reverse(rows)']),
    'marks-alone': swap(right.winners, ['\tslices.SortStableFunc(rows, func(a, b row) int { return b.mark - a.mark })', '\tmarks := make([]int, n)\n\tfor i, r := range rows {\n\t\tmarks[i] = r.mark\n\t}\n\tslices.Sort(marks)']),
  },
  sale: {
    'old-sum': right.sale.replace('total += price - 10', 'total += price'),
    'sale-first': right.sale.replace('price < 100', 'price-10 < 100'),
    'above-only': right.sale.replace('< 100', '<= 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('x := n + 1', 'x := n'),
    'k-tries': right.mirror.replace('found < k;', 'found < k && x <= n+k;'),
    'one-too-many': swap(right.mirror, ['found < k', 'found <= k']),
    'ends-only': swap(right.mirror, ['\tr := 0\n\tfor x > 0 {\n\t\tr = r*10 + x%10\n\t\tx /= 10\n\t}\n\treturn r', '\tfirst := x\n\tfor first >= 10 {\n\t\tfirst /= 10\n\t}\n\tif first == x%10 {\n\t\treturn x\n\t}\n\treturn -1']),
  },
  turns: {
    'one-by-one': right.turns.replace('\t\t\tfmt.Println(x)\n', '\t\t\tfmt.Println(x)\n\t\t\tcontinue\n'),
    'stop-together': right.turns.replace('\t\ty, okY := second()\n\t\tif okY {', '\t\tif okY {').replace('x, okX := first()', 'x, okX := first()\n\t\ty, okY := second()\n\t\tif !okX || !okY {\n\t\t\tbreak\n\t\t}'),
    'no-last-one': swap(right.turns, ['for yield(x) && x != 1', 'for x != 1 && yield(x)']),
  },
}
export default slips
