import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  bigger: {
    ties: swap(right.bigger, ['b.height > a', 'b.height >= a']),
    adds: swap(right.bigger, ['b.width * b.height > a.width * a.height', 'b.width + b.height > a.width + a.height']),
  },
  raised: {
    'no-limit': swap(right.raised, ['s.mark + 5 > 100 ? 100 : s.mark + 5', 's.mark + 5']),
    'always-full': swap(right.raised, ['? 100 : s.mark + 5', '? s.mark + 5 : 100']),
  },
  top: {
    'last-tie': swap(right.top, ['mark > best.mark', 'mark >= best.mark']),
    lowest: swap(right.top, ['mark > best.mark', 'mark < best.mark']),
  },
  seconds: {
    swapped: swap(right.seconds, ['GREEN: return 25;\n    default:    return 5;', 'GREEN: return 5;\n    default:    return 25;']),
    'no-yellow': swap(right.seconds, ['GREEN: return 25;\n    default:    return 5;', 'GREEN: return 25;\n    default:    return 25;']),
  },
}
export default slips
