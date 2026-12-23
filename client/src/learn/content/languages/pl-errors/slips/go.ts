import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['\t\t\tcontinue\n', '\t\t\tbreak\n']),
    'counts-all': swap(right.sum, ['\t\ttotal += n', '\t\tbad++\n\t\ttotal += n']),
  },
  order: {
    skips: swap(right.order, ['\t\t\treturn 0, err\n', '\t\t\tcontinue\n']),
    both: swap(right.order, ['\t\t\treturn 0, err\n', '\t\t\tfmt.Println("no bill")\n']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
  },
  average: {
    'as-zero': swap(right.average, ['\t\t\tskipped++\n', '\t\t\tskipped++\n\t\t\tcount++\n']),
    'zero-if-none': swap(right.average, ['"no marks"', '0, skipped']),
  },
}
export default slips
