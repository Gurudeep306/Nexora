import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  message: {
    stops: swap(right.message, ['if (s == null) System.out.println("unknown");\n            else System.out.println(s.mark());', 'if (s == null) {\n                System.out.println("unknown");\n                break;\n            }\n            System.out.println(s.mark());']),
    silent: swap(right.message, ['if (s == null) System.out.println("unknown");\n            else System', 'if (s != null) System']),
    'still-stops': swap(right.message, ['            if (s == null) System.out.println("unknown");\n            else System.out.println(s.mark());', '            System.out.println(s.mark());']),
  },
  repeat: {
    'from-zero': swap(right.repeat, ['best = xs[0]', 'best = 0']),
    'from-hundred': swap(right.repeat, ['best = xs[0]', 'best = 100']),
  },
  look: {
    'counts-all': swap(right.look, [' else {\n                run = 0;\n            }', '']),
    'last-row': swap(right.look, ['return best', 'return run']),
    'starts-at-one': swap(right.look, ['else {\n                run = 0;', 'else {\n                run = 1;']),
  },
  halve: {
    tenth: swap(right.halve, ['amount - amount / 10', 'amount / 10']),
    'ten-off': swap(right.halve, ['amount - amount / 10', 'amount - 10']),
    'over-hundred': swap(right.halve, ['amount >= 100', 'amount > 100']),
  },
  tests: {
    'one-left': swap(right.tests, ['age < 65', 'age >= 18']),
    'other-left': swap(right.tests, ['age < 18', 'age < 17']),
    'edge-64': swap(right.tests, ['age < 65', 'age < 64']),
  },
}
export default slips
