import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  read: {
    swapped: swap(s.read, ['let bill: i32 = parts.next().unwrap().parse().unwrap();\n    let people', 'let people: i32 = parts.next().unwrap().parse().unwrap();\n    let bill']),
    glued: swap(s.read, [': {bill}', ':{bill}'], ['for {people}', 'for{people}']),
  },
  share: {
    'rest-flipped': swap(s.share, ['bill % people', 'people % bill']),
    'both-flipped': swap(s.share, ['bill / people', 'people / bill']),
  },
  tip: {
    'no-paise': swap(s.tip, ['(bill * percent) as f64 / 100.0', '(bill * percent / 100) as f64']),
    'only-tip': swap(s.tip, ['bill as f64 + tip', 'tip']),
  },
  tidy: {
    'without-tip': swap(s.tidy, ['total / people as f64', 'bill as f64 / people as f64']),
    'no-width': swap(s.tidy, ['{tip:10.2}', '{tip:.2}'], ['Each{:10.2}', 'Each {:.2}']),
  },
  notes: {
    whole: swap(s.notes, ['    amount %= 500;\n', ''], ['    amount %= 100;\n', ''], ['let mut amount', 'let amount']),
    tens: swap(s.notes, ['    amount %= 100;\n', '']),
  },
  secret: {
    'past-z': swap(s.secret, ['(place + k) % 26', 'place + k']),
    'from-zero': swap(s.secret, ["letter - b'A'", 'letter']),
  },
}
export default slips
