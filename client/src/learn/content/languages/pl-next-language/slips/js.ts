import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['(((hour + shift) % 24) + 24) % 24', 'hour + shift']),
    tail: swap(right.share, ['Math.floor(a / b)', 'a / b']),
    minus: swap(right.share, ['(((hour + shift) % 24) + 24) % 24', '(hour + shift) % 24']),
  },
  marks: {
    average: swap(right.marks, ['(ranked[1] + ranked[2]) / 2', '(ranked[0] + ranked[1] + ranked[2] + ranked[3]) / 4']),
    shared: swap(right.marks, ['[...marks]', 'marks']),
    unsorted: swap(right.marks, ['.sort((a, b) => a - b)', '']),
    astext: swap(right.marks, ['sort((a, b) => a - b)', 'sort()']),
  },
  words: {
    lengths: swap(right.words, ['a === b', 'a.length === b.length']),
    both: swap(right.words, ['a.length', 'b.length']),
  },
  stock: {
    adds: swap(right.stock, ['stock.set(name, Number(count))', 'stock.set(name, (stock.get(name) ?? 0) + Number(count))']),
    first: swap(right.stock, ['    stock.set(name, Number(count))', '    if (!stock.has(name)) stock.set(name, Number(count))']),
    zero: swap(right.stock, ["console.log('none')", 'console.log(0)']),
    empty: swap(right.stock, ['stock.has(name)', 'stock.get(name)']),
  },
}
export default slips
