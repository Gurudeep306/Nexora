import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  longest: {
    last: swap(s.longest, ['word.len() > best.len()', 'word.len() >= best.len()']),
    shortest: swap(s.longest, ['word.len() > best.len()', 'best.is_empty() || word.len() < best.len()']),
  },
  hide: {
    bytes: swap(s.hide, ['word.chars().count()', 'word.len()']),
    front: swap(s.hide, ['if i + 2 < n', 'if i + 2 >= n']),
  },
  runs: {
    open: swap(s.runs, ['        out.push_str', '        if j == v.len() {\n            break;\n        }\n        out.push_str']),
    all: swap(s.runs, ['v[i], j - i', 'v[i], v.iter().filter(|c| **c == v[i]).count()']),
  },
  bill: {
    space: swap(s.bill, ['price.trim().parse', 'price.parse']),
    half: swap(s.bill, ['Err(_) => bad += 1', 'Err(_) => {}']),
  },
}
export default slips
