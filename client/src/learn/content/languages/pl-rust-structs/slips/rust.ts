import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  fits: {
    stiff: swap(s.fits, ['        let turned = self.h <= other.w && self.w <= other.h;\n', ''], ['flat || turned', 'flat']),
    'wrong-way': swap(s.fits, ['self.w <= other.w && self.h <= other.h', 'other.w <= self.w && other.h <= self.h'], ['self.h <= other.w && self.w <= other.h', 'other.h <= self.w && other.w <= self.h']),
  },
  purse: {
    debt: swap(s.purse, ['        if n > self.coins {\n            return false;\n        }\n        self.coins -= n;\n        true', '        self.coins -= n;\n        self.coins >= 0']),
    edge: swap(s.purse, ['n > self.coins', 'n >= self.coins']),
  },
  clock: {
    late: swap(s.clock, [' % (24 * 60)', '']),
    thin: swap(s.clock, ['{:02}:{:02}', '{}:{}']),
  },
  tags: {
    first: swap(s.tags, ['    while open.pop().is_some() {}\n', '']),
    'at-once': swap(s.tags, ['    let mut open = Vec::new();\n', ''], ['open.push(Tag::new(word))', 'Tag::new(word)'], ['    while open.pop().is_some() {}\n', '']),
  },
}
export default slips
