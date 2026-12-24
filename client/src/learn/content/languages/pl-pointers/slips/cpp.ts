import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/cpp'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  split: {
    crossed: swap(done.split, ['*hours = total / 60', '*hours = total % 60'], ['*minutes = total % 60', '*minutes = total / 60']),
    'no-star': swap(done.split, ['    *hours = total / 60;\n    *minutes = total % 60;', '    int h = total / 60, m = total % 60;\n    hours = &h;\n    minutes = &m;']),
  },
  largest: {
    smallest: swap(done.largest, ['*p > *best', '*p < *best']),
    writes: swap(done.largest, ['best = p;', '*best = *p;']),
  },
  negative: {
    last: swap(done.negative, ['    for (', '    int* found = nullptr;\n    for ('], ['return p;', 'found = p;'], ['return nullptr;', 'return found;']),
    'gives-up': swap(done.negative, ['return p;', 'return p;\n        return nullptr;']),
  },
  later: {
    'no-carry': swap(done.later, ['    t->h = all / 60 % 24;\n', '']),
    day: swap(done.later, [' % 24', '']),
  },
  take: {
    stands: swap(done.take, ['    while (', '    const char* p = *s;\n    while ('], ['isdigit((unsigned char)**s)', 'isdigit((unsigned char)*p)'], ["(**s - '0')", "(*p - '0')"], ['(*s)++', 'p++']),
    digits: swap(done.take, ['n * 10 + ', 'n + ']),
  },
}
export default slips
