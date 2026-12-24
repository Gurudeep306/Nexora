import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  light: {
    'no-wrap': swap(done.light, ['(l + 1) % 3', 'l + 1']),
    two: swap(done.light, ['% 3', '% 2']),
  },
  op: {
    'only-add': swap(done.op, ["if (c == '-') return sub;\n    return mul;", "if (c == '-') return add;\n    return add;"]),
    'no-minus': swap(done.op, ["    if (c == '-') return sub;\n", '']),
  },
  split: {
    backwards: swap(done.split, ['u.c[0], u.c[1], u.c[2], u.c[3]', 'u.c[3], u.c[2], u.c[1], u.c[0]']),
    digits: swap(done.split, ['u.c[0], u.c[1], u.c[2], u.c[3]', 'u.n % 10, u.n / 10 % 10, u.n / 100 % 10, u.n / 1000 % 10'], ['%d %d %d %d', '%u %u %u %u']),
  },
  area: {
    'no-look': swap(done.area, ['    if (s.kind == SQUARE) return s.side * s.side;\n    return s.box.w * s.box.h;', '    return s.side * s.side;']),
    around: swap(done.area, ['return s.side * s.side', 'return 4 * s.side'], ['return s.box.w * s.box.h', 'return 2 * (s.box.w + s.box.h)']),
  },
}
export default slips
