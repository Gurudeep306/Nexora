import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'number-rows': {
    columns: swap(s['number-rows'], ['                System.out.print(r);', '                System.out.print(c);']),
    'one-digit': swap(s['number-rows'], ['            for (int c = 1; c <= r; c++) {', '            for (int c = 1; c <= 1; c++) {']),
  },
  cross: {
    half: swap(s.cross, ['                if (r == c || r + c == n + 1) {', '                if (r == c) {']),
    beside: swap(s.cross, ['                if (r == c || r + c == n + 1) {', '                if (r == c || r + c == n) {']),
  },
  bars: {
    'no-number': swap(s.bars, ['        for (int books : sold) {\n            System.out.print(books + " ");', '        for (int books : sold) {']),
    'one-more': swap(s.bars, ['            for (int k = 0; k < books; k++) {', '            for (int k = 0; k <= books; k++) {']),
  },
  calendar: {
    'no-blanks': swap(s.calendar, ['\n        for (int blank = 1; blank < first; blank++) {\n            System.out.print("   ");\n        }', '']),
    sevens: swap(s.calendar, ['            if ((day + first - 1) % 7 == 0 || day == days) {', '            if (day % 7 == 0 || day == days) {']),
  },
}
export default slips
