import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'carries-over': swap(right.digits, ['func digitSum(n int) int {\n\ttotal := 0', 'var total = 0\n\nfunc digitSum(n int) int {']),
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
    'last-digit': swap(right.digits, ['for n > 0', 'if n > 0']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['\tif len(held) > 3 {\n\t\theld[0] = nil\n\t\theld = held[1:]\n\t}\n', '']),
    'keeps-first': swap(right.remember, ['\t\theld[0] = nil\n\t\theld = held[1:]', '\t\theld = held[:3]']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
    places: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i']),
    behind: swap(right.countdown, ['xs[i] = n - i', 'xs = append(xs, n-i)']),
  },
  raised: {
    shared: swap(right.raised, ['\tfresh := make([]int, len(marks))\n\tfor i, m := range marks {\n\t\tfresh[i] = m + 10\n\t}\n\treturn fresh', '\tfor i := range marks {\n\t\tmarks[i] += 10\n\t}\n\treturn marks']),
    'copy-only': swap(right.raised, ['m + 10', 'm']),
    'wrong-list': swap(right.raised, ['\t\tfresh[i] = m + 10', '\t\tfresh[i] = m\n\t\tmarks[i] += 10']),
  },
  fits: {
    full: swap(right.fits, ['calls <= fit', 'calls < fit']),
    'one-more': swap(right.fits, ['stack / frame', 'stack / frame + 1']),
    bytes: swap(right.fits, ['calls <= fit', 'calls <= stack']),
  },
}
export default slips
