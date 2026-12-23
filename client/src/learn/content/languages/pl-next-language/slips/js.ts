import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

const slips: PackSlips = {
  share: {
    tail: swap(right.share, ['Math.floor(a / b)', 'a / b']),
    minus: swap(right.share, ['(((hour + shift) % 24) + 24) % 24', '(hour + shift) % 24']),
  },
  marks: {
    shared: swap(right.marks, ['[...marks]', 'marks']),
    unsorted: swap(right.marks, ['.sort((a, b) => a - b)', '']),
    astext: swap(right.marks, ['sort((a, b) => a - b)', 'sort()']),
  },
  words: {
    both: swap(right.words, ['a.length', 'b.length']),
  },
  stock: {
    zero: swap(right.stock, ["console.log('none')", 'console.log(0)']),
    empty: swap(right.stock, ['stock.has(name)', 'stock.get(name)']),
  },
}
export default slips
