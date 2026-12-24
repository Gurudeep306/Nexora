import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  bigger: {
    ties: swap(right.bigger, ['b.height > a', 'b.height >= a']),
    adds: swap(right.bigger, ['b.width * b.height > a.width * a.height', 'b.width + b.height > a.width + a.height']),
  },
  raised: {
    'no-limit': swap(right.raised, ['(s.mark + 5).min(100)', 's.mark + 5']),
    'always-full': swap(right.raised, ['min(', 'max(']),
    'all-or-nothing': swap(right.raised, ['(s.mark + 5).min(100)', 'if s.mark > 95 { s.mark } else { s.mark + 5 }']),
  },
  top: {
    'last-tie': swap(right.top, ['mark > best.mark', 'mark >= best.mark']),
    lowest: swap(right.top, ['mark > best.mark', 'mark < best.mark']),
    'too-early': swap(right.top, ['            best = s;\n        }\n', '            best = s;\n        }\n        return best;\n']),
  },
  seconds: {
    swapped: swap(right.seconds, ['Green => 25,\n        Light::Yellow => 5,', 'Green => 5,\n        Light::Yellow => 25,']),
    'no-yellow': swap(right.seconds, ['Green => 25,\n        Light::Yellow => 5,', 'Green => 25,\n        Light::Yellow => 25,']),
  },
}
export default slips
