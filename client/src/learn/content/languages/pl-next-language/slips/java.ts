import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['Math.floorMod(hour + shift, 24)', '(hour + shift)']),
    whole: swap(right.share, ['(double) a / b', '(double) (a / b)']),
    minus: swap(right.share, ['Math.floorMod(hour + shift, 24)', '(hour + shift) % 24']),
  },
  marks: {
    average: swap(right.marks, ['(ranked[1] + ranked[2]) / 2.0', '(ranked[0] + ranked[1] + ranked[2] + ranked[3]) / 4.0']),
    shared: swap(right.marks, ['marks.clone()', 'marks']),
    unsorted: swap(right.marks, ['        Arrays.sort(ranked);\n', '']),
    whole: swap(right.marks, ['/ 2.0', '/ 2 * 1.0']),
  },
  words: {
    lengths: swap(right.words, ['a.equals(b)', 'a.length() == b.length()']),
    both: swap(right.words, ['a.length()', 'b.length()']),
    address: swap(right.words, ['a.equals(b)', 'a == b']),
  },
  stock: {
    adds: swap(right.stock, ['stock.put(name, in.nextInt())', 'stock.merge(name, in.nextInt(), Integer::sum)']),
    first: swap(right.stock, ['stock.put(name, in.nextInt())', 'stock.putIfAbsent(name, in.nextInt())']),
    zero: swap(right.stock, ['System.out.println("none")', 'System.out.println(0)']),
    empty: swap(right.stock, ['stock.containsKey(name)', 'stock.getOrDefault(name, 0) > 0']),
  },
}
export default slips
