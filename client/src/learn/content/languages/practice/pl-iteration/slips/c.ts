import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['        if (now[i] > old[i]) {\n            count++;\n            gained += now[i] - old[i];\n        }', '        if (now[i] > old[i]) count++;\n        gained += now[i] - old[i];']),
    'same-too': swap(s.better, ['(now[i] >', '(now[i] >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['(saved >=', '(saved >']),
    'last-day': swap(s.bicycle, ['            day = i + 1;\n            break;', '            day = n;']),
    'one-day': swap(s.bicycle, ['saved +=', 'saved =']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ["(starts && name[i] >= 'A' && name[i] <= 'Z')", '(starts)']),
    spaced: swap(s['short-name'], ['printf("%c",', 'printf("%c ",']),
    'all-capitals': swap(s['short-name'], ['        bool starts = i == 0 || name[i - 1] == \' \';\n        if (starts && name[i]', '        bool starts = true;\n        if (starts && name[i]']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['        if (visits[i].out > latest) {\n            latest = visits[i].out;\n        }', '        latest = visits[i].out;']),
    'as-written': swap(s['empty-shop'], ['\n    qsort(visits, n, sizeof visits[0], by_in);', '']),
    'below-zero': swap(s['empty-shop'], ['        if (visits[i].in > latest) {\n            empty += visits[i].in - latest;\n        }', '        empty += visits[i].in - latest;']),
  },
}
export default slips
