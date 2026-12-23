import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

const slips: PackSlips = {
  share: {
    point: swap(right.share, ['a // b', 'a / b']),
  },
  marks: {
    shared: swap(right.marks, ['ranked = sorted(marks)', 'ranked = marks\nranked.sort()']),
    unsorted: swap(right.marks, ['sorted(marks)', 'marks']),
  },
  words: {
    both: swap(right.words, ['len(a)', 'len(b)']),
  },
  stock: {
    zero: swap(right.stock, ['print("none")', 'print(0)']),
    empty: swap(right.stock, ['elif words[1] in stock', 'elif stock.get(words[1])']),
  },
}
export default slips
