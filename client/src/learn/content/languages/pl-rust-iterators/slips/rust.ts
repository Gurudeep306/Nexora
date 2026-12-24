import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  pairs: {
    lost: swap(s.pairs, ['None => out.push(a)', 'None => {}']),
    plain: swap(s.pairs, ['                out.push(b);\n                out.push(a);', '                out.push(a);\n                out.push(b);']),
  },
  sevens: {
    early: swap(s.sevens, ['        .filter(|x| x % 10 == 7)\n        .take(n)', '        .take(n)\n        .filter(|x| x % 10 == 7)']),
    one: swap(s.sevens, ['.take(n)', '.take(n.min(1))']),
  },
  bonus: {
    above: swap(s.bonus, ['(*m + bonus).min(100)', '*m + bonus']),
    copy: swap(s.bonus, ['in &mut marks', 'in &mut marks.clone()']),
  },
  list: {
    renumbered: swap(s.list, ['names.iter().zip(&marks).enumerate()', 'names.iter().zip(&marks).filter(|p| *p.1 >= 40).enumerate()']),
    zero: swap(s.list, ['i + 1', 'i']),
  },
}
export default slips
