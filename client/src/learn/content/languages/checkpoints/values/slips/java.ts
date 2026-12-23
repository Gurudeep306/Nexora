import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  read: {
    swapped: swap(s.read, ['int bill = in.nextInt();\n        int people = in.nextInt();', 'int people = in.nextInt();\n        int bill = in.nextInt();']),
    glued: swap(s.read, ['": "', '":"'], ['rupees for "', 'rupees for"']),
  },
  share: {
    'rest-flipped': swap(s.share, ['bill % people', 'people % bill']),
    'both-flipped': swap(s.share, ['bill / people', 'people / bill']),
  },
  tip: {
    'no-paise': swap(s.tip, ['100.0', '100']),
    'only-tip': swap(s.tip, ['bill + tip', 'tip']),
  },
  tidy: {
    'without-tip': swap(s.tidy, ['(bill + tip) / people', '(double) bill / people']),
    'no-width': swap(s.tidy, ['Tip %10.2f', 'Tip %.2f'], ['Each%10.2f', 'Each %.2f']),
  },
  notes: {
    whole: swap(s.notes, ['        amount %= 500;\n', ''], ['        amount %= 100;\n', '']),
    tens: swap(s.notes, ['        amount %= 100;\n', '']),
  },
  secret: {
    'past-z': swap(s.secret, ['(place + k) % 26', 'place + k']),
    'from-zero': swap(s.secret, ["letter - 'A'", 'letter']),
  },
}
export default slips
