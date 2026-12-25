import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['    for (int i = 1; i < n - 1; i++) {\n        if (road[i] > road[i - 1] && road[i] > road[i + 1]) {', '    for (int i = 0; i < n; i++) {\n        if ((i == 0 || road[i] > road[i - 1]) && (i == n - 1 || road[i] > road[i + 1])) {']),
    'one-side': swap(s.hills, ['1] && road[i] > road[i + 1])', '1])']),
    flat: swap(s.hills, ['> road[i - 1] && road[i] >', '>= road[i - 1] && road[i] >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['    for (int i = n; i > at; i--) {\n        line[i] = line[i - 1];\n    }\n    line[at] = child;\n    n++;', '    line[at] = child;\n    if (at == n) n++;']),
    tallest: swap(s['slot-in'], ['    }\n    for (int i = n; i > at; i--) {', '    }\n    if (at == n) at = 0;\n    for (int i = n; i > at; i--) {']),
    'at-the-end': swap(s['slot-in'], ['    int at = 0;\n    while (at < n && line[at] <= child) {\n        at++;\n    }\n    for (int i = n; i > at; i--) {\n        line[i] = line[i - 1];\n    }\n    line[at] = child;', '    line[n] = child;']),
  },
  counter: {
    ten: swap(s.counter, ['    int i = n - 1;\n    while (i >= 0 && digits[i] == 9) {\n        digits[i] = 0;\n        i--;\n    }\n    if (i >= 0) {\n        digits[i]++;\n    } else {\n        // All were 9, so now all are 0: a 1 in front, and one more 0 at the end.\n        digits[0] = 1;\n        digits[n] = 0;\n        n++;\n    }', '    digits[n - 1]++;']),
    'one-carry': swap(s.counter, ['    int i = n - 1;\n    while (i >= 0 && digits[i] == 9) {\n        digits[i] = 0;\n        i--;\n    }\n    if (i >= 0) {\n        digits[i]++;\n    } else {\n        // All were 9, so now all are 0: a 1 in front, and one more 0 at the end.', '    digits[n - 1]++;\n    if (digits[n - 1] == 10 && n > 1) {\n        digits[n - 1] = 0;\n        digits[n - 2]++;\n    } else if (digits[n - 1] == 10) {']),
    'lost-front': swap(s.counter, ['        digits[i]++;\n    } else {\n        // All were 9, so now all are 0: a 1 in front, and one more 0 at the end.\n        digits[0] = 1;\n        digits[n] = 0;\n        n++;', '        digits[i]++;']),
    'one-number': swap(s.counter, ['    int i = n - 1;\n    while (i >= 0 && digits[i] == 9) {\n        digits[i] = 0;\n        i--;\n    }\n    if (i >= 0) {\n        digits[i]++;\n    } else {\n        // All were 9, so now all are 0: a 1 in front, and one more 0 at the end.\n        digits[0] = 1;\n        digits[n] = 0;\n        n++;\n    }', '    int number = 0;\n    for (int k = 0; k < n; k++) number = number * 10 + digits[k];\n    number++;\n    n = 0;\n    for (int rest = number; rest > 0; rest /= 10) n++;\n    for (int k = n - 1; k >= 0; k--) {\n        digits[k] = number % 10;\n        number /= 10;\n    }']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['    int total = 0;\n    for (int i = 0; i < n; i++) {\n        total += pieces[i];\n    }\n    int left = 0, cut = 0;\n    for (int i = 0; i < n && cut == 0; i++) {\n        left += pieces[i];\n        if (left == total - left) {\n            cut = i + 1;\n        }\n    }', '    int cut = n / 2;']),
    position: swap(s['fair-cut'], ['i + 1;', 'i;']),
    'piece-between': swap(s['fair-cut'], ['(left ==', '(left - pieces[i] ==']),
  },
}
export default slips
