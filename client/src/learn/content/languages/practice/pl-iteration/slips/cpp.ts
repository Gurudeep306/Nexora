import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['        if (now[i] > old[i]) {\n            count++;\n            gained += now[i] - old[i];\n        }', '        if (now[i] > old[i]) count++;\n        gained += now[i] - old[i];']),
    'same-too': swap(s.better, ['(now[i] >', '(now[i] >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['(saved >=', '(saved >']),
    'last-day': swap(s.bicycle, ['            day = i + 1;\n            break;', '            day = money.size();']),
    'one-day': swap(s.bicycle, ['saved +=', 'saved =']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ["        if (word[0] >= 'A' && word[0] <= 'Z') {\n            result += word[0];\n        }", '        result += word[0];']),
    spaced: swap(s['short-name'], ['            result += word[0];', "            result += word[0];\n            result += ' ';"]),
    'all-capitals': swap(s['short-name'], ['        if (word[0] >= \'A\' && word[0] <= \'Z\') {\n            result += word[0];\n        }', '        for (char letter : word) {\n            if (letter >= \'A\' && letter <= \'Z\') result += letter;\n        }']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['std::max(latest, out);', 'out;']),
    'as-written': swap(s['empty-shop'], ['\n    std::ranges::sort(visits);', '']),
    'below-zero': swap(s['empty-shop'], ['    for (const auto &[in, out] : visits) {\n        if (in > latest) {\n            empty += in - latest;\n        }', '    for (int i = 1; i < n; i++) {\n        auto [in, out] = visits[i];\n        empty += in - latest;']),
  },
}
export default slips
