import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  weeks: {
    'every-day': swap(s.weeks, ['total +=', 'total =']),
    'too-early': swap(s.weeks, ['    if days == 7:\n        print(total)', '    if days == 7:'], ['        days = 0', '        days = 0\n        print(total)']),
  },
  order: {
    'first-two': swap(s.order, ['len(xs)):', 'min(2, len(xs))):']),
    'same-height': swap(s.order, ['xs[i] <', 'xs[i] <=']),
  },
  votes: {
    'last-tie': swap(s.votes, ['counts[name] >', 'counts[name] >=']),
    'first-vote': swap(s.votes, ['counts[name] > most:', 'most == 0:']),
  },
  middle: {
    'one-left': swap(s.middle, ['    if b <= c and c <= a:\n        return c', '    if b <= c and c <= a:\n        return b']),
    'other-left': swap(s.middle, ['        return a\n    return b', '        return a\n    return c']),
  },
}
export default slips
