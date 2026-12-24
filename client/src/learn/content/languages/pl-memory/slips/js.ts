import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'carries-over': swap(right.digits, ['function digitSum(n) {\n  let total = 0;', 'let total = 0;\n\nfunction digitSum(n) {']),
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
    'last-digit': swap(right.digits, ['while (n > 0)', 'if (n > 0)']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['  if (held.length > 3) held.shift();\n', '']),
    'keeps-first': swap(right.remember, ['held.shift()', 'held.pop()']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
    places: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i']),
    behind: swap(right.countdown, ['xs[i] = n - i', 'xs.push(n - i)']),
  },
  raised: {
    shared: swap(right.raised, ['  const fresh = [];\n  for (const m of marks) fresh.push(m + 10);\n  return fresh;', '  for (let i = 0; i < marks.length; i++) marks[i] += 10;\n  return marks;']),
    'copy-only': swap(right.raised, ['m + 10', 'm']),
    'wrong-list': swap(right.raised, ['  const fresh = [];\n  for (const m of marks) fresh.push(m + 10);', '  const fresh = [...marks];\n  for (let i = 0; i < marks.length; i++) marks[i] += 10;']),
  },
  total: {
    'stops-early': swap(right.total, ['i <= n', 'i < n']),
    'only-last': swap(right.total, ['sum += i', 'sum = i']),
    waits: swap(right.total, ['  let sum = 0;\n  for (let i = 1; i <= n; i++) sum += i;\n  return sum;', '  if (n === 0) return 0;\n  return n + total(n - 1);']),
  },
}
export default slips
