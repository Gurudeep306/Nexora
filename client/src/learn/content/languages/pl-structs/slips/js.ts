import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  bigger: {
    ties: swap(right.bigger, ['b.height > a', 'b.height >= a']),
    adds: swap(right.bigger, ['b.width * b.height > a.width * a.height', 'b.width + b.height > a.width + a.height']),
  },
  raised: {
    'no-limit': swap(right.raised, ['Math.min(s.mark + 5, 100)', 's.mark + 5']),
    'always-full': swap(right.raised, ['min(', 'max(']),
    'old-too': swap(right.raised, ['return { ...s, mark: Math.min(s.mark + 5, 100) };', 's.mark = Math.min(s.mark + 5, 100);\n  return s;']),
    'all-or-nothing': swap(right.raised, ['Math.min(s.mark + 5, 100)', 's.mark > 95 ? s.mark : s.mark + 5']),
  },
  top: {
    'last-tie': swap(right.top, ['mark > best.mark', 'mark >= best.mark']),
    lowest: swap(right.top, ['mark > best.mark', 'mark < best.mark']),
    'too-early': swap(right.top, ['best = s;\n', 'best = s;\n    return best;\n']),
  },
  seconds: {
    swapped: swap(right.seconds, ['GREEN: return 25;\n    default: return 5;', 'GREEN: return 5;\n    default: return 25;']),
    'no-yellow': swap(right.seconds, ['GREEN: return 25;\n    default: return 5;', 'GREEN: return 25;\n    default: return 25;']),
    'never-equal': swap(right.seconds, ['case Light.RED', 'case "RED"'], ['case Light.GREEN', 'case "GREEN"']),
  },
}
export default slips
