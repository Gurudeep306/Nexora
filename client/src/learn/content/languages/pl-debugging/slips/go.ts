import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  message: {
    stops: swap(right.message, ['fmt.Println("unknown")', 'fmt.Println("unknown")\n\t\t\tbreak']),
    silent: swap(right.message, ['if s == nil {\n\t\t\tfmt.Println("unknown")\n\t\t} else {', 'if s != nil {']),
    'still-stops': swap(right.message, ['\t\tif s == nil {\n\t\t\tfmt.Println("unknown")\n\t\t} else {\n\t\t\tfmt.Println(s.mark)\n\t\t}', '\t\tfmt.Println(s.mark)']),
  },
  repeat: {
    'from-zero': swap(right.repeat, ['best := xs[0]', 'best := 0']),
    'from-hundred': swap(right.repeat, ['best := xs[0]', 'best := 100']),
  },
  look: {
    'counts-all': swap(right.look, [' else {\n\t\t\trun = 0\n\t\t}', '']),
    'last-row': swap(right.look, ['return best', 'return run']),
    'starts-at-one': swap(right.look, ['else {\n\t\t\trun = 0', 'else {\n\t\t\trun = 1']),
  },
  halve: {
    tenth: swap(right.halve, ['amount - amount/10', 'amount / 10']),
    'ten-off': swap(right.halve, ['amount - amount/10', 'amount - 10']),
    'over-hundred': swap(right.halve, ['amount >= 100', 'amount > 100']),
  },
  tests: {
    'one-left': swap(right.tests, ['age < 65', 'age >= 18']),
    'other-left': swap(right.tests, ['age < 18', 'age < 17']),
    'edge-64': swap(right.tests, ['age < 65', 'age < 64']),
  },
}
export default slips
