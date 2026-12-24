import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  unique: {
    near: swap(s.unique, ['if !out.contains(x) {', 'if out.last() != Some(x) {']),
    late: swap(s.unique, ['        if !out.contains(x) {\n            out.push(x.clone());\n        }', '        out.retain(|y| y != x);\n        out.push(x.clone());']),
  },
  ends: {
    turned: swap(s.ends, ['    (lo, hi)\n}', '    (hi, lo)\n}']),
    edge: swap(s.ends, ['    (lo, hi)\n}', '    if lo > hi {\n        return (lo, hi);\n    }\n    (v[0], v[v.len() - 1])\n}']),
  },
  history: {
    stays: swap(s.history, ['            self.now = x;', '            drop(x);']),
    first: swap(s.history, ['if let Some(x) = self.old.pop() {', 'while let Some(x) = self.old.pop() {']),
  },
  last: {
    one: swap(s.last, ['(self.at + 1) % N', 'self.at % N']),
    all: swap(s.last, ['self.cells[self.at] = x;', 'self.cells[0] += x;']),
  },
}
export default slips
