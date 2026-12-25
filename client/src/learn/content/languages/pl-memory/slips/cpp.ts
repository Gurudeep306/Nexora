import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'carries-over': swap(right.digits, ['    int total = 0;', '    static int total = 0;']),
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
    'last-digit': swap(right.digits, ['while (n > 0)', 'if (n > 0)']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['    if (held.size() > 3) held.erase(held.begin());\n', '']),
    'keeps-first': swap(right.remember, ['held.erase(held.begin())', 'held.pop_back()']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
    places: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i']),
    behind: swap(right.countdown, ['xs[i] = n - i', 'xs.push_back(n - i)']),
  },
  raised: {
    shared: swap(right.raised, ['raised(const std::vector<int>& marks)', 'raised(std::vector<int>& marks)'], ['    std::vector<int> fresh;\n    for (int m : marks) fresh.push_back(m + 10);\n    return fresh;', '    for (int& m : marks) m += 10;\n    return marks;']),
    'copy-only': swap(right.raised, ['m + 10', 'm']),
    'wrong-list': swap(right.raised, ['raised(const std::vector<int>& marks)', 'raised(std::vector<int>& marks)'], ['    std::vector<int> fresh;\n    for (int m : marks) fresh.push_back(m + 10);', '    std::vector<int> fresh = marks;\n    for (int& m : marks) m += 10;']),
  },
  fits: {
    full: swap(right.fits, ['calls <= fit', 'calls < fit']),
    'one-more': swap(right.fits, ['stack / frame', 'stack / frame + 1']),
    bytes: swap(right.fits, ['calls <= fit', 'calls <= stack']),
  },
}
export default slips
