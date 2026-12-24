import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['(hour + shift) % 24', 'hour + shift']),
    point: swap(right.share, ['a // b', 'a / b']),
  },
  marks: {
    average: swap(right.marks, ['(ranked[1] + ranked[2]) / 2', 'sum(marks) / 4']),
    shared: swap(right.marks, ['ranked = sorted(marks)', 'ranked = marks\nranked.sort()']),
    unsorted: swap(right.marks, ['sorted(marks)', 'marks']),
  },
  words: {
    lengths: swap(right.words, ['a == b', 'len(a) == len(b)']),
    both: swap(right.words, ['len(a)', 'len(b)']),
  },
  stock: {
    adds: swap(right.stock, ['stock[words[1]] = int(words[2])', 'stock[words[1]] = stock.get(words[1], 0) + int(words[2])']),
    first: swap(right.stock, ['stock[words[1]] = int(words[2])', 'stock.setdefault(words[1], int(words[2]))']),
    zero: swap(right.stock, ['print("none")', 'print(0)']),
    empty: swap(right.stock, ['elif words[1] in stock', 'elif stock.get(words[1])']),
  },
}
export default slips
