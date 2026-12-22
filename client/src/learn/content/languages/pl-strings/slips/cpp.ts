import type { PackSlips } from '../../pack'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + w.size()'),
    'first-only': right['every-start'].replace('while (at', 'if (at'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('substr(at + 1)', 'substr(0, at)'),
    'whole-line': right['after-at'].replace('at == std::string::npos', 'false'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('            total += std::stoi(field);\n        }', '            total += std::stoi(field);\n        } else {\n            break;\n        }'),
    'first-field': right['sum-fields'].replace('            total += std::stoi(field);\n        }', '            total += std::stoi(field);\n        }\n        break;'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s[i] != s[i - 1]', 'out.find(s[i]) == std::string::npos'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'takes-the-start': right.double.replace(' && used == s.size()', ''),
    'text-twice': right.double.replace('n * 2', 's + s'),
    'no-minus': right.double.replace('used > 0', 'used > 0 && s[0] != \'-\''),
  },
}
export default slips
