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
  fits: {
    full: swap(right.fits, ['calls <= fit', 'calls < fit']),
    'one-more': swap(right.fits, ['Math.floor(stack / frame)', 'Math.floor(stack / frame) + 1']),
    bytes: swap(right.fits, ['calls <= fit', 'calls <= stack']),
  },
}
export default slips
