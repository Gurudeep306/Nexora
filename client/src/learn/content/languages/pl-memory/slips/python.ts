import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'carries-over': swap(right.digits, ['def digit_sum(n):\n    total = 0\n', 'total = 0\n\n\ndef digit_sum(n):\n    global total\n']),
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
    'last-digit': swap(right.digits, ['while n > 0', 'if n > 0']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['    if len(held) > 3:\n        held.pop(0)\n', '']),
    'keeps-first': swap(right.remember, ['held.pop(0)', 'held.pop()']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
    places: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i']),
    behind: swap(right.countdown, ['xs[i] = n - i', 'xs.append(n - i)']),
  },
  raised: {
    shared: swap(right.raised, ['    fresh = []\n    for m in marks:\n        fresh.append(m + 10)\n    return fresh', '    for i in range(len(marks)):\n        marks[i] += 10\n    return marks']),
    'copy-only': swap(right.raised, ['m + 10', 'm']),
    'wrong-list': swap(right.raised, ['    fresh = []\n    for m in marks:\n        fresh.append(m + 10)', '    fresh = marks.copy()\n    for i in range(len(marks)):\n        marks[i] += 10']),
  },
  total: {
    'stops-early': swap(right.total, ['n + 1', 'n']),
    'only-last': swap(right.total, ['s += i', 's = i']),
    waits: swap(right.total, ['    s = 0\n    for i in range(1, n + 1):\n        s += i\n    return s', '    if n == 0:\n        return 0\n    return n + total(n - 1)']),
  },
}
export default slips
