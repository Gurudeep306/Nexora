import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  loudest: {
    last: swap(s.loudest, ['if s.len() > best.len() {', 'if !s.is_empty() {']),
    equal: swap(s.loudest, ['s.len() > best.len()', 's.len() >= best.len()']),
  },
  dearest: {
    cheap: swap(s.dearest, ['x.price() > best.price()', 'x.price() < best.price()']),
    end: swap(s.dearest, ['let mut best = &all[0];', 'let mut best = &all[all.len() - 1];'], ['x.price() > best.price()', 'x.price() < 0']),
  },
  rule: {
    below: swap(s.rule, ['(p - 20).max(0)', 'p - 20']),
    other: swap(s.rule, ['_ => Box::new(Same)', '"same" => Box::new(Same),\n        _ => Box::new(Minus)']),
  },
  pipe: {
    back: swap(s.pipe, ['for f in &steps {', 'for f in steps.iter().rev() {']),
    fresh: swap(s.pipe, ['    for f in &steps {\n        x = f(x);\n    }', '    let start = x;\n    for f in &steps {\n        x = f(start);\n    }']),
  },
}
export default slips
