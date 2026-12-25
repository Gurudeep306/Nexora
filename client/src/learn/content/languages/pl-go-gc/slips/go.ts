import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  largest: {
    'from-zero': swap(right.largest, ['best := xs[0]', 'best := 0']),
    'no-look': swap(right.largest, ['	if len(xs) == 0 {\n		return 0, false\n	}\n', '']),
  },
  garbage: {
    'one-step': swap(right.garbage, ['		mark(y)\n', '		marked[y] = true\n']),
    counting: swap(right.garbage, ['		names[a], names[b] = true, true\n', '		names[a], names[b], marked[b] = true, true, true\n'], ['	mark("main")\n', '	marked["main"] = true\n'], ['	for _, y := range links[x] {\n		mark(y)\n	}\n', '']),
  },
  'in-place': {
    'new-one': swap(right['in-place'], ['kept := xs[:0]', 'kept := []int{}']),
    behind: swap(right['in-place'], ['kept := xs[:0]', 'kept := xs']),
  },
  cache: {
    'never-out': swap(right.cache, ['		if len(order) == k {\n			delete(store, order[0])\n			order[0] = ""\n			order = order[1:]\n		}\n', '']),
    'by-use': swap(right.cache, ['package main\n\nimport "fmt"\n', 'package main\n\nimport (\n	"fmt"\n	"slices"\n)\n'], ['			fmt.Println("hit")\n', '			fmt.Println("hit")\n			i := slices.Index(order, w)\n			order = append(slices.Delete(order, i, i+1), w)\n']),
  },
}
export default slips
