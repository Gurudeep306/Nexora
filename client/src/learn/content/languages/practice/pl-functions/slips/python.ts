import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  knob: {
    'one-end': swap(s.knob, ['def clamp(x, low, high):\n    if x < low:\n        return low', 'def clamp(x, low, high):']),
    'wrong-end': swap(s.knob, ['        return low\n    if x > high:\n        return high', '        return high\n    if x > high:\n        return low']),
  },
  milestones: {
    signed: swap(s.milestones, ['def distance(x, y):\n    if x > y:\n        return x - y', 'def distance(x, y):']),
    direct: swap(s.milestones, ['print(distance(a, b) + distance(b, c))', 'print(distance(a, c))']),
  },
  primes: {
    'one-too': swap(s.primes, ['def is_prime(k):\n    if k < 2:\n        return False', 'def is_prime(k):']),
    odd: swap(s.primes, ['    for d in range(2, k):\n        if k % d == 0:\n            return False', '    if k > 2 and k % 2 == 0:\n        return False']),
    border: swap(s.primes, ['        if k % d == 0:', '        if d * d < k and k % d == 0:']),
  },
  'day-number': {
    'no-leap': swap(s['day-number'], ['    if month == 2:\n        if is_leap(year):\n            return 29', '    if month == 2:']),
    'this-month': swap(s['day-number'], ['for m in range(1, month):', 'for m in range(1, month + 1):']),
    'every-four': swap(s['day-number'], ['    return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0', '    return year % 4 == 0']),
    'no-400': swap(s['day-number'], ['    return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0', '    return year % 4 == 0 and year % 100 != 0']),
    'odd-even': swap(s['day-number'], ['    if month == 4 or month == 6 or month == 9 or month == 11:', '    if month % 2 == 0:']),
    'leap-early': swap(s['day-number'], ['    if month == 2:\n        if is_leap(year):\n            return 29', '    if month == 2:'], ['total = day', 'total = day\nif is_leap(year):\n    total += 1']),
  },
}
export default slips
