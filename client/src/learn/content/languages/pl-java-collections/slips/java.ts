import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  words: {
    'both-lists': swap(right.words, ['Set<String> set = new HashSet<>()', 'List<String> set = new ArrayList<>()']),
    swapped: swap(right.words, ['list.size() + " " + set.size()', 'set.size() + " " + list.size()']),
  },
  total: {
    counts: swap(right.total, ['sum += x;', 'sum++;']),
    last: swap(right.total, ['sum += x;', 'sum = x;']),
  },
  'take-out': {
    position: swap(right['take-out'], ['Integer.valueOf(x)', 'x']),
    all: swap(right['take-out'], ['xs.remove(Integer.valueOf(x))', 'xs.removeIf(n -> n == x)']),
  },
  'keep-order': {
    'both-sorted': swap(right['keep-order'], ['new ArrayList<>(xs)', 'xs']),
    'never-sorted': swap(right['keep-order'], ['        Collections.sort(copy);\n', '']),
  },
}
export default slips
