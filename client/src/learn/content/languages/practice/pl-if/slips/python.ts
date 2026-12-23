import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  pump: {
    edges: swap(s.pump, ['if level < 20:\n    print("pump on")\nelif level > 90:', 'if level <= 20:\n    print("pump on")\nelif level >= 90:']),
    'two-answers': swap(s.pump, ['elif level > 90:', 'if level > 90:']),
  },
  month: {
    'any-number': swap(s.month, ['if month < 1 or month > 12:\n    print("no such month")\nelif month == 2:', 'if month == 2:']),
    'odd-even': swap(s.month, ['elif month == 4 or month == 6 or month == 9 or month == 11:', 'elif month % 2 == 0:']),
  },
  'last-bus': {
    hundred: swap(s['last-bus'], ['left = 21 * 60 + 30 - (hour * 60 + minute)', 'left = 2130 - (hour * 100 + minute)']),
    zero: swap(s['last-bus'], ['if left > 0:', 'if left >= 0:']),
    'hour-only': swap(s['last-bus'], ['if left > 0:', 'if hour <= 21 and left != 0:']),
  },
  'ride-home': {
    'every-km': swap(s['ride-home'], ['if km > 4:\n    taxi += 12 * (km - 4)', 'taxi += 12 * km']),
    tie: swap(s['ride-home'], ['elif taxi < auto_price:\n    print(f"taxi {taxi}")\nelse:\n    print(f"same {taxi}")', 'else:\n    print(f"taxi {taxi}")']),
  },
}
export default slips
