import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + w.length()'),
    'first-only': right['every-start'].replace('while (at', 'if (at'),
    'none-each': swap(right['every-start'], ['        int at = text.indexOf(w);\n        if (at == -1) {\n            System.out.println("none");\n        }\n        while (at != -1) {\n            System.out.println(at);\n            at = text.indexOf(w, at + 1);\n        }', '        for (int i = 0; i < text.length(); i++) {\n            if (text.startsWith(w, i)) {\n                System.out.println(i);\n            } else {\n                System.out.println("none");\n            }\n        }']),
    'no-none': swap(right['every-start'], ['        if (at == -1) {\n            System.out.println("none");\n        }\n', '']),
    'from-one': swap(right['every-start'], ['println(at)', 'println(at + 1)']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('substring(at + 1)', 'substring(0, at)'),
    'whole-line': right['after-at'].replace('at == -1', 'false'),
    'at-zero': swap(right['after-at'], ['at == -1', 'at <= 0']),
    'last-at': swap(right['after-at'], ['indexOf', 'lastIndexOf']),
    between: swap(right['after-at'], ['s.substring(at + 1)', 's.split("@")[1]']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('                total += Integer.parseInt(field);\n            }', '                total += Integer.parseInt(field);\n            } else {\n                break;\n            }'),
    'first-field': right['sum-fields'].replace('                total += Integer.parseInt(field);\n            }', '                total += Integer.parseInt(field);\n            }\n            break;'),
    'minus-lost': swap(right['sum-fields'], ['!field.isEmpty()', 'field.matches("[0-9]+")']),
    joins: swap(right['sum-fields'], ['int total = 0', 'String total = ""'], ['Integer.parseInt(field)', 'field']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s.charAt(i) != s.charAt(i - 1)', 'sb.indexOf("" + s.charAt(i)) == -1'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'text-twice': right.double.replace('System.out.println(Integer.parseInt(s) * 2)', 'Integer.parseInt(s);\n            System.out.println(s + s)'),
    'no-minus': right.double.replace('try {\n', 'try {\n            if (s.startsWith("-")) throw new NumberFormatException();\n'),
    'as-it-was': swap(right.double, ['Integer.parseInt(s) * 2', 'Integer.parseInt(s)']),
    'only-digits': swap(right.double, ['Integer.parseInt(s)', 'Integer.parseInt(s.replaceAll("[^0-9]", ""))']),
    'drops-half': swap(right.double, ['Integer.parseInt(s)', '(int) Double.parseDouble(s)']),
  },
}
export default slips
