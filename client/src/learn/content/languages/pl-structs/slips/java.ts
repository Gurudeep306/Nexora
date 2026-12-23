import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  bigger: {
    ties: swap(right.bigger, ['b.height() > a', 'b.height() >= a']),
    adds: swap(right.bigger, ['b.width() * b.height() > a.width() * a.height()', 'b.width() + b.height() > a.width() + a.height()']),
  },
  raised: {
    'no-limit': swap(right.raised, ['Math.min(s.mark + 5, 100)', 's.mark + 5']),
    'always-full': swap(right.raised, ['min(', 'max(']),
    'old-too': swap(right.raised, ['return new Student(s.name, Math.min(s.mark + 5, 100));', 's.mark = Math.min(s.mark + 5, 100);\n        return s;']),
    'all-or-nothing': swap(right.raised, ['Math.min(s.mark + 5, 100)', 's.mark > 95 ? s.mark : s.mark + 5']),
  },
  top: {
    'last-tie': swap(right.top, ['mark() > best', 'mark() >= best']),
    lowest: swap(right.top, ['mark() > best', 'mark() < best']),
    'too-early': swap(right.top, ['best = s;\n', 'best = s;\n            return best;\n']),
  },
  seconds: {
    swapped: swap(right.seconds, ['GREEN -> 25;\n            case YELLOW -> 5;', 'GREEN -> 5;\n            case YELLOW -> 25;']),
    'no-yellow': swap(right.seconds, ['GREEN -> 25;\n            case YELLOW -> 5;', 'GREEN -> 25;\n            case YELLOW -> 25;']),
  },
}
export default slips
