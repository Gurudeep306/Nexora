import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  checker: {
    stops: swap(s.checker, ['            fine = False\n', '            return\n']),
    both: swap(s.checker, ['            fine = False\n', '']),
  },
  longest: {
    last: swap(s.longest, ['max(fits,', 'max(reversed(fits),']),
    below: swap(s.longest, ['len(w) <= limit', 'len(w) < limit']),
    'nothing-fits': swap(s.longest, [', default=None', '']),
  },
  group: {
    'only-last': swap(s.group, ['groups.setdefault(key(x), []).append(x)', 'groups[key(x)] = [x]']),
    keys: swap(s.group, ['.append(x)', '.append(key(x))']),
  },
}
export default slips
