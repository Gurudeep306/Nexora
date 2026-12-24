import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  initials: {
    names: swap(s.initials, ['first.charAt(0) + ". " + last.charAt(0)', 'first + ". " + last']),
    second: swap(s.initials, ['first.charAt(0) + ". " + last.charAt(0)', 'first.charAt(1) + ". " + last.charAt(1)']),
  },
  seat: {
    'one-on': swap(s.seat, ["'A' + row - 1", "'A' + row"]),
    number: swap(s.seat, ['char letter = (char) (', 'int letter = (']),
  },
  'check-digit': {
    codes: swap(s['check-digit'], ["(code.charAt(0) - '0') + (code.charAt(1) - '0') + (code.charAt(2) - '0')", 'code.charAt(0) + code.charAt(1) + code.charAt(2)']),
    whole: swap(s['check-digit'], ['sum % 10', 'sum']),
  },
  hidden: {
    next: swap(s.hidden, ['code.substring(n - 2)', 'code.substring(2, 4)'], ['int n = code.length();\n', '']),
    turned: swap(s.hidden, ['code.substring(n - 2)', 'code.charAt(n - 1) + "" + code.charAt(n - 2)']),
  },
}
export default slips
