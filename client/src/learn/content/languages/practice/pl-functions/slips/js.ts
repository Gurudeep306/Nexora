import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  knob: {
    'one-end': swap(s.knob, ['function clamp(x, low, high) {\n  if (x < low) {\n    return low;\n  }', 'function clamp(x, low, high) {']),
    'wrong-end': swap(s.knob, ['    return low;\n  }\n  if (x > high) {\n    return high;', '    return high;\n  }\n  if (x > high) {\n    return low;']),
  },
  milestones: {
    signed: swap(s.milestones, ['function distance(x, y) {\n  if (x > y) {\n    return x - y;\n  }', 'function distance(x, y) {']),
    direct: swap(s.milestones, ['console.log(distance(a, b) + distance(b, c));', 'console.log(distance(a, c));']),
  },
  primes: {
    'one-too': swap(s.primes, ['function isPrime(k) {\n  if (k < 2) {\n    return false;\n  }', 'function isPrime(k) {']),
    odd: swap(s.primes, ['  for (let d = 2; d < k; d++) {\n    if (k % d === 0) {\n      return false;\n    }', '  if (k > 2 && k % 2 === 0) {\n    return false;']),
    border: swap(s.primes, ['    if (k % d === 0) {', '    if (d * d < k && k % d === 0) {']),
  },
  'day-number': {
    'no-leap': swap(s['day-number'], ['  if (month === 2) {\n    if (isLeap(year)) {\n      return 29;\n    }', '  if (month === 2) {']),
    'this-month': swap(s['day-number'], ['for (let m = 1; m < month; m++) {', 'for (let m = 1; m <= month; m++) {']),
    'every-four': swap(s['day-number'], ['  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;', '  return year % 4 === 0;']),
    'no-400': swap(s['day-number'], ['  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;', '  return year % 4 === 0 && year % 100 !== 0;']),
    'odd-even': swap(s['day-number'], ['  if (month === 4 || month === 6 || month === 9 || month === 11) {', '  if (month % 2 === 0) {']),
    'leap-early': swap(s['day-number'], ['  if (month === 2) {\n    if (isLeap(year)) {\n      return 29;\n    }', '  if (month === 2) {'], ['let total = day;', 'let total = day;\nif (isLeap(year)) {\n  total++;\n}']),
  },
}
export default slips
