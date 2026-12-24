import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  max2: {
    open: swap(done.max2, ['((a) > (b) ? (a) : (b))', '(a) > (b) ? (a) : (b)']),
    smaller: swap(done.max2, ['(a) > (b)', '(a) < (b)']),
  },
  average: {
    whole: swap(done.average, ['double sum = 0', 'int sum = 0']),
    sum: swap(done.average, ['return sum / n', 'return sum']),
  },
  ticket: {
    forgets: swap(done.ticket, ['static int last = 0;\n\n', ''], ['    last++;', '    int last = 0;\n    last++;']),
    zero: swap(done.ticket, ['    last++;\n    return last;', '    return last++;']),
  },
  stale: {
    all: swap(done.stale, ['source[i] > target) return true;', 'source[i] <= target) return false;'], ['    }\n    return false;', '    }\n    return true;']),
    older: swap(done.stale, ['source[i] > target', 'source[i] < target']),
  },
}
export default slips
