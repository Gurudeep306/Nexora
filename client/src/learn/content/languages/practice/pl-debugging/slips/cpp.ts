import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  weeks: {
    'every-day': swap(s.weeks, ['total +=', 'total =']),
    'too-early': swap(s.weeks, ['        if (days == 7) {\n            std::cout << total << "\\n";', '        if (days == 7) {'], ['            days = 0;', '            days = 0;\n            std::cout << total << "\\n";']),
  },
  order: {
    'first-two': swap(s.order, ['xs.size();', 'xs.size() && i < 2;']),
    'same-height': swap(s.order, ['(xs[i] <', '(xs[i] <=']),
  },
  votes: {
    'last-tie': swap(s.votes, ['(counts[name] >', '(counts[name] >=']),
    'first-vote': swap(s.votes, ['(counts[name] > most)', '(most == 0)']),
  },
  middle: {
    'one-left': swap(s.middle, ['a) return c;', 'a) return b;']),
    'other-left': swap(s.middle, ['  return b;', '  return c;']),
  },
}
export default slips
