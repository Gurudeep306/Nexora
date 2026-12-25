import { goImports } from '../../gotrack'
import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'sleep-sort': {
    'no-wait': swap(right['sleep-sort'], ['	wg.Wait()\n', '']),
    'one-by-one': swap(right['sleep-sort'], ['		}()\n	}\n	wg.Wait()\n', '		}()\n		wg.Wait()\n	}\n']),
  },
  schedule: {
    'in-turn': swap(right.schedule, ['	for _, x := range xs {\n		next := slices.Index(free, slices.Min(free))\n		free[next] += x', '	for i, x := range xs {\n		free[i%p] += x']),
    evenly: swap(right.schedule, goImports(['slices'], []), ['	free := make([]int, p)\n	for _, x := range xs {\n		next := slices.Index(free, slices.Min(free))\n		free[next] += x\n	}\n	fmt.Println(slices.Max(free))', '	sum := 0\n	for _, x := range xs {\n		sum += x\n	}\n	fmt.Println((sum + p - 1) / p)']),
  },
  'count-words': {
    'too-soon': swap(right['count-words'], goImports(['bufio', 'os', 'strings', 'sync', 'sync/atomic'], ['bufio', 'os', 'strings', 'sync', 'sync/atomic', 'time']), ['			defer wg.Done()\n', '			defer wg.Done()\n			time.Sleep(200 * time.Millisecond)\n'], ['	wg.Wait()\n	fmt.Println(total.Load())\n', '	fmt.Println(total.Load())\n	wg.Wait()\n']),
    lines: swap(right['count-words'], goImports(['bufio', 'os', 'strings', 'sync', 'sync/atomic'], ['bufio', 'os', 'sync', 'sync/atomic']), ['		line := in.Text()\n', ''], ['int64(len(strings.Fields(line)))', '1']),
  },
  parts: {
    'no-rest': swap(right.parts, ['	sums := make', '	pieces = pieces[:len(xs)/k]\n	sums := make']),
    'running-sum': swap(right.parts, ['	for i, p := range pieces {\n		wg.Add(1)\n		go func() {\n			defer wg.Done()\n			for _, x := range p {\n				sums[i] += x\n			}\n		}()\n	}\n	wg.Wait()\n	total := 0\n	for _, s := range sums {\n		total += s\n	}\n', '	total := 0\n	for i, p := range pieces {\n		for _, x := range p {\n			total += x\n		}\n		sums[i] = total\n	}\n	wg.Wait()\n']),
  },
}
export default slips
