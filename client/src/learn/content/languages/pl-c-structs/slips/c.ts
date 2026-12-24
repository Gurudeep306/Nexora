import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  size: {
    sum: swap(done.size, ['        while (at % size != 0) at++;\n', ''], ['    while (at % largest != 0) at++;\n', '    (void)largest;\n']),
    'no-end': swap(done.size, ['    while (at % largest != 0) at++;\n', '    (void)largest;\n']),
  },
  best: {
    'last-tie': swap(done.best, ['p->marks > top->marks', 'p->marks >= top->marks']),
    first: swap(done.best, ['if (p->marks > top->marks) top = p;', 'if (p->marks > top->marks) (void)*top;']),
  },
  clone: {
    shallow: swap(done.clone, ['    b.items = calloc(a->n, sizeof *b.items);\n    if (b.items != NULL) memcpy(b.items, a->items, a->n * sizeof *b.items);\n', '']),
    'one-item': swap(done.clone, ['a->n * sizeof *b.items', 'sizeof *b.items']),
  },
  robot: {
    pointer: swap(done.robot, ['void step(Robot *r, char c) {', 'void step(Robot *a, char c) {\n    Robot copy = *a, *r = &copy;']),
    axes: swap(done.robot, ["'R') r->x++", "'R') r->y++"], ["'L') r->x--", "'L') r->y--"], ["'U') r->y++", "'U') r->x++"], ["'D') r->y--", "'D') r->x--"]),
  },
  pack: {
    'year-low': swap(done.pack, ['y << 9', 'y << 5']),
    'month-low': swap(done.pack, ['m << 5', 'm << 4']),
  },
}
export default slips
