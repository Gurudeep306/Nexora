import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'number-rows': {
    columns: swap(s['number-rows'], ['            std::cout << r;', '            std::cout << c;']),
    'one-digit': swap(s['number-rows'], ['        for (int c = 1; c <= r; c++) {', '        for (int c = 1; c <= 1; c++) {']),
  },
  cross: {
    half: swap(s.cross, ['            if (r == c || r + c == n + 1) {', '            if (r == c) {']),
    beside: swap(s.cross, ['            if (r == c || r + c == n + 1) {', '            if (r == c || r + c == n) {']),
  },
  bars: {
    'no-number': swap(s.bars, ['    for (int books : sold) {\n        std::cout << books << " ";', '    for (int books : sold) {']),
    'one-more': swap(s.bars, ['        for (int k = 0; k < books; k++) {', '        for (int k = 0; k <= books; k++) {']),
  },
  calendar: {
    'no-blanks': swap(s.calendar, ['\n    for (int blank = 1; blank < first; blank++) {\n        std::cout << "   ";\n    }', '']),
    sevens: swap(s.calendar, ['        if ((day + first - 1) % 7 == 0 || day == days) {', '        if (day % 7 == 0 || day == days) {']),
  },
}
export default slips
