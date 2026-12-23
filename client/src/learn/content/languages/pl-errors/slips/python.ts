import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['        bad += 1\n', '        bad += 1\n        break\n']),
    'counts-all': swap(right.sum, ['    try:\n', '    bad += 1\n    try:\n'], ['    except ValueError:\n        bad += 1', '    except ValueError:\n        pass']),
  },
  order: {
    skips: swap(right.order, ['        result += price(item)\n', '        try:\n            result += price(item)\n        except KeyError:\n            pass\n']),
    both: swap(right.order, ['        result += price(item)\n', '        try:\n            result += price(item)\n        except KeyError:\n            print("no bill")\n']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 or ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
  },
  average: {
    'as-zero': swap(right.average, ['        skipped += 1', '        skipped += 1\n        count += 1']),
    'zero-if-none': swap(right.average, ['"no marks"', '0, skipped']),
  },
}
export default slips
