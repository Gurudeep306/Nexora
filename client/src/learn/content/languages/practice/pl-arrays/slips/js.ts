import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['for (let i = 1; i < road.length - 1; i++) {\n  if (road[i] > road[i - 1] && road[i] > road[i + 1]) {', 'const last = road.length - 1;\nfor (let i = 0; i <= last; i++) {\n  if ((i === 0 || road[i] > road[i - 1]) && (i === last || road[i] > road[i + 1])) {']),
    'one-side': swap(s.hills, ['1] && road[i] > road[i + 1])', '1])']),
    flat: swap(s.hills, ['> road[i - 1] && road[i] >', '>= road[i - 1] && road[i] >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['line.splice(at, 0,', 'line.splice(at, 1,']),
    tallest: swap(s['slot-in'], ['}', '}\nif (at === line.length) at = 0;']),
    'at-the-end': swap(s['slot-in'], ['let at = 0;\nwhile (at < line.length && line[at] <= child) {\n  at++;\n}\nline.splice(at, 0, child);', 'line.push(child);']),
  },
  counter: {
    ten: swap(s.counter, ['let i = digits.length - 1;\nwhile (i >= 0 && digits[i] === 9) {\n  digits[i] = 0;\n  i--;\n}\nif (i >= 0) {\n  digits[i]++;\n} else {\n  digits.unshift(1);\n}', 'digits[digits.length - 1]++;']),
    'one-carry': swap(s.counter, ['while (i >= 0 && digits[i]', 'if (digits[i]']),
    'lost-front': swap(s.counter, ['  digits[i]++;\n} else {\n  digits.unshift(1);', '  digits[i]++;']),
    'one-number': swap(s.counter, ['let i = digits.length - 1;\nwhile (i >= 0 && digits[i] === 9) {\n  digits[i] = 0;\n  i--;\n}\nif (i >= 0) {\n  digits[i]++;\n} else {\n  digits.unshift(1);\n}', 'const n = Number(digits.join("")) + 1;'], ['digits.join(" ")', 'String(n).split("").join(" ")']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['let total = 0;\nfor (const piece of pieces) {\n  total += piece;\n}\nlet left = 0;\nlet cut = 0;\nfor (let i = 0; i < pieces.length && cut === 0; i++) {\n  left += pieces[i];\n  if (left === total - left) {\n    cut = i + 1;\n  }\n}', 'const cut = Math.floor(pieces.length / 2);']),
    position: swap(s['fair-cut'], ['i + 1;', 'i;']),
    'piece-between': swap(s['fair-cut'], ['(left ===', '(left - pieces[i] ===']),
  },
}
export default slips
