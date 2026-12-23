import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  knob: {
    'one-end': swap(s.knob, ['fn clamp(x: i32, low: i32, high: i32) -> i32 {\n    if x < low {\n        return low;\n    }', 'fn clamp(x: i32, low: i32, high: i32) -> i32 {']),
    'wrong-end': swap(s.knob, ['        return low;\n    }\n    if x > high {\n        return high;', '        return high;\n    }\n    if x > high {\n        return low;']),
  },
  milestones: {
    signed: swap(s.milestones, ['fn distance(x: i32, y: i32) -> i32 {\n    if x > y {\n        return x - y;\n    }', 'fn distance(x: i32, y: i32) -> i32 {']),
    direct: swap(s.milestones, ['    println!("{}", distance(a, b) + distance(b, c));', '    println!("{}", distance(a, c));']),
  },
  primes: {
    'one-too': swap(s.primes, ['fn is_prime(k: i32) -> bool {\n    if k < 2 {\n        return false;\n    }', 'fn is_prime(k: i32) -> bool {']),
    odd: swap(s.primes, ['    for d in 2..k {\n        if k % d == 0 {\n            return false;\n        }', '    if k > 2 && k % 2 == 0 {\n        return false;']),
    border: swap(s.primes, ['        if k % d == 0 {', '        if d * d < k && k % d == 0 {']),
  },
  'day-number': {
    'no-leap': swap(s['day-number'], ['    if month == 2 {\n        if is_leap(year) {\n            return 29;\n        }', '    if month == 2 {']),
    'this-month': swap(s['day-number'], ['    for m in 1..month {', '    for m in 1..=month {']),
    'every-four': swap(s['day-number'], ['    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0', '    year % 4 == 0']),
    'no-400': swap(s['day-number'], ['    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0', '    year % 4 == 0 && year % 100 != 0']),
    'odd-even': swap(s['day-number'], ['    if month == 4 || month == 6 || month == 9 || month == 11 {', '    if month % 2 == 0 {']),
    'leap-early': swap(s['day-number'], ['    if month == 2 {\n        if is_leap(year) {\n            return 29;\n        }', '    if month == 2 {'], ['    let mut total = day;', '    let mut total = day;\n    if is_leap(year) {\n        total += 1;\n    }']),
  },
}
export default slips
