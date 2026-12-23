import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  digits: {
    'first-digit': swap(right.digits, ['n > 0', 'n > 9']),
    counts: swap(right.digits, ['total += n % 10', 'total += 1']),
  },
  remember: {
    'keeps-all': swap(right.remember, ['    if held.len() > 3 {\n        held.remove(0);\n    }\n', '']),
    'keeps-first': swap(right.remember, ['held.remove(0)', 'held.pop()']),
    'one-short': swap(right.remember, [' > 3', ' >= 3']),
  },
  countdown: {
    up: swap(right.countdown, ['xs[i] = n - i', 'xs[i] = i + 1']),
    'to-zero': swap(right.countdown, ['xs[i] = n - i', 'xs[i] = n - i - 1']),
  },
  raised: {
    shared: swap(right.raised, ['raised(marks: &[i32])', 'raised(marks: &mut [i32])'], ['    let mut fresh = Vec::new();\n    for m in marks {\n        fresh.push(m + 10);\n    }\n    fresh', '    for m in marks.iter_mut() {\n        *m += 10;\n    }\n    marks.to_vec()'], ['let marks: Vec', 'let mut marks: Vec'], ['raised(&marks)', 'raised(&mut marks)']),
    'copy-only': swap(right.raised, ['m + 10', '*m']),
  },
  total: {
    'stops-early': swap(right.total, ['1..=n', '1..n']),
    'only-last': swap(right.total, ['sum += i', 'sum = i']),
  },
}
export default slips
