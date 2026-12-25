import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  weeks: {
    'every-day': swap(s.weeks, ['total +=', 'total =']),
    'too-early': swap(s.weeks, ['        if days == 7 {\n            println!("{total}");', '        if days == 7 {'], ['            days = 0;', '            days = 0;\n            println!("{total}");']),
  },
  order: {
    'first-two': swap(s.order, ['1..xs.len()', '1..xs.len().min(2)']),
    'same-height': swap(s.order, ['xs[i] <', 'xs[i] <=']),
  },
  votes: {
    'last-tie': swap(s.votes, ['counts[name] >', 'counts[name] >=']),
    'first-vote': swap(s.votes, ['counts[name] > most', 'most == 0']),
  },
  middle: {
    'one-left': swap(s.middle, ['a { return c;', 'a { return b;']),
    'other-left': swap(s.middle, ['    b', '    c']),
  },
}
export default slips
