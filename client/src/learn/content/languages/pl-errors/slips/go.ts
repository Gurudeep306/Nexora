import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['\t\t\tcontinue\n', '\t\t\tbreak\n']),
    'counts-all': swap(right.sum, ['\t\ttotal += n', '\t\tbad++\n\t\ttotal += n']),
    'counts-good': swap(right.sum, ['\t\t\tbad++\n', ''], ['total += n', 'total += n\n\t\tbad++']),
    ignored: swap(right.sum, ['n, err := strconv.Atoi(word)\n\t\tif err != nil {\n\t\t\tbad++\n\t\t\tcontinue\n\t\t}', 'n, _ := strconv.Atoi(word)']),
  },
  order: {
    skips: swap(right.order, ['\t\t\treturn 0, err\n', '\t\t\tcontinue\n']),
    both: swap(right.order, ['\t\t\treturn 0, err\n', '\t\t\tfmt.Println("no bill")\n']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
    zero: swap(right.withdraw, ['n <= 0', 'n < 0']),
  },
  average: {
    'as-zero': swap(right.average, ['\t\t\tskipped++\n', '\t\t\tskipped++\n\t\t\tcount++\n']),
    'zero-if-none': swap(right.average, ['"no marks"', '0, skipped']),
    'by-nothing': swap(right.average, ['\tif count == 0 {\n\t\tfmt.Println("no marks")\n\t} else {\n\t\tfmt.Println(total/count, skipped)\n\t}', '\tfmt.Println(total/count, skipped)']),
  },
}
export default slips
