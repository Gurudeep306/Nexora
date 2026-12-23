import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['            bad++;\n', '            bad++;\n            break;\n']),
    'counts-all': swap(right.sum, ['            total += n;', '            total += n;\n            bad++;']),
  },
  order: {
    skips: swap(right.order, ['if (p < 0) return -1;', 'if (p < 0) continue;']),
    both: swap(right.order, ['if (p < 0) return -1;', 'if (p < 0) {\n            puts("no bill");\n            continue;\n        }']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
  },
  average: {
    'as-zero': swap(right.average, ['skipped++;', 'skipped++;\n            count++;']),
    'zero-if-none': swap(right.average, ['puts("no marks")', 'printf("0 %d\\n", skipped)']),
  },
}
export default slips
