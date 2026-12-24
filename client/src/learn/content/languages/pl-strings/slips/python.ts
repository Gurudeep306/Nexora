import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + len(w)'),
    'first-only': right['every-start'].replace('while at', 'if at'),
    'none-each': swap(right['every-start'], ['at = text.find(w)\nif at == -1:\n    print("none")\nwhile at != -1:\n    print(at)\n    at = text.find(w, at + 1)', 'for i in range(len(text)):\n    if text[i:i + len(w)] == w:\n        print(i)\n    else:\n        print("none")']),
    'no-none': swap(right['every-start'], ['if at == -1:\n    print("none")\n', '']),
    'from-one': swap(right['every-start'], ['print(at)', 'print(at + 1)']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('s[at + 1:]', 's[:at]'),
    'whole-line': right['after-at'].replace('at == -1', 'False'),
    'at-zero': swap(right['after-at'], ['at == -1', 'at <= 0']),
    'last-at': swap(right['after-at'], ['s.find', 's.rfind']),
    between: swap(right['after-at'], ['s[at + 1:]', 's.split("@")[1]']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('        total += int(field)\n', '        total += int(field)\n    else:\n        break\n'),
    'first-field': right['sum-fields'].replace('        total += int(field)\n', '        total += int(field)\n    break\n'),
    'minus-lost': swap(right['sum-fields'], ['field != ""', 'field.isdigit()']),
    joins: swap(right['sum-fields'], ['total = 0', 'total = ""'], ['int(field)', 'field']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 or s[i] != s[i - 1]', 's[i] not in parts'),
    'starts-late': right.squeeze.replace('range(len(s))', 'range(1, len(s))').replace('i == 0 or ', ''),
    'looks-back': swap(right.squeeze, ['i == 0 or ', '']),
  },
  double: {
    'text-twice': right.double.replace('print(int(s) * 2)', 'int(s)\n    print(s * 2)'),
    'no-minus': right.double.replace('try:\n', 'try:\n    if not s.isdigit():\n        raise ValueError\n'),
    'as-it-was': swap(right.double, ['int(s) * 2', 'int(s)']),
    'only-digits': swap(right.double, ['print(int(s) * 2)', 'digits = "".join(c for c in s if c.isdigit())\n    print(int(digits) * 2)']),
    'drops-half': swap(right.double, ['int(s)', 'int(float(s))']),
  },
}
export default slips
