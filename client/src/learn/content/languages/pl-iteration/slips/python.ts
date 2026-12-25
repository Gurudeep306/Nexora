import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('print(sum(next(it) for _ in range(n)))', 'print(n + sum(next(it) for _ in range(n)))'),
    'one-group': right.groups.replace('in range(n)))', 'in range(n)))\n    break'),
    'runs-on': swap(right.groups, ['for n in it:\n    print(sum(next(it) for _ in range(n)))', 'total = 0\nfor n in it:\n    total += sum(next(it) for _ in range(n))\n    print(total)']),
    'no-empty': swap(right.groups, ['    print(sum(next(it) for _ in range(n)))', '    if n > 0:\n        print(sum(next(it) for _ in range(n)))']),
  },
  winners: {
    'worst-first': right.winners.replace(', reverse=True', ''),
    'from-zero': right.winners.replace('start=1', 'start=0'),
    'ties-turned': swap(right.winners, ['rows = sorted(zip(names, marks), key=lambda row: row[1], reverse=True)', 'rows = sorted(zip(names, marks), key=lambda row: row[1])[::-1]']),
    'marks-alone': swap(right.winners, ['rows = sorted(zip(names, marks), key=lambda row: row[1], reverse=True)', 'rows = zip(names, sorted(marks, reverse=True))']),
  },
  sale: {
    'old-sum': right.sale.replace('sum(new)', 'sum(p for p in prices if p >= 100)'),
    'sale-first': right.sale.replace('if p >= 100', 'if p - 10 >= 100'),
    'above-only': right.sale.replace('>= 100', '> 100'),
    'used-up': swap(right.sale, ['[p - 10 for p in prices if p >= 100]', '(p - 10 for p in prices if p >= 100)']),
  },
  mirror: {
    'n-too': right.mirror.replace('count(n + 1)', 'count(n)'),
    'k-tries': right.mirror.replace('count(n + 1)', 'islice(count(n + 1), k)').replace('islice(mirrors, k)', 'mirrors'),
    'one-too-many': swap(right.mirror, ['islice(mirrors, k)', 'islice(mirrors, k + 1)']),
    'ends-only': swap(right.mirror, ['str(x) == str(x)[::-1]', 'str(x)[0] == str(x)[-1]']),
  },
  turns: {
    'one-by-one': right.turns.replace('for pair in zip_longest(steps(a), steps(b)):\n    for x in pair:\n        if x is not None:      # None: this one is over\n            print(x)', 'for x in [*steps(a), *steps(b)]:\n    print(x)'),
    'stop-together': right.turns.replace('for pair in zip_longest', 'for pair in zip'),
    'prints-None': swap(right.turns, ['        if x is not None:      # None: this one is over\n            print(x)', '        print(x)']),
    'no-last-one': swap(right.turns, ['    yield 1\n', '']),
  },
}
export default slips
