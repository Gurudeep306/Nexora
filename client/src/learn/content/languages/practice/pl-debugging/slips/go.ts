import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  weeks: {
    'every-day': swap(s.weeks, ['total +=', 'total =']),
    'too-early': swap(s.weeks, ['\t\tif days == 7 {\n\t\t\tfmt.Println(total)', '\t\tif days == 7 {'], ['\t\t\tdays = 0', '\t\t\tdays = 0\n\t\t\tfmt.Println(total)']),
  },
  order: {
    'first-two': swap(s.order, ['len(xs);', 'len(xs) && i < 2;']),
    'same-height': swap(s.order, ['xs[i] <', 'xs[i] <=']),
  },
  votes: {
    'last-tie': swap(s.votes, ['counts[name] >', 'counts[name] >=']),
    'first-vote': swap(s.votes, ['counts[name] > most', 'most == 0']),
  },
  middle: {
    'one-left': swap(s.middle, ['\tcase b <= c && c <= a:\n\t\treturn c', '\tcase b <= c && c <= a:\n\t\treturn b']),
    'other-left': swap(s.middle, ['\tdefault:\n\t\treturn b', '\tdefault:\n\t\treturn c']),
  },
}
export default slips
