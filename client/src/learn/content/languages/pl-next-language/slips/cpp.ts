import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['((hour + shift) % 24 + 24) % 24', 'hour + shift']),
    whole: swap(right.share, ['static_cast<double>(a) / b', 'static_cast<double>(a / b)']),
    minus: swap(right.share, ['((hour + shift) % 24 + 24) % 24', '(hour + shift) % 24']),
  },
  marks: {
    average: swap(right.marks, ['(ranked[1] + ranked[2]) / 2.0', '(ranked[0] + ranked[1] + ranked[2] + ranked[3]) / 4.0']),
    shared: swap(right.marks, ['auto ranked', 'auto& ranked']),
    unsorted: swap(right.marks, ['    std::sort(ranked.begin(), ranked.end());\n', '']),
    whole: swap(right.marks, ['/ 2.0', '/ 2 * 1.0']),
  },
  words: {
    lengths: swap(right.words, ['a == b ?', 'a.size() == b.size() ?']),
    both: swap(right.words, ['letters(a)', 'letters(b)']),
    bytes: swap(right.words, ['letters(a)', 'a.size()']),
  },
  stock: {
    adds: swap(right.stock, ['            std::cin >> stock[name];', '            int more;\n            std::cin >> more;\n            stock[name] += more;']),
    first: swap(right.stock, ['            std::cin >> stock[name];', '            int count;\n            std::cin >> count;\n            stock.insert({name, count});']),
    zero: swap(right.stock, ['none', '0']),
    empty: swap(right.stock, ['stock.count(name)', 'stock[name] > 0']),
  },
}
export default slips
