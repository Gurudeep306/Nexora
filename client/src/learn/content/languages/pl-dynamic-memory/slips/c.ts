import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  evens: {
    odds: swap(done.evens, ['% 2 == 0', '% 2 != 0']),
    untold: swap(done.evens, ['    *count = k;\n', '    if (k < 0) *count = k;\n']),
  },
  push: {
    'one-more': swap(done.push, ['l->cap * 2', 'l->cap + 1']),
    uncounted: swap(done.push, ['    l->count++;\n', '']),
  },
  mirror: {
    same: swap(done.mirror, ['(Point){p->y, p->x}', '*p']),
    'in-place': swap(done.mirror, ['    Point *out = malloc(sizeof *out);\n    if (out != NULL) *out = (Point){p->y, p->x};\n    return out;', '    *p = (Point){p->y, p->x};\n    return p;']),
  },
  join: {
    over: swap(done.join, ['out + strlen(a)', 'out']),
    turned: swap(done.join, ['strcpy(out, a);', 'strcpy(out, b);'], ['strcpy(out + strlen(a), b);', 'strcpy(out + strlen(b), a);']),
  },
  release: {
    rows: swap(done.release, ['    give(rows);\n', '']),
    table: swap(done.release, ['    for (int i = 0; i < n; i++) give(rows[i]);\n', '    (void)n;\n']),
  },
}
export default slips
