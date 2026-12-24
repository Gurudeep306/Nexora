import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  next: {
    round: swap(done.next, ['    if (x == INT_MAX) return x;\n    return x + 1;', '    return (int)((unsigned)x + 1u);']),
    stays: swap(done.next, ['return x + 1;', 'return x;']),
  },
  add: {
    'top-only': swap(done.add, ['    if (b < 0 && a < INT_MIN - b) return false;\n', ''], ['*sum = a + b;', '*sum = (int)((unsigned)a + (unsigned)b);']),
    'too-careful': swap(done.add, ['a > INT_MAX - b', 'a >= INT_MAX - b']),
  },
  shift: {
    still: swap(done.shift, ['a[i] = a[i + 1]', 'a[i] = a[i]']),
    copies: swap(done.shift, ['a[i] = a[i + 1]', 'a[i + 1] = a[i]']),
  },
  get: {
    behind: swap(done.get, ['i >= n', 'i > n']),
    before: swap(done.get, ['i < 0 || ', '']),
  },
}
export default slips
