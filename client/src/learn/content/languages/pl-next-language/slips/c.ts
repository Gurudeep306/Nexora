import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

const slips: PackSlips = {
  share: {
    whole: swap(right.share, ['(double)a / b', '(double)(a / b)']),
    minus: swap(right.share, ['((hour + shift) % 24 + 24) % 24', '(hour + shift) % 24']),
  },
  marks: {
    shared: swap(right.marks, ['int ranked[4];\n    memcpy(ranked, marks, sizeof marks);', 'int *ranked = marks;']),
    unsorted: swap(right.marks, ['    qsort(ranked, 4, sizeof ranked[0], smaller);\n', '']),
    whole: swap(right.marks, ['/ 2.0', '/ 2 * 1.0']),
  },
  words: {
    both: swap(right.words, ['letters(a)', 'letters(b)']),
    bytes: swap(right.words, ['letters(a)', '(int)strlen(a)']),
    address: swap(right.words, ['strcmp(a, b) == 0', '&a[0] == &b[0]']),
  },
  stock: {
    zero: swap(right.stock, ['none', '0']),
    empty: swap(right.stock, ['else if (at < size)', 'else if (at < size && stock[at] > 0)']),
  },
}
export default slips
