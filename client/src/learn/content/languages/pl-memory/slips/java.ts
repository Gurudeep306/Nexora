import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'carries-over': swap(right.digits, ['static int digitSum(int n) {\n        int total = 0;', 'static int total = 0;\n\n    static int digitSum(int n) {']),
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
    'last-digit': swap(right.digits, ['while (n > 0)', 'if (n > 0)']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['        if (held.size() > 3) held.remove(0);\n', '']),
    'keeps-first': swap(right.remember, ['held.remove(0)', 'held.remove(3)']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
    places: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i']),
  },
  raised: {
    shared: swap(right.raised, ['        int[] fresh = new int[marks.length];\n        for (int i = 0; i < marks.length; i++) fresh[i] = marks[i] + 10;\n        return fresh;', '        for (int i = 0; i < marks.length; i++) marks[i] += 10;\n        return marks;']),
    'copy-only': swap(right.raised, ['marks[i] + 10', 'marks[i]']),
    'wrong-list': swap(right.raised, ['fresh[i] = marks[i] + 10;', '{\n            fresh[i] = marks[i];\n            marks[i] += 10;\n        }']),
  },
  total: {
    'stops-early': swap(right.total, ['i <= n', 'i < n']),
    'only-last': swap(right.total, ['sum += i', 'sum = i']),
    narrow: swap(right.total, ['static long total', 'static int total'], ['long sum', 'int sum']),
    waits: swap(right.total, ['        long sum = 0;\n        for (int i = 1; i <= n; i++) sum += i;\n        return sum;', '        if (n == 0) return 0;\n        return n + total(n - 1);']),
  },
}
export default slips
