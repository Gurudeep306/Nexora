import type { PackSlips } from '../../pack'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + w.length()'),
    'first-only': right['every-start'].replace('while (at', 'if (at'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('substring(at + 1)', 'substring(0, at)'),
    'whole-line': right['after-at'].replace('at == -1', 'false'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('                total += Integer.parseInt(field);\n            }', '                total += Integer.parseInt(field);\n            } else {\n                break;\n            }'),
    'first-field': right['sum-fields'].replace('                total += Integer.parseInt(field);\n            }', '                total += Integer.parseInt(field);\n            }\n            break;'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s.charAt(i) != s.charAt(i - 1)', 'sb.indexOf("" + s.charAt(i)) == -1'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'text-twice': right.double.replace('System.out.println(Integer.parseInt(s) * 2)', 'Integer.parseInt(s);\n            System.out.println(s + s)'),
    'no-minus': right.double.replace('try {\n', 'try {\n            if (s.startsWith("-")) throw new NumberFormatException();\n'),
  },
}
export default slips
