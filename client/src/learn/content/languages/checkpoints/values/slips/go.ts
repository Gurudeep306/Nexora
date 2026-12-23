import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  read: {
    swapped: swap(s.read, ['&bill, &people', '&people, &bill']),
    glued: swap(s.read, ['%s: %d rupees for %d', '%s:%d rupees for%d']),
  },
  share: {
    'rest-flipped': swap(s.share, ['bill%people', 'people%bill']),
    'both-flipped': swap(s.share, ['bill/people', 'people/bill']),
  },
  tip: {
    'no-paise': swap(s.tip, ['float64(bill*percent) / 100', 'float64(bill * percent / 100)']),
    'only-tip': swap(s.tip, ['float64(bill) + tip', 'tip']),
  },
  tidy: {
    'without-tip': swap(s.tidy, ['total/float64(people)', 'float64(bill)/float64(people)']),
    'no-width': swap(s.tidy, ['Tip %10.2f', 'Tip %.2f'], ['Each%10.2f', 'Each %.2f']),
  },
  notes: {
    whole: swap(s.notes, ['	amount %= 500\n', ''], ['	amount %= 100\n', '']),
    tens: swap(s.notes, ['	amount %= 100\n', '']),
  },
  secret: {
    'past-z': swap(s.secret, ['(place + k) % 26', 'place + k']),
    'from-zero': swap(s.secret, ["letter - 'A'", 'letter']),
  },
}
export default slips
