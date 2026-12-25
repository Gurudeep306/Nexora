import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['int(pieces) * int(price)', 'int(price)']),
    pieces: swap(s.sum, ['total = 0\n', 'total = 0\ncount = 0\n'], ['    total +=', '    count += int(pieces)\n    total +='], ['{n} sales', '{count} sales']),
  },
  biggest: {
    price: swap(s.biggest, ['if money > best', 'if int(price) > best'], ['best = money', 'best = int(price)']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['sold.get(item, 0) + money', 'money']),
    'every-line': swap(s.items, ['sold = {}', 'sold = []'], ['sold[item] = sold.get(item, 0) + money', 'sold.append((item, money))'], ['sold.items()', 'sold']),
    alphabet: swap(s.items, ['in sold.items()', 'in sorted(sold.items())']),
  },
  top: {
    smallest: swap(s.top, [', reverse=True', '']),
    all: swap(s.top, ['[:3]', '']),
    turned: swap(s.top, ['sold[item], reverse=True)', 'sold[item])[::-1]']),
  },
  seats: {
    apart: swap(s.seats, ['"." * k in input()', 'input().count(".") >= k']),
    'from-zero': swap(s.seats, ['range(1, rows + 1)', 'range(rows)']),
  },
  both: {
    repeated: swap(s.both, ['set(first)', 'first']),
    unsorted: swap(s.both, ['sorted(set(first))', 'dict.fromkeys(first)']),
  },
}
export default slips
