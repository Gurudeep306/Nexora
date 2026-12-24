import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'number-rows': {
    columns: swap(s['number-rows'], ['    for _ in range(1, r + 1):\n        print(r, end="")', '    for c in range(1, r + 1):\n        print(c, end="")']),
    'one-digit': swap(s['number-rows'], ['    for _ in range(1, r + 1):', '    for _ in range(1, 2):']),
  },
  cross: {
    half: swap(s.cross, ['        if r == c or r + c == n + 1:', '        if r == c:']),
    beside: swap(s.cross, ['        if r == c or r + c == n + 1:', '        if r == c or r + c == n:']),
  },
  bars: {
    'no-number': swap(s.bars, ['for books in sold:\n    print(f"{books} ", end="")', 'for books in sold:']),
    'one-more': swap(s.bars, ['    for _ in range(books):', '    for _ in range(books + 1):']),
  },
  calendar: {
    'no-blanks': swap(s.calendar, ['\nfor _ in range(1, first):\n    print("   ", end="")', '']),
    sevens: swap(s.calendar, ['    if (day + first - 1) % 7 == 0 or day == days:', '    if day % 7 == 0 or day == days:']),
  },
}
export default slips
