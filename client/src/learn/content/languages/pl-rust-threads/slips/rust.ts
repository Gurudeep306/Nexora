import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  halves: {
    same: swap(s.halves, ['let (a, b) =', 'let (a, _b) ='], ['b.iter()', 'a.iter()']),
    whole: swap(s.halves, ['    let (a, b) = v.split_at(v.len() / 2);\n', ''], ['a.iter()', 'v.iter()'], ['b.iter()', 'v.iter()']),
  },
  word: {
    texts: swap(s.word, ['.filter(|w| *w == word).count()', '.any(|w| w == word) as usize']),
    part: swap(s.word, ['text.split_whitespace().filter(|w| *w == word).count()', 'text.matches(&word).count()']),
  },
  order: {
    sorted: swap(s.order, ['    let out: Vec<String>', '    out.sort();\n    let out: Vec<String>']),
    plain: swap(s.order, ['x * x', 'x']),
  },
  transfer: {
    below: swap(s.transfer, ['    if *x >= n {\n        *x -= n;\n        *y += n;\n    }', '    *x -= n;\n    *y += n;']),
    edge: swap(s.transfer, ['*x >= n', '*x > n']),
  },
}
export default slips
