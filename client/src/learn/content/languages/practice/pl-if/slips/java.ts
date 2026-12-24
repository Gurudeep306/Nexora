import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  pump: {
    edges: swap(s.pump, ['        if (level < 20) {\n            System.out.println("pump on");\n        } else if (level > 90) {', '        if (level <= 20) {\n            System.out.println("pump on");\n        } else if (level >= 90) {']),
    'two-answers': swap(s.pump, ['        } else if (level > 90) {', '        }\n        if (level > 90) {']),
  },
  month: {
    'any-number': swap(s.month, ['        if (month < 1 || month > 12) {\n            System.out.println("no such month");\n        } else if (month == 2) {', '        if (month == 2) {']),
    'odd-even': swap(s.month, ['        } else if (month == 4 || month == 6 || month == 9 || month == 11) {', '        } else if (month % 2 == 0) {']),
  },
  'last-bus': {
    hundred: swap(s['last-bus'], ['        int left = 21 * 60 + 30 - (hour * 60 + minute);', '        int left = 2130 - (hour * 100 + minute);']),
    zero: swap(s['last-bus'], ['        if (left > 0) {', '        if (left >= 0) {']),
    'hour-only': swap(s['last-bus'], ['        if (left > 0) {', '        if (hour <= 21 && left != 0) {']),
  },
  'ride-home': {
    'every-km': swap(s['ride-home'], ['        if (km > 4) {\n            taxi += 12 * (km - 4);\n        }', '        taxi += 12 * km;']),
    tie: swap(s['ride-home'], ['        } else if (taxi < autoPrice) {\n            System.out.println("taxi " + taxi);\n        } else {\n            System.out.println("same " + taxi);', '        } else {\n            System.out.println("taxi " + taxi);']),
  },
}
export default slips
