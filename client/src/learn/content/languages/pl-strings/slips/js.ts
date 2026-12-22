import type { PackSlips } from '../../pack'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + w.length'),
    'first-only': right['every-start'].replace('while (at', 'if (at'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('slice(at + 1)', 'slice(0, at)'),
    'whole-line': right['after-at'].replace('at === -1', 'false'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('  total += Number', '  if (field === "") break;\n  total += Number'),
    'first-field': right['sum-fields'].replace('// Number("") is 0', '\n  break;'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i === 0 || s[i] !== s[i - 1]', '!parts.includes(s[i])'),
    'starts-late': right.squeeze.replace('i === 0 ||', 'i > 0 &&'),
  },
  double: {
    'takes-the-start': right.double.replace('Number(s)', 'parseInt(s, 10)'),
    'text-twice': right.double.replace('n * 2', 's + s'),
    'no-minus': right.double.replace('s === ""', 's === "" || s[0] === "-"'),
  },
}
export default slips
