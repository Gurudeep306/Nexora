import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  times: {
    'hour-only': swap(right.times, ['if (hour != o.hour) return Integer.compare(hour, o.hour);\n        return Integer.compare(minute, o.minute);', 'return Integer.compare(hour, o.hour);']),
    'minute-first': swap(right.times, ['if (hour != o.hour) return Integer.compare(hour, o.hour);\n        return Integer.compare(minute, o.minute);', 'if (minute != o.minute) return Integer.compare(minute, o.minute);\n        return Integer.compare(hour, o.hour);']),
  },
  merit: {
    'all-reversed': swap(right.merit, ['comparingInt(Student::marks).reversed()', 'comparingInt(Student::marks)'], ['thenComparing(Student::name)', 'thenComparing(Student::name).reversed()']),
    'no-names': swap(right.merit, ['\n                .thenComparing(Student::name)', '']),
  },
  zeros: {
    sorted: swap(right.zeros, ['Comparator.comparing(x -> x == 0)', 'Comparator.comparing((Integer x) -> x == 0).thenComparing(x -> x)']),
    'zeros-first': swap(right.zeros, ['x == 0', 'x != 0']),
  },
  nearest: {
    'as-int': swap(right.nearest, ['Math.abs((long) n - x)', 'Math.abs(n - x)']),
    ties: swap(right.nearest, ['\n                .thenComparing(n -> n)', '']),
  },
}
export default slips
