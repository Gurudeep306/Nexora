import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  bill: {
    base: swap(s.bill, ['50 + self.0 / 10', 'self.0 / 10']),
    each: swap(s.bill, ['50 + self.0 / 10', '50 + self.0']),
  },
  frame: {
    bytes: swap(s.frame, ['text.chars().count()', 'text.len()']),
    open: swap(s.frame, ['{line}\\n{text}\\n{line}', '{line}\\n{text}']),
  },
  newest: {
    text: swap(s.newest, ['all.iter().max()', 'all.iter().max_by_key(|v| format!("{}.{}.{}", v.major, v.minor, v.patch))']),
    turned: swap(s.newest, ['    major: u32,\n    minor: u32,\n    patch: u32,', '    patch: u32,\n    minor: u32,\n    major: u32,']),
  },
  money: {
    carry: swap(s.money, ['            r: all / 100,\n            p: all % 100,', '            r: (self.r + other.r) * (all + 1).min(1),\n            p: self.p + other.p,']),
    thin: swap(s.money, ['{:02}', '{}']),
  },
}
export default slips
