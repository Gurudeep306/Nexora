import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['        bad += 1\n', '        bad += 1\n        break\n']),
    'counts-all': swap(right.sum, ['    try:\n', '    bad += 1\n    try:\n'], ['    except ValueError:\n        bad += 1', '    except ValueError:\n        pass']),
    'counts-good': swap(right.sum, ['        total += int(word)', '        total += int(word)\n        bad += 1'], ['ValueError:\n        bad += 1', 'ValueError:\n        pass']),
    'no-minus': swap(right.sum, ['    try:\n        total += int(word)\n    except ValueError:\n', '    if word.isdigit():\n        total += int(word)\n    else:\n']),
  },
  order: {
    skips: swap(right.order, ['        result += price(item)\n', '        try:\n            result += price(item)\n        except KeyError:\n            pass\n']),
    both: swap(right.order, ['        result += price(item)\n', '        try:\n            result += price(item)\n        except KeyError:\n            print("no bill")\n']),
    none: swap(right.order, ['        result += price(item)\n', '        try:\n            result += price(item)\n        except KeyError:\n            print("no bill")\n            return None\n']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 or ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
    zero: swap(right.withdraw, ['n <= 0', 'n < 0']),
  },
  average: {
    'as-zero': swap(right.average, ['        skipped += 1', '        skipped += 1\n        count += 1']),
    'zero-if-none': swap(right.average, ['"no marks"', '0, skipped']),
    decimals: swap(right.average, ['total // count', 'total / count']),
  },
}
export default slips
