import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\n    std::cout << n % 10 << "\\n";\n    n = n / 10;', '']),
    whole: swap(s['digits-back'], ['    std::cout << n % 10 << "\\n";\n    n = n / 10;\n    while (n > 0) {\n        std::cout << n % 10 << "\\n";', '    std::cout << n << "\\n";\n    n = n / 10;\n    while (n > 0) {\n        std::cout << n << "\\n";']),
  },
  rain: {
    'every-day': swap(s.rain, ['        if (mm > 0) {\n            wet++;\n        }', '        wet++;']),
    last: swap(s.rain, ['        total += mm;', '        total = mm;']),
  },
  over: {
    minus: swap(s.over, ['        } else {\n            runs += ball;\n        }', '        }\n        runs += ball;']),
    swapped: swap(s.over, ['    std::cout << runs << "/" << wickets << "\\n";', '    std::cout << wickets << "/" << runs << "\\n";']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['        if (score < highest && (!found || score > second)) {', '        if (!found || score > second) {']),
    'from-zero': swap(s['runner-up'], ['        if (score < highest && (!found || score > second)) {', '        if (score < highest && score > second) {']),
    'not-kept': swap(s['runner-up'], ['    int highest = scores[0];\n    for (int score : scores) {\n        if (score > highest) {\n            highest = score;\n        }\n    }\n    int second = 0;\n    bool found = false;\n    for (int score : scores) {\n        if (score < highest && (!found || score > second)) {', '    int highest = scores[0];\n    int second = 0;\n    bool found = false;\n    for (int score : scores) {\n        if (score > highest) {\n            highest = score;\n        } else if (score < highest && (!found || score > second)) {']),
    places: swap(s['runner-up'], ['    bool found = false;', '    bool found = false;\n    bool skipped = false;'], ['        if (score < highest && (!found || score > second)) {', '        if (score == highest && !skipped) {\n            skipped = true;\n        } else if (!found || score > second) {']),
    'first-below': swap(s['runner-up'], ['        if (score < highest && (!found || score > second)) {', '        if (score < highest && !found) {']),
  },
}
export default slips
