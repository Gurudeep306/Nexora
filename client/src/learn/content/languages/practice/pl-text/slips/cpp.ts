import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  initials: {
    names: swap(s.initials, ['first[0] << ". " << last[0]', 'first << ". " << last']),
    second: swap(s.initials, ['first[0] << ". " << last[0]', 'first[1] << ". " << last[1]']),
  },
  seat: {
    'one-on': swap(s.seat, ["'A' + row - 1", "'A' + row"]),
    number: swap(s.seat, ['char letter', 'int letter']),
  },
  'check-digit': {
    codes: swap(s['check-digit'], ["(code[0] - '0') + (code[1] - '0') + (code[2] - '0')", 'code[0] + code[1] + code[2]']),
    whole: swap(s['check-digit'], ['sum % 10', 'sum']),
  },
  hidden: {
    next: swap(s.hidden, ['code[n - 2] << code[n - 1]', 'code[2] << code[3]'], ['int n = code.length();\n', '']),
    turned: swap(s.hidden, ['code[n - 2] << code[n - 1]', 'code[n - 1] << code[n - 2]']),
  },
}
export default slips
