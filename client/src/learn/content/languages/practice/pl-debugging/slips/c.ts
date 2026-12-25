import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  weeks: {
    'every-day': swap(s.weeks, ['total +=', 'total =']),
    'too-early': swap(s.weeks, ['        if (days == 7) {\n            printf("%d\\n", total);', '        if (days == 7) {'], ['            days = 0;', '            days = 0;\n            printf("%d\\n", total);']),
  },
  order: {
    'first-two': swap(s.order, ['i < n;', 'i < n && i < 2;']),
    'same-height': swap(s.order, ['(xs[i] <', '(xs[i] <=']),
  },
  votes: {
    'last-tie': swap(s.votes, ['(counts[i] >', '(counts[i] >=']),
    'first-vote': swap(s.votes, ['(counts[i] > most)', '(most == 0)']),
  },
  middle: {
    'one-left': swap(s.middle, ['a) return c;', 'a) return b;']),
    'other-left': swap(s.middle, ['  return b;', '  return c;']),
  },
}
export default slips
