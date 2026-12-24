import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'even-odd': {
    counted: swap(right['even-odd'], ['x%2 == 0 {\n				sum += x', 'x%2 == 0 {\n				sum++'], ['x%2 != 0 {\n				sum += x', 'x%2 != 0 {\n				sum++']),
    swapped: swap(right['even-odd'], ['<-evens)', '<-odds)'], ['"odd", <-odds)', '"odd", <-evens)']),
  },
  'last-k': {
    'first-k': swap(right['last-k'], ['			<-ch\n', '			break\n']),
    'gets-stuck': swap(right['last-k'], ['		if len(ch) == cap(ch) {\n			<-ch\n		}\n', '']),
  },
  pipeline: {
    'never-closed': swap(right.pipeline, ['		defer close(out)\n		for _, x := range xs {', '		for _, x := range xs {']),
    'zero-too': swap(right.pipeline, ['x > 0', 'x >= 0']),
  },
  pool: {
    'as-they-come': swap(right.pool, ['out := make([]int, len(xs))', 'out := []int{}\n	var mu sync.Mutex'], ['				out[i] = slow(xs[i])\n', '				y := slow(xs[i])\n				mu.Lock()\n				out = append(out, y)\n				mu.Unlock()\n']),
    'one-each': swap(right.pool, ['	jobs := make(chan int)', '	jobs := make(chan int, len(xs))'], ['			for i := range jobs {\n				out[i] = slow(xs[i])\n			}\n', '			i := <-jobs\n			out[i] = slow(xs[i])\n']),
  },
}
export default slips
