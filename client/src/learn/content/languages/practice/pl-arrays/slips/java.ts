import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['        for (int i = 1; i < road.size() - 1; i++) {\n            int here = road.get(i);\n            if (here > road.get(i - 1) && here > road.get(i + 1)) {', '        int n = road.size();\n        for (int i = 0; i < n; i++) {\n            int here = road.get(i);\n            if ((i == 0 || here > road.get(i - 1)) && (i == n - 1 || here > road.get(i + 1))) {']),
    'one-side': swap(s.hills, ['1) && here > road.get(i + 1))', '1))']),
    flat: swap(s.hills, ['> road.get(i - 1) && here >', '>= road.get(i - 1) && here >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['        line.add(at, child);', '        if (at == line.size()) line.add(child);\n        line.set(at, child);']),
    tallest: swap(s['slot-in'], ['        }', '        }\n        if (at == line.size()) at = 0;']),
    'at-the-end': swap(s['slot-in'], ['        int at = 0;\n        while (at < line.size() && line.get(at) <= child) {\n            at++;\n        }\n        line.add(at, child);', '        line.add(child);']),
  },
  counter: {
    ten: swap(s.counter, ['        while (i >= 0 && digits.get(i) == 9) {\n            digits.set(i, 0);\n            i--;\n        }\n        if (i >= 0) {\n            digits.set(i, digits.get(i) + 1);\n        } else {\n            digits.add(0, 1);\n        }', '        digits.set(i, digits.get(i) + 1);']),
    'one-carry': swap(s.counter, ['while (i >= 0 && digits.get(i)', 'if (digits.get(i)']),
    'lost-front': swap(s.counter, ['            digits.set(i, digits.get(i) + 1);\n        } else {\n            digits.add(0, 1);', '            digits.set(i, digits.get(i) + 1);']),
    'one-number': swap(s.counter, ['        int i = digits.size() - 1;\n        while (i >= 0 && digits.get(i) == 9) {\n            digits.set(i, 0);\n            i--;\n        }\n        if (i >= 0) {\n            digits.set(i, digits.get(i) + 1);\n        } else {\n            digits.add(0, 1);\n        }', '        int n = 0;\n        for (int digit : digits) n = n * 10 + digit;\n        digits.clear();\n        for (char ch : String.valueOf(n + 1).toCharArray()) digits.add(ch - \'0\');']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['        int total = 0;\n        for (int piece : pieces) {\n            total += piece;\n        }\n        int left = 0;\n        int cut = 0;\n        for (int i = 0; i < pieces.size() && cut == 0; i++) {\n            left += pieces.get(i);\n            if (left == total - left) {\n                cut = i + 1;\n            }\n        }', '        int cut = pieces.size() / 2;']),
    position: swap(s['fair-cut'], ['i + 1;', 'i;']),
    'piece-between': swap(s['fair-cut'], ['(left ==', '(left - pieces.get(i) ==']),
  },
}
export default slips
