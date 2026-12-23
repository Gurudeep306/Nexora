import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  bigger: {
    ties: swap(right.bigger, ['b.height > a', 'b.height >= a']),
    adds: swap(right.bigger, ['b.width*b.height > a.width*a.height', 'b.width+b.height > a.width+a.height']),
  },
  raised: {
    'no-limit': swap(right.raised, ['min(s.mark+5, 100)', 's.mark + 5']),
    'always-full': swap(right.raised, ['min(', 'max(']),
    'all-or-nothing': swap(right.raised, ['\treturn Student{s.name, min(s.mark+5, 100)}', '\tif s.mark > 95 {\n\t\treturn *s\n\t}\n\treturn Student{s.name, s.mark + 5}']),
  },
  top: {
    'last-tie': swap(right.top, ['mark > best.mark', 'mark >= best.mark']),
    lowest: swap(right.top, ['mark > best.mark', 'mark < best.mark']),
    'too-early': swap(right.top, ['\t\t\tbest = s\n\t\t}\n', '\t\t\tbest = s\n\t\t}\n\t\treturn best\n']),
  },
  seconds: {
    swapped: swap(right.seconds, ['\t\treturn 25\n\tdefault:\n\t\treturn 5', '\t\treturn 5\n\tdefault:\n\t\treturn 25']),
    'no-yellow': swap(right.seconds, ['\t\treturn 25\n\tdefault:\n\t\treturn 5', '\t\treturn 25\n\tdefault:\n\t\treturn 25']),
  },
}
export default slips
