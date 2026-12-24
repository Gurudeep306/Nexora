import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('int sum = 0', 'int sum = many'),
    'one-group': right.groups.replace('printf("%d\\n", sum);', 'printf("%d\\n", sum);\n        break;'),
    'runs-on': swap(right.groups, ['    while (i < n) {', '    int sum = 0;\n    while (i < n) {'], ['        int sum = 0;\n', '']),
    'no-empty': swap(right.groups, ['        printf("%d\\n", sum)', '        if (many > 0) printf("%d\\n", sum)']),
  },
  winners: {
    'worst-first': right.winners.replace('.mark < r.mark', '.mark > r.mark'),
    'from-zero': right.winners.replace('i + 1, rows', 'i, rows'),
    'ties-turned': swap(right.winners, ['rows[j - 1].mark < r.mark', 'rows[j - 1].mark <= r.mark']),
    'marks-alone': swap(right.winners, ['        struct row r = rows[i];', '        int r = rows[i].mark;'], ['< r.mark', '< r'], ['            rows[j] = rows[j - 1];', '            rows[j].mark = rows[j - 1].mark;'], ['        rows[j] = r;', '        rows[j].mark = r;']),
  },
  sale: {
    'old-sum': right.sale.replace('total += price', 'total += xs[i]'),
    'sale-first': right.sale.replace('xs[i] < 100', 'xs[i] - 10 < 100'),
    'above-only': right.sale.replace('xs[i] < 100', 'xs[i] <= 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('x = n + 1', 'x = n'),
    'k-tries': right.mirror.replace('found < k;', 'found < k && x <= n + k;'),
    'one-too-many': swap(right.mirror, ['found < k', 'found <= k']),
    'ends-only': swap(right.mirror, ['    int r = 0;\n    while (x > 0) {\n        r = r * 10 + x % 10;\n        x /= 10;\n    }\n    return r;', '    int first = x;\n    while (first >= 10) first /= 10;\n    return first == x % 10 ? x : -1;']),
  },
  turns: {
    'one-by-one': right.turns.replace('int y = next(&b)', 'int y = a != 0 ? 0 : next(&b)'),
    'stop-together': right.turns.replace('a != 0 || b != 0', 'a != 0 && b != 0'),
    'no-last-one': swap(right.turns, ['        *x = 0;\n', '        *x = 0;\n        return 0;\n']),
  },
}
export default slips
