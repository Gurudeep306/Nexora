import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  divide: {
    'one-message': swap(right.divide, ['"by zero"', '"not a number"']),
    stops: swap(right.divide, ['System.out.println("not a number");', 'System.out.println("not a number");\n                break;'], ['System.out.println("by zero");', 'System.out.println("by zero");\n                break;']),
  },
  account: {
    'taken-anyway': swap(right.account, ['if (amount > balance) throw new TooLittle(amount - balance);\n        balance -= amount;', 'balance -= amount;\n        if (balance < 0) throw new TooLittle(-balance);']),
    'whole-sum': swap(right.account, ['new TooLittle(amount - balance)', 'new TooLittle(amount)']),
  },
  tags: {
    'empty-close': swap(right.tags, ['System.out.print("</" + name + ">");', '']),
    'no-slash': swap(right.tags, ['"</"', '"<"']),
  },
  retry: {
    'one-less': swap(right.retry, ['i <= k', 'i < k']),
    'no-limit': swap(right.retry, ['i <= k', 'k > 0']),
  },
}
export default slips
