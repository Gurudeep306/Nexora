import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['    for (int i = 1; i + 1 < (int)road.size(); i++) {\n        if (road[i] > road[i - 1] && road[i] > road[i + 1]) {', '    int n = road.size();\n    for (int i = 0; i < n; i++) {\n        if ((i == 0 || road[i] > road[i - 1]) && (i == n - 1 || road[i] > road[i + 1])) {']),
    'one-side': swap(s.hills, ['1] && road[i] > road[i + 1])', '1])']),
    flat: swap(s.hills, ['> road[i - 1] && road[i] >', '>= road[i - 1] && road[i] >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['    line.insert(line.begin() + at, child);', '    if (at == (int)line.size()) line.push_back(child);\n    line[at] = child;']),
    tallest: swap(s['slot-in'], ['    }', '    }\n    if (at == (int)line.size()) at = 0;']),
    'at-the-end': swap(s['slot-in'], ['    int at = 0;\n    while (at < (int)line.size() && line[at] <= child) {\n        at++;\n    }\n    line.insert(line.begin() + at, child);', '    line.push_back(child);']),
  },
  counter: {
    ten: swap(s.counter, ['    int i = (int)digits.size() - 1;\n    while (i >= 0 && digits[i] == 9) {\n        digits[i] = 0;\n        i--;\n    }\n    if (i >= 0) {\n        digits[i]++;\n    } else {\n        digits.insert(digits.begin(), 1);\n    }', '    digits.back()++;']),
    'one-carry': swap(s.counter, ['    int i = (int)digits.size() - 1;\n    while (i >= 0 && digits[i] == 9) {\n        digits[i] = 0;\n        i--;\n    }\n    if (i >= 0) {\n        digits[i]++;\n    } else {\n        digits.insert(digits.begin(), 1);', '    digits.back()++;\n    if (digits.back() == 10) {\n        digits.back() = 0;\n        if (digits.size() > 1) digits[digits.size() - 2]++;\n        else digits.insert(digits.begin(), 1);']),
    'lost-front': swap(s.counter, ['        digits[i]++;\n    } else {\n        digits.insert(digits.begin(), 1);', '        digits[i]++;']),
    'one-number': swap(s.counter, ['    int i = (int)digits.size() - 1;\n    while (i >= 0 && digits[i] == 9) {\n        digits[i] = 0;\n        i--;\n    }\n    if (i >= 0) {\n        digits[i]++;\n    } else {\n        digits.insert(digits.begin(), 1);\n    }', '    int n = 0;\n    for (int digit : digits) n = n * 10 + digit;\n    digits.clear();\n    for (char ch : std::to_string(n + 1)) digits.push_back(ch - \'0\');'], ['#include <iostream>\n', '#include <iostream>\n#include <string>\n']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['    int total = 0;\n    for (int piece : pieces) {\n        total += piece;\n    }\n    int left = 0, cut = 0;\n    for (int i = 0; i < (int)pieces.size() && cut == 0; i++) {\n        left += pieces[i];\n        if (left == total - left) {\n            cut = i + 1;\n        }\n    }', '    int cut = pieces.size() / 2;']),
    position: swap(s['fair-cut'], ['i + 1;', 'i;']),
    'piece-between': swap(s['fair-cut'], ['(left ==', '(left - pieces[i] ==']),
  },
}
export default slips
