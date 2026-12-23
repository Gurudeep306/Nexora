import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['Number(pieces) * Number(price)', 'Number(price)']),
    pieces: swap(s.sum, ['let total = 0;\n', 'let total = 0;\nlet count = 0;\n'], ['  total +=', '  count += Number(pieces);\n  total +='], ['${n} sales', '${count} sales']),
  },
  biggest: {
    price: swap(s.biggest, ['if (money > best)', 'if (Number(price) > best)'], ['best = money', 'best = Number(price)']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['(sold.get(item) ?? 0) + money', 'money']),
    'every-line': swap(s.items, ['new Map()', '[]'], ['sold.set(item, (sold.get(item) ?? 0) + money)', 'sold.push([item, money])']),
    alphabet: swap(s.items, ['of sold)', 'of [...sold].sort())']),
  },
  top: {
    smallest: swap(s.top, ['sold.get(b) - sold.get(a)', 'sold.get(a) - sold.get(b)']),
    all: swap(s.top, [' && i < 3', '']),
    turned: swap(s.top, ['sold.get(b) - sold.get(a))', 'sold.get(a) - sold.get(b)).reverse()']),
  },
  seats: {
    apart: swap(s.seats, ['lines[number].includes(".".repeat(k))', 'lines[number].split(".").length - 1 >= k']),
    'from-zero': swap(s.seats, ['found = number', 'found = number - 1']),
  },
  both: {
    repeated: swap(s.both, ['new Set(lines[0].split(" "))', 'lines[0].split(" ")']),
    unsorted: swap(s.both, ['[...first].sort()', 'first']),
  },
}
export default slips
