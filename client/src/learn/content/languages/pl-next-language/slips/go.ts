import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['((hour+shift)%24+24)%24', 'hour+shift']),
    whole: swap(right.share, ['float64(a)/float64(b)', 'float64(a/b)']),
    minus: swap(right.share, ['((hour+shift)%24+24)%24', '(hour+shift)%24']),
  },
  marks: {
    average: swap(right.marks, ['float64(ranked[1]+ranked[2])/2', 'float64(ranked[0]+ranked[1]+ranked[2]+ranked[3])/4']),
    shared: swap(right.marks, ['slices.Clone(marks)', 'marks']),
    unsorted: swap(right.marks, ['\tslices.Sort(ranked)\n', '']),
    whole: swap(right.marks, ['float64(ranked[1]+ranked[2])/2', 'float64((ranked[1]+ranked[2])/2)']),
  },
  words: {
    lengths: swap(right.words, ['a == b', 'len(a) == len(b)']),
    both: swap(right.words, ['RuneCountInString(a)', 'RuneCountInString(b)']),
    bytes: swap(right.words, ['utf8.RuneCountInString(a)', 'len(a)'], ['import (\n\t"fmt"\n\t"unicode/utf8"\n)', 'import "fmt"']),
  },
  stock: {
    adds: swap(right.stock, ['stock[name] = count', 'stock[name] += count']),
    first: swap(right.stock, ['\t\t\tstock[name] = count', '\t\t\tif _, known := stock[name]; !known {\n\t\t\t\tstock[name] = count\n\t\t\t}']),
    zero: swap(right.stock, ['fmt.Println("none")', 'fmt.Println(0)']),
    empty: swap(right.stock, ['; found {', '; found && count > 0 {']),
  },
}
export default slips
