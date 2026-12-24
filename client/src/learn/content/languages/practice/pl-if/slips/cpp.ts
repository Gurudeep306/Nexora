import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  pump: {
    edges: swap(s.pump, ['    if (level < 20) {\n        std::cout << "pump on\\n";\n    } else if (level > 90) {', '    if (level <= 20) {\n        std::cout << "pump on\\n";\n    } else if (level >= 90) {']),
    'two-answers': swap(s.pump, ['    } else if (level > 90) {', '    }\n    if (level > 90) {']),
  },
  month: {
    'any-number': swap(s.month, ['    if (month < 1 || month > 12) {\n        std::cout << "no such month\\n";\n    } else if (month == 2) {', '    if (month == 2) {']),
    'odd-even': swap(s.month, ['    } else if (month == 4 || month == 6 || month == 9 || month == 11) {', '    } else if (month % 2 == 0) {']),
  },
  'last-bus': {
    hundred: swap(s['last-bus'], ['    int left = 21 * 60 + 30 - (hour * 60 + minute);', '    int left = 2130 - (hour * 100 + minute);']),
    zero: swap(s['last-bus'], ['    if (left > 0) {', '    if (left >= 0) {']),
    'hour-only': swap(s['last-bus'], ['    if (left > 0) {', '    if (hour <= 21 && left != 0) {']),
  },
  'ride-home': {
    'every-km': swap(s['ride-home'], ['    if (km > 4) {\n        taxi += 12 * (km - 4);\n    }', '    taxi += 12 * km;']),
    tie: swap(s['ride-home'], ['    } else if (taxi < auto_price) {\n        std::cout << "taxi " << taxi << "\\n";\n    } else {\n        std::cout << "same " << taxi << "\\n";', '    } else {\n        std::cout << "taxi " << taxi << "\\n";']),
  },
}
export default slips
