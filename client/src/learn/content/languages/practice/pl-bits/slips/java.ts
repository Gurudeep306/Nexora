import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'both-free': {
    either: swap(s['both-free'], ['a & b', 'a | b']),
    plus: swap(s['both-free'], ['a & b', 'a + b']),
  },
  press: {
    on: swap(s.press, ['lamps ^ 4', 'lamps | 4']),
    plus: swap(s.press, ['lamps ^ 4', 'lamps + 4']),
  },
  boxes: {
    'k-itself': swap(s.boxes, ['1 << k', 'k > 0 ? k : 1']),
    double: swap(s.boxes, ['1 << k', '2 << k']),
  },
  'red-blue': {
    'green-stays': swap(s['red-blue'], ['green << 8', 'green']),
    'as-before': swap(s['red-blue'], ['blue << 16 | green << 8 | red', 'red << 16 | green << 8 | blue']),
  },
}
export default slips
