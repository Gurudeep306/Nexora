import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  spread: {
    'from-zero': swap(s.spread, ['low = v[0]', 'low = 0'], ['high = v[0]', 'high = 0']),
    ends: swap(s.spread, ['    let mut low = v[0];\n    let mut high = v[0];\n    for x in v {\n        if *x < low {\n            low = *x;\n        }\n        if *x > high {\n            high = *x;\n        }\n    }\n    high - low', '    v[v.len() - 1] - v[0]']),
  },
  grace: {
    'too-kind': swap(s.grace, ['*x >= 30 && *x < 35', '*x < 35']),
    copy: swap(s.grace, ['for x in marks.iter_mut() {\n        if *x >= 30 && *x < 35 {\n            *x = 35;', 'for x in marks.iter() {\n        let mut x = *x;\n        if (30..35).contains(&x) {\n            x = 35;\n            let _ = x;']),
  },
  longest: {
    'last-one': swap(s.longest, ['v[i].len() > v[best].len()', 'v[i].len() >= v[best].len()']),
    'first-word': swap(s.longest, ['v[i].len() > v[best].len()', 'v[i].is_empty()']),
  },
  pay: {
    debt: swap(s.pay, ['if money[from] >= amount', 'if amount > 0']),
    'printed-money': swap(s.pay, ['            money[from] -= amount;\n', '']),
  },
  clear: {
    'counted-late': swap(s.clear, ['    let count = v.len();\n    v.clear();', '    v.clear();\n    let count = v.len();']),
    'not-cleared': swap(s.clear, ['let mut v', 'let v'], ['    v.clear();\n', '']),
  },
}
export default slips
