import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'carries-over': swap(right.digits, ['    int total = 0;', '    static int total = 0;']),
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
    'last-digit': swap(right.digits, ['while (n > 0)', 'if (n > 0)']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['    if (count > 3) {\n        free(held[0]);\n        for (int i = 1; i < count; i++) held[i - 1] = held[i];\n        count--;\n    }\n', '']),
    'keeps-first': swap(right.remember, ['        free(held[0]);\n        for (int i = 1; i < count; i++) held[i - 1] = held[i];\n', '        free(page);\n']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
    places: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i']),
  },
  raised: {
    shared: swap(right.raised, ['const int *marks', 'int *marks'], ['fresh[i] = marks[i] + 10;', 'fresh[i] = marks[i] += 10;']),
    'copy-only': swap(right.raised, ['marks[i] + 10', 'marks[i]']),
    'wrong-list': swap(right.raised, ['const int *marks, int n) {\n    int *fresh', 'int *marks, int n) {\n    int *fresh'], ['fresh[i] = marks[i] + 10;', '{\n        fresh[i] = marks[i];\n        marks[i] += 10;\n    }']),
  },
  fits: {
    full: swap(right.fits, ['calls <= fit', 'calls < fit']),
    'one-more': swap(right.fits, ['stack / frame', 'stack / frame + 1']),
    bytes: swap(right.fits, ['calls <= fit', 'calls <= stack']),
  },
}
export default slips
