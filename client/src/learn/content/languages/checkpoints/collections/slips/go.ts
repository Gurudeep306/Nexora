import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['pieces * price', 'price']),
    pieces: swap(s.sum, ['	total := 0\n', '	total := 0\n	count := 0\n'], ['		total +=', '		count += pieces\n		total +='], ['", n, total', '", count, total']),
  },
  biggest: {
    price: swap(s.biggest, ['if money > best', 'if price > best'], ['best = money', 'best = price']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['sold[item] += money', 'sold[item] = money']),
    'every-line': swap(s.items, ['		if _, known := sold[item]; !known {\n			names = append(names, item)\n		}\n		sold[item] += money\n', '		names = append(names, fmt.Sprint(item, " ", money))\n'], ['	sold := map[string]int{}\n', ''], ['name, sold[name]', 'name']),
    alphabet: swap(s.items, ['import "fmt"\n', 'import (\n	"fmt"\n	"slices"\n)\n'], ['	for _, name', '	slices.Sort(names)\n	for _, name']),
  },
  top: {
    smallest: swap(s.top, ['sold[b] - sold[a]', 'sold[a] - sold[b]']),
    all: swap(s.top, [' && i < 3', '']),
    turned: swap(s.top, ['return sold[b] - sold[a] })\n', 'return sold[a] - sold[b] })\n	slices.Reverse(names)\n']),
  },
  seats: {
    apart: swap(s.seats, ['strings.Contains(row, strings.Repeat(".", k))', 'strings.Count(row, ".") >= k']),
    'from-zero': swap(s.seats, ['Println(r)', 'Println(r - 1)']),
  },
  both: {
    repeated: swap(s.both, ['		done[thing] = true\n', '']),
    unsorted: swap(s.both, ['	slices.Sort(first)\n', '']),
  },
}
export default slips
