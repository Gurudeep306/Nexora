import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['            bad += 1;\n', '            bad += 1;\n            break;\n']),
    'counts-all': swap(right.sum, ['            total += n;', '            total += n;\n            bad += 1;']),
    'counts-good': swap(right.sum, ['total += n;\n        } else {\n            bad += 1;', 'total += n;\n            bad += 1;']),
  },
  order: {
    skips: swap(right.order, ['price(item)?', 'price(item).unwrap_or(0)']),
    both: swap(right.order, ['        result += price(item)?;', '        match price(item) {\n            Ok(p) => result += p,\n            Err(_) => println!("no bill"),\n        }']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > *balance', 'n >= *balance']),
    zero: swap(right.withdraw, ['n <= 0', 'n < 0']),
  },
  average: {
    'as-zero': swap(right.average, ['skipped += 1;', 'skipped += 1;\n            count += 1;']),
    'zero-if-none': swap(right.average, ['"no marks"', '"0 {skipped}"']),
  },
}
export default slips
