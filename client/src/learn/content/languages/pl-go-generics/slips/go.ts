import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  ends: {
    reversed: swap(right.ends, ['	n := len(xs) - 1\n	xs[0], xs[n] = xs[n], xs[0]', '	for i, j := 0, len(xs)-1; i < j; i, j = i+1, j-1 {\n		xs[i], xs[j] = xs[j], xs[i]\n	}']),
    overwritten: swap(right.ends, ['	xs[0], xs[n] = xs[n], xs[0]', '	xs[0] = xs[n]\n	xs[n] = xs[0]']),
  },
  sums: {
    'through-int': swap(right.sums, ['	var s T\n', '	s := 0\n'], ['s += x', 's += int(x)'], ['	return s\n', '	return T(s)\n']),
    'skips-first': swap(right.sums, ['	for _, x := range xs {\n		s += x', '	for _, x := range xs[1:] {\n		s += x']),
  },
  unique: {
    neighbours: swap(right.unique, ['	seen := set[T]{}\n	out := []T{}\n	for _, x := range xs {\n		if seen.add(x) {', '	out := []T{}\n	for i, x := range xs {\n		if i == 0 || x != xs[i-1] {']),
    'the-repeats': swap(right.unique, ['if seen.add(x)', 'if !seen.add(x)']),
  },
  filter: {
    'thrown-out': swap(right.filter, ['if keep(x)', 'if !keep(x)']),
    'first-only': swap(right.filter, ['			out = append(out, x)\n', '			return append(out, x)\n']),
  },
}
export default slips
