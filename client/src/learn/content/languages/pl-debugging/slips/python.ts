import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  message: {
    stops: swap(right.message, ['    print("unknown" if s is None else s.mark)', '    if s is None:\n        print("unknown")\n        break\n    print(s.mark)']),
    silent: swap(right.message, ['    print("unknown" if s is None else s.mark)', '    if s is not None:\n        print(s.mark)']),
    both: swap(right.message, ['    print("unknown" if s is None else s.mark)', '    if s is None:\n        print("unknown")\n    print(s and s.mark)']),
    'still-stops': swap(right.message, ['"unknown" if s is None else s.mark', 's.mark']),
  },
  repeat: {
    'from-zero': swap(right.repeat, ['best = xs[0]', 'best = 0']),
    'from-hundred': swap(right.repeat, ['best = xs[0]', 'best = 100']),
  },
  look: {
    'counts-all': swap(right.look, ['        else:\n            run = 0\n', '']),
    'last-row': swap(right.look, ['return best', 'return run']),
    'starts-at-one': swap(right.look, ['        else:\n            run = 0', '        else:\n            run = 1']),
  },
  halve: {
    tenth: swap(right.halve, ['amount - amount // 10', 'amount // 10']),
    'ten-off': swap(right.halve, ['amount - amount // 10', 'amount - 10']),
    'over-hundred': swap(right.halve, ['amount >= 100', 'amount > 100']),
    'with-point': swap(right.halve, ['amount - amount // 10', 'amount * 0.9']),
  },
  tests: {
    'one-left': swap(right.tests, ['age < 65', 'age >= 18']),
    'other-left': swap(right.tests, ['age < 18', 'age < 17']),
    'edge-64': swap(right.tests, ['age < 65', 'age < 64']),
  },
}
export default slips
