import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/cpp'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  evens: {
    odds: swap(done.evens, ['% 2 == 0', '% 2 != 0']),
    untold: swap(done.evens, ['    *count = k;\n', '    if (k < 0) *count = k;\n']),
  },
  push: {
    'one-more': swap(done.push, ['l.cap * 2', 'l.cap + 1']),
    uncounted: swap(done.push, ['    l.count++;\n', '']),
  },
  mirror: {
    same: swap(done.mirror, ['new Point{p->y, p->x}', 'new Point(*p)']),
    'in-place': swap(done.mirror, ['    return new Point{p->y, p->x};', '    *p = {p->y, p->x};\n    return p;']),
  },
  join: {
    over: swap(done.join, ['out + std::strlen(a)', 'out']),
    turned: swap(done.join, ['std::strcpy(out, a);', 'std::strcpy(out, b);'], ['std::strcpy(out + std::strlen(a), b);', 'std::strcpy(out + std::strlen(b), a);']),
  },
  release: {
    rows: swap(done.release, ['    give(rows);\n', '']),
    table: swap(done.release, ['    for (int i = 0; i < n; i++) give(rows[i]);\n', '    (void)n;\n']),
  },
}
export default slips
