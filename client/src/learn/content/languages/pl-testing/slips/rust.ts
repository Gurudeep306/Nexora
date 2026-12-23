import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

const slips: PackSlips = {
  changed: {
    zero: swap(right.changed, ['    if changed == 0 {\n        println!("safe");\n    } else {\n        println!("{changed} changed");\n    }', '    println!("{changed} changed");']),
    first: swap(right.changed, ['            changed += 1;\n', '            changed += 1;\n            break;\n']),
  },
  differ: {
    short: swap(right.differ, ['0..=top', '0..top']),
    top: swap(right.differ, ['0..=top', 'top..=top']),
  },
  ago: {
    plural: swap(right.ago, ['if number == 1 { "" } else { "s" }', '"s"']),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['"new" => total = 0', '"new" => {}']),
    only: swap(right.carts, ['total += price', 'total = price']),
  },
  report: {
    stops: swap(right.report, ['{got}, not {want}");\n', '{got}, not {want}");\n            break;\n']),
    turned: swap(right.report, ['{got}, not {want}', '{want}, not {got}']),
  },
}
export default slips
