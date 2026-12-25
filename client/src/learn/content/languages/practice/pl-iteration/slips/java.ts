import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['            if (now[i] > old[i]) {\n                count++;\n                gained += now[i] - old[i];\n            }', '            if (now[i] > old[i]) count++;\n            gained += now[i] - old[i];']),
    'same-too': swap(s.better, ['(now[i] >', '(now[i] >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['(saved >=', '(saved >']),
    'last-day': swap(s.bicycle, ['                day = i + 1;\n                break;', '                day = money.size();']),
    'one-day': swap(s.bicycle, ['saved +=', 'saved =']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ["            if (first >= 'A' && first <= 'Z') {\n                result.append(first);\n            }", '            result.append(first);']),
    spaced: swap(s['short-name'], ['result.append(first);', "result.append(first).append(' ');"]),
    'all-capitals': swap(s['short-name'], ['for (String word : name.split(" ")) {\n            char first = word.charAt(0);', 'for (char first : name.toCharArray()) {']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['Math.max(latest, visit.out());', 'visit.out();']),
    'as-written': swap(s['empty-shop'], ['\n        visits.sort(Comparator.comparing(Visit::in));', '']),
    'below-zero': swap(s['empty-shop'], ['        for (Visit visit : visits) {\n            if (visit.in() > latest) {\n                empty += visit.in() - latest;\n            }', '        for (Visit visit : visits.subList(1, n)) {\n            empty += visit.in() - latest;']),
  },
}
export default slips
