import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\nconsole.log(n % 10);\nn = Math.floor(n / 10);', '']),
    whole: swap(s['digits-back'], ['console.log(n % 10);\nn = Math.floor(n / 10);\nwhile (n > 0) {\n  console.log(n % 10);', 'console.log(n);\nn = Math.floor(n / 10);\nwhile (n > 0) {\n  console.log(n);']),
  },
  rain: {
    'every-day': swap(s.rain, ['  if (mm > 0) {\n    wet++;\n  }', '  wet++;']),
    last: swap(s.rain, ['  total += mm;', '  total = mm;']),
  },
  over: {
    minus: swap(s.over, ['  } else {\n    runs += ball;\n  }', '  }\n  runs += ball;']),
    swapped: swap(s.over, ['console.log(`${runs}/${wickets}`);', 'console.log(`${wickets}/${runs}`);']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['  if (score < highest && (!found || score > second)) {', '  if (!found || score > second) {']),
    'from-zero': swap(s['runner-up'], ['  if (score < highest && (!found || score > second)) {', '  if (score < highest && score > second) {']),
  },
}
export default slips
