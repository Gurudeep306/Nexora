import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  knob: {
    'one-end': swap(s.knob, ['func clamp(x, low, high int) int {\n\tif x < low {\n\t\treturn low\n\t}', 'func clamp(x, low, high int) int {']),
    'wrong-end': swap(s.knob, ['\t\treturn low\n\t}\n\tif x > high {\n\t\treturn high', '\t\treturn high\n\t}\n\tif x > high {\n\t\treturn low']),
  },
  milestones: {
    signed: swap(s.milestones, ['func distance(x, y int) int {\n\tif x > y {\n\t\treturn x - y\n\t}', 'func distance(x, y int) int {']),
    direct: swap(s.milestones, ['\tfmt.Println(distance(a, b) + distance(b, c))', '\tfmt.Println(distance(a, c))']),
  },
  primes: {
    'one-too': swap(s.primes, ['func isPrime(k int) bool {\n\tif k < 2 {\n\t\treturn false\n\t}', 'func isPrime(k int) bool {']),
    odd: swap(s.primes, ['\tfor d := 2; d < k; d++ {\n\t\tif k%d == 0 {\n\t\t\treturn false\n\t\t}', '\tif k > 2 && k%2 == 0 {\n\t\treturn false']),
    border: swap(s.primes, ['\t\tif k%d == 0 {', '\t\tif d*d < k && k%d == 0 {']),
  },
  'day-number': {
    'no-leap': swap(s['day-number'], ['\tif month == 2 {\n\t\tif isLeap(year) {\n\t\t\treturn 29\n\t\t}', '\tif month == 2 {']),
    'this-month': swap(s['day-number'], ['\tfor m := 1; m < month; m++ {', '\tfor m := 1; m <= month; m++ {']),
    'every-four': swap(s['day-number'], ['\treturn (year%4 == 0 && year%100 != 0) || year%400 == 0', '\treturn year%4 == 0']),
    'no-400': swap(s['day-number'], ['\treturn (year%4 == 0 && year%100 != 0) || year%400 == 0', '\treturn year%4 == 0 && year%100 != 0']),
    'odd-even': swap(s['day-number'], ['\tif month == 4 || month == 6 || month == 9 || month == 11 {', '\tif month%2 == 0 {']),
    'leap-early': swap(s['day-number'], ['\tif month == 2 {\n\t\tif isLeap(year) {\n\t\t\treturn 29\n\t\t}', '\tif month == 2 {'], ['\ttotal := day', '\ttotal := day\n\tif isLeap(year) {\n\t\ttotal++\n\t}']),
  },
}
export default slips
