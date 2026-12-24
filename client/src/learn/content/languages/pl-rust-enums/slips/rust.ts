import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  area: {
    edge: swap(s.area, ['w * h', '2 * (w + h)']),
    once: swap(s.area, ['3 * r * r', '3 * r']),
  },
  calc: {
    round: swap(s.calc, ['a - b', 'b - a']),
    zero: swap(s.calc, ['if b == 0 => None', 'if b == 0 => Some(0)']),
  },
  price: {
    sign: swap(s.price, ['a - b', 'b - a']),
    zero: swap(s.price, ['old.parse().ok()', 'old.parse().ok().or(Some(0))'], ['new.parse().ok()', 'new.parse().ok().or(Some(0))']),
  },
  order: {
    late: swap(s.order, ['(State::New | State::Paid, "cancel")', '(_, "cancel")']),
    unpaid: swap(s.order, ['(State::Paid, "send")', '(State::New | State::Paid, "send")']),
  },
}
export default slips
