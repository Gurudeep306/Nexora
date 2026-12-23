import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  lines: {
    crash: swap(s.lines, ['  try {\n    person = JSON.parse(line);\n  } catch {\n    console.log("line", i + 1, "is not JSON");\n    continue;\n  }\n', '  person = JSON.parse(line);\n']),
    zero: swap(s.lines, ['i + 1', 'i']),
    'gives-up': swap(s.lines, ['continue', 'break']),
  },
  due: {
    text: swap(s.due, ['Number(n)', 'n']),
    'monday-first': swap(s.due, ['["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]', '["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]']),
    'month-day': swap(s.due, ['getUTCDay()', 'getUTCDate()']),
  },
  plates: {
    piece: swap(s.plates, ['/^', '/'], ['$/', '/']),
    two: swap(s.plates, ['{1,2}', '{2}']),
    small: swap(s.plates, ['$/', '$/i']),
  },
  hide: {
    one: swap(s.hide, ['/g', '/']),
    any: swap(s.hide, ['\\b\\d{6}(\\d{4})\\b', '\\d+(\\d{4})']),
    whole: swap(s.hide, ['******$1', '******']),
  },
}
export default slips
