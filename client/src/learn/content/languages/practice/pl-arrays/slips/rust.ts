import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['    for i in 1..road.len() - 1 {\n        if road[i] > road[i - 1] && road[i] > road[i + 1] {', '    let last = road.len() - 1;\n    for i in 0..road.len() {\n        if (i == 0 || road[i] > road[i - 1]) && (i == last || road[i] > road[i + 1]) {']),
    'one-side': swap(s.hills, ['&& road[i] > road[i + 1] {', '{']),
    flat: swap(s.hills, ['> road[i - 1] && road[i] >', '>= road[i - 1] && road[i] >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['    line.insert(at, child);', '    if at == line.len() {\n        line.push(child);\n    }\n    line[at] = child;']),
    tallest: swap(s['slot-in'], ['    }\n    line.insert(at, child);', '    }\n    if at == line.len() {\n        at = 0;\n    }\n    line.insert(at, child);']),
    'at-the-end': swap(s['slot-in'], ['    let mut at = 0;\n    while at < line.len() && line[at] <= child {\n        at += 1;\n    }\n    line.insert(at, child);', '    line.push(child);']),
  },
  counter: {
    ten: swap(s.counter, ['    let mut i = digits.len();\n    while i > 0 && digits[i - 1] == 9 {\n        digits[i - 1] = 0;\n        i -= 1;\n    }\n    if i > 0 {\n        digits[i - 1] += 1;\n    } else {\n        digits.insert(0, 1);\n    }', '    let last = digits.len() - 1;\n    digits[last] += 1;']),
    'one-carry': swap(s.counter, ['while i > 0 &&', 'if']),
    'lost-front': swap(s.counter, ['        digits[i - 1] += 1;\n    } else {\n        digits.insert(0, 1);', '        digits[i - 1] += 1;']),
    'one-number': swap(s.counter, ['    let mut i = digits.len();\n    while i > 0 && digits[i - 1] == 9 {\n        digits[i - 1] = 0;\n        i -= 1;\n    }\n    if i > 0 {\n        digits[i - 1] += 1;\n    } else {\n        digits.insert(0, 1);\n    }', '    let n = digits.iter().fold(0, |n, digit| n * 10 + digit) + 1;\n    digits = n.to_string().bytes().map(|b| i32::from(b - b\'0\')).collect();']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['    let total: i32 = pieces.iter().sum();\n    let mut left = 0;\n    let mut cut = 0;\n    for i in 0..pieces.len() {\n        left += pieces[i];\n        if left == total - left {\n            cut = i + 1;\n            break;\n        }\n    }', '    let cut = pieces.len() / 2;']),
    position: swap(s['fair-cut'], ['i + 1;', 'i;']),
    'piece-between': swap(s['fair-cut'], ['left ==', 'left - pieces[i] ==']),
  },
}
export default slips
