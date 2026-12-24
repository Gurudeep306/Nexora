import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  totals: {
    'hash-order': swap(right.totals, ['Sale::city, TreeMap::new, ', 'Sale::city, ']),
    counts: swap(right.totals, ['Collectors.summingInt(Sale::amount)', 'Collectors.summingInt(s -> 1)']),
    'last-one': swap(right.totals, ['Collectors.groupingBy(\n                Sale::city, TreeMap::new, Collectors.summingInt(Sale::amount))', 'Collectors.toMap(\n                Sale::city, Sale::amount, (a, b) -> b, TreeMap::new)']),
  },
  primes: {
    'limit-first': swap(right.primes, ['.filter(Main::isPrime)\n                .limit(n)', '.limit(n)\n                .filter(Main::isPrime)']),
    'after-from': swap(right.primes, ['iterate(from,', 'iterate(from + 1,']),
  },
  vocabulary: {
    case: swap(right.vocabulary, ['                .map(String::toLowerCase)\n', '']),
    repeated: swap(right.vocabulary, ['                .distinct()\n', '']),
  },
  'first-with': {
    'last-match': swap(right['first-with'], ['.findFirst()', '.reduce((a, b) -> b)']),
    small: swap(right['first-with'], ['                    .map(String::toUpperCase)\n', '']),
  },
}
export default slips
