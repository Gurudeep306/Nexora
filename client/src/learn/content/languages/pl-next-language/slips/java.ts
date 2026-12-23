import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  share: {
    whole: swap(right.share, ['(double) a / b', '(double) (a / b)']),
    minus: swap(right.share, ['Math.floorMod(hour + shift, 24)', '(hour + shift) % 24']),
  },
  marks: {
    shared: swap(right.marks, ['marks.clone()', 'marks']),
    unsorted: swap(right.marks, ['        Arrays.sort(ranked);\n', '']),
    whole: swap(right.marks, ['/ 2.0', '/ 2 * 1.0']),
  },
  words: {
    both: swap(right.words, ['a.length()', 'b.length()']),
    address: swap(right.words, ['a.equals(b)', 'a == b']),
  },
  stock: {
    zero: swap(right.stock, ['System.out.println("none")', 'System.out.println(0)']),
    empty: swap(right.stock, ['stock.containsKey(name)', 'stock.getOrDefault(name, 0) > 0']),
  },
}
export default slips
