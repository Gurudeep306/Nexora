import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  read: {
    swapped: swap(s.read, ['bill, people = ', 'people, bill = ']),
    glued: swap(s.read, [': {bill}', ':{bill}'], ['for {people}', 'for{people}']),
  },
  share: {
    'rest-flipped': swap(s.share, ['bill % people', 'people % bill']),
    'both-flipped': swap(s.share, ['bill // people', 'people // bill']),
    fraction: swap(s.share, ['//', '/']),
  },
  tip: {
    'no-paise': swap(s.tip, ['percent / 100', 'percent // 100']),
    'only-tip': swap(s.tip, ['{bill + tip', '{tip']),
  },
  tidy: {
    'without-tip': swap(s.tidy, ['(bill + tip)', 'bill']),
    'no-width': swap(s.tidy, ['{tip:10.2f}', '{tip:.2f}'], ['Each{(bill + tip) / people:10.2f}', 'Each {(bill + tip) / people:.2f}']),
  },
  notes: {
    whole: swap(s.notes, ['amount %= 500\n', ''], ['amount %= 100\n', '']),
    tens: swap(s.notes, ['amount %= 100\n', '']),
  },
  secret: {
    'past-z': swap(s.secret, ['(place + int(k)) % 26', 'place + int(k)']),
    'from-zero': swap(s.secret, [' - ord("A")', '']),
  },
}
export default slips
