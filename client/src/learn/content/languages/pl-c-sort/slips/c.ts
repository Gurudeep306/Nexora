import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'count-if': {
    fixed: swap(done['count-if'], ['if (test(xs[i]))', 'if (is_even(xs[i]) && test)']),
    place: swap(done['count-if'], ['test(xs[i])', 'test(i)']),
  },
  'even-first': {
    rising: swap(done['even-first'], ['    if (x % 2 != y % 2) return x % 2 - y % 2;\n', '']),
    'no-tie': swap(done['even-first'], ['    if (x % 2 != y % 2) return x % 2 - y % 2;\n    return (x > y) - (x < y);', '    return x % 2 - y % 2;']),
  },
  different: {
    'not-sorted': swap(done.different, ['    qsort(xs, n, sizeof xs[0], cmp);', '    (void)cmp;']),
    first: swap(done.different, ['if (i == 0 || xs[i] != xs[i - 1])', 'if (i > 0 && xs[i] != xs[i - 1])']),
  },
  board: {
    'no-tie': swap(done.board, ['return strcmp(p->name, q->name);', 'return 0;']),
    lowest: swap(done.board, ['return -1;', 'return 2;'], ['return 1;', 'return -1;']),
  },
  price: {
    'not-sorted': swap(done.price, ['    qsort(list, n, sizeof list[0], by_name);\n', '']),
    'no-null': swap(done.price, ['    if (p == NULL) printf("not sold\\n");\n    else printf(', '    printf(']),
  },
}
export default slips
