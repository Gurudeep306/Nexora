import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\n        System.out.println(n % 10);\n        n = n / 10;', '']),
    whole: swap(s['digits-back'], ['        System.out.println(n % 10);\n        n = n / 10;\n        while (n > 0) {\n            System.out.println(n % 10);', '        System.out.println(n);\n        n = n / 10;\n        while (n > 0) {\n            System.out.println(n);']),
  },
  rain: {
    'every-day': swap(s.rain, ['            if (mm > 0) {\n                wet++;\n            }', '            wet++;']),
    last: swap(s.rain, ['            total += mm;', '            total = mm;']),
  },
  over: {
    minus: swap(s.over, ['            } else {\n                runs += ball;\n            }', '            }\n            runs += ball;']),
    swapped: swap(s.over, ['        System.out.println(runs + "/" + wickets);', '        System.out.println(wickets + "/" + runs);']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['            if (score < highest && (!found || score > second)) {', '            if (!found || score > second) {']),
    'from-zero': swap(s['runner-up'], ['            if (score < highest && (!found || score > second)) {', '            if (score < highest && score > second) {']),
  },
}
export default slips
