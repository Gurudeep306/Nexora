import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  read: {
    swapped: swap(s.read, ['[bill, people]', '[people, bill]']),
    glued: swap(s.read, [': ${bill}', ':${bill}'], ['for ${people}', 'for${people}']),
  },
  share: {
    'rest-flipped': swap(s.share, ['bill % people', 'people % bill']),
    'both-flipped': swap(s.share, ['bill / people', 'people / bill']),
    fraction: swap(s.share, ['Math.trunc(bill / people)', 'bill / people']),
  },
  tip: {
    'no-paise': swap(s.tip, ['bill * percent / 100', 'Math.trunc(bill * percent / 100)']),
    'only-tip': swap(s.tip, ['(bill + tip)', 'tip']),
  },
  tidy: {
    'without-tip': swap(s.tidy, ['((bill + tip) / people)', '(bill / people)']),
    'no-width': swap(s.tidy, ['tip.toFixed(2).padStart(10)', 'tip.toFixed(2)'], ['"Each"', '"Each "'], ['people).toFixed(2).padStart(10)', 'people).toFixed(2)']),
  },
  notes: {
    whole: swap(s.notes, ['amount %= 500;\n', ''], ['amount %= 100;\n', '']),
    tens: swap(s.notes, ['amount %= 100;\n', '']),
  },
  secret: {
    'past-z': swap(s.secret, ['(place + k) % 26', 'place + k']),
    'from-zero': swap(s.secret, [' - "A".codePointAt(0)', '']),
  },
}
export default slips
