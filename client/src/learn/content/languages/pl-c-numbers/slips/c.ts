import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  buses: {
    'int-division': swap(done.buses, ['(double)children', 'children']),
    'plus-one': swap(done.buses, ['(int)ceil((double)children / seats)', 'children / seats + (int)ceil(0.5)']),
  },
  'safe-add': {
    'no-check': swap(done['safe-add'], ['    if (b > INT_MAX - a) printf("too big\\n");\n    else printf("%d\\n", a + b);', '    printf("%d\\n", (int)((unsigned)a + (unsigned)b));']),
    equal: swap(done['safe-add'], ['b > INT_MAX', 'b >= INT_MAX']),
  },
  whole: {
    atoi: swap(done.whole, ['long n = strtol(s, &end, 10);', 'long n = atoi(s);'], [`    if (end == s || *end != '\\0') printf("not a number\\n");\n    else printf(`, '    printf('], ['s[50], *end', 's[50]']),
    'half-check': swap(done.whole, [` || *end != '\\0'`, '']),
  },
  weekday: {
    month: swap(done.weekday, ['m - 1', 'm']),
    'no-mktime': swap(done.weekday, ['    mktime(&t);\n', '']),
  },
  range: {
    'no-lo': swap(done.range, ['lo + r', 'r']),
    span: swap(done.range, ['(hi - lo + 1)', '(hi - lo)']),
  },
}
export default slips
