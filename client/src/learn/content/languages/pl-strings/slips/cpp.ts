import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('w, at + 1', 'w, at + w.size()'),
    'first-only': right['every-start'].replace('while (at', 'if (at'),
    'none-each': swap(right['every-start'], ['    auto at = text.find(w);\n    if (at == std::string::npos) {\n        std::cout << "none\\n";\n    }\n    while (at != std::string::npos) {\n        std::cout << at << "\\n";\n        at = text.find(w, at + 1);\n    }', '    for (std::size_t i = 0; i < text.size(); i++) {\n        if (text.substr(i, w.size()) == w) {\n            std::cout << i << "\\n";\n        } else {\n            std::cout << "none\\n";\n        }\n    }']),
    'no-none': swap(right['every-start'], ['    if (at == std::string::npos) {\n        std::cout << "none\\n";\n    }\n', '']),
    'from-one': swap(right['every-start'], ['<< at <<', '<< at + 1 <<']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('substr(at + 1)', 'substr(0, at)'),
    'whole-line': right['after-at'].replace('at == std::string::npos', 'false'),
    'at-zero': swap(right['after-at'], ['at == std::string::npos', 'at == std::string::npos || at == 0']),
    'last-at': swap(right['after-at'], ['s.find(', 's.rfind(']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('            total += std::stoi(field);\n        }', '            total += std::stoi(field);\n        } else {\n            break;\n        }'),
    'first-field': right['sum-fields'].replace('            total += std::stoi(field);\n        }', '            total += std::stoi(field);\n        }\n        break;'),
    'minus-lost': swap(right['sum-fields'], ['!field.empty()', '!field.empty() && field[0] != \'-\'']),
    joins: swap(right['sum-fields'], ['int total = 0;', 'std::string total;'], ['std::stoi(field)', 'field']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s[i] != s[i - 1]', 'out.find(s[i]) == std::string::npos'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'takes-the-start': right.double.replace(' && used == s.size()', ''),
    'text-twice': right.double.replace('n * 2', 's + s'),
    'no-minus': right.double.replace('used > 0', 'used > 0 && s[0] != \'-\''),
    'as-it-was': swap(right.double, ['n * 2', 'n']),
    'only-digits': swap(right.double, ['    std::size_t used = 0;\n', '    std::string digits;\n    for (char c : s) {\n        if (c >= \'0\' && c <= \'9\') digits += c;\n    }\n    std::size_t used = 0;\n'], ['std::stoi(s, &used)', 'std::stoi(digits, &used)'], ['used == s.size()', 'used == digits.size()']),
    'drops-half': swap(right.double, ['std::stoi(s, &used)', 'static_cast<int>(std::stod(s, &used))']),
  },
}
export default slips
