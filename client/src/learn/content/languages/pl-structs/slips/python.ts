import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  bigger: {
    ties: swap(right.bigger, ['b.height > a', 'b.height >= a']),
    adds: swap(right.bigger, ['b.width * b.height > a.width * a.height', 'b.width + b.height > a.width + a.height']),
  },
  raised: {
    'no-limit': swap(right.raised, ['min(s.mark + 5, 100)', 's.mark + 5']),
    'always-full': swap(right.raised, ['min(', 'max(']),
    'old-too': swap(right.raised, ['return replace(s, mark=min(s.mark + 5, 100))', 's.mark = min(s.mark + 5, 100)\n    return s']),
    'all-or-nothing': swap(right.raised, ['min(s.mark + 5, 100)', 's.mark + 5 if s.mark <= 95 else s.mark']),
  },
  top: {
    'last-tie': swap(right.top, ['mark > best.mark', 'mark >= best.mark']),
    lowest: swap(right.top, ['mark > best.mark', 'mark < best.mark']),
    'too-early': swap(right.top, ['            best = s\n    return best', '            best = s\n        return best']),
  },
  seconds: {
    swapped: swap(right.seconds, ['        return 25\n    return 5', '        return 5\n    return 25']),
    'no-yellow': swap(right.seconds, ['        return 25\n    return 5', '        return 25\n    return 25']),
    'never-equal': swap(right.seconds, ['light == Light.RED', 'light == "RED"'], ['light == Light.GREEN', 'light == "GREEN"']),
  },
}
export default slips
