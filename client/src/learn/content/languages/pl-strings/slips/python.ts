import type { PackSlips } from '../../pack'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + len(w)'),
    'first-only': right['every-start'].replace('while at', 'if at'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('s[at + 1:]', 's[:at]'),
    'whole-line': right['after-at'].replace('at == -1', 'False'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('        total += int(field)\n', '        total += int(field)\n    else:\n        break\n'),
    'first-field': right['sum-fields'].replace('        total += int(field)\n', '        total += int(field)\n    break\n'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 or s[i] != s[i - 1]', 's[i] not in parts'),
    'starts-late': right.squeeze.replace('range(len(s))', 'range(1, len(s))').replace('i == 0 or ', ''),
  },
  double: {
    'text-twice': right.double.replace('print(int(s) * 2)', 'int(s)\n    print(s * 2)'),
    'no-minus': right.double.replace('try:\n', 'try:\n    if not s.isdigit():\n        raise ValueError\n'),
  },
}
export default slips
