import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  share: {
    whole: swap(right.share, ['static_cast<double>(a) / b', 'static_cast<double>(a / b)']),
    minus: swap(right.share, ['((hour + shift) % 24 + 24) % 24', '(hour + shift) % 24']),
  },
  marks: {
    shared: swap(right.marks, ['auto ranked', 'auto& ranked']),
    unsorted: swap(right.marks, ['    std::sort(ranked.begin(), ranked.end());\n', '']),
    whole: swap(right.marks, ['/ 2.0', '/ 2 * 1.0']),
  },
  words: {
    both: swap(right.words, ['letters(a)', 'letters(b)']),
    bytes: swap(right.words, ['letters(a)', 'a.size()']),
  },
  stock: {
    zero: swap(right.stock, ['none', '0']),
    empty: swap(right.stock, ['stock.count(name)', 'stock[name] > 0']),
  },
}
export default slips
