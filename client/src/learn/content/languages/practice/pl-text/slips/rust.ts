import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  initials: {
    names: swap(s.initials, ['&first[0..1], &last[0..1]', 'first, last']),
    second: swap(s.initials, ['&first[0..1], &last[0..1]', '&first[1..2], &last[1..2]']),
  },
  seat: {
    'one-on': swap(s.seat, ['+ row - 1', '+ row']),
    number: swap(s.seat, ["(b'A' + row - 1) as char", "b'A' + row - 1"]),
  },
  'check-digit': {
    codes: swap(s['check-digit'], ["(digits[0] - b'0') + (digits[1] - b'0') + (digits[2] - b'0')", 'digits[0] as i32 + digits[1] as i32 + digits[2] as i32']),
    whole: swap(s['check-digit'], ['sum % 10', 'sum']),
  },
  hidden: {
    next: swap(s.hidden, ['&code[n - 2..]', '&code[2..4]'], ['let n = code.len();\n', '']),
    turned: swap(s.hidden, ['{}***{}", &code[..2], &code[n - 2..]', '{}***{}{}", &code[..2], &code[n - 1..], &code[n - 2..n - 1]']),
  },
}
export default slips
