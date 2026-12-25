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
    ones: swap(s.word, ['*total.lock().unwrap() += n;', '*total.lock().unwrap() += n.min(0) + 1;']),
    'own-total': swap(s.word, ['let total = Arc::clone(&total);', 'let total = Arc::new(Mutex::new(0));']),
  },
  order: {
    sorted: swap(s.order, ['    let out: Vec<String>', '    out.sort();\n    let out: Vec<String>']),
    plain: swap(s.order, ['x * x', 'x']),
  },
  helpers: {
    alone: swap(s.helpers, ['all.push(thread::spawn(job));', 'job();\n        all.push(thread::spawn(|| ()));']),
    'own-tally': swap(s.helpers, ['let t = Arc::clone(&tally);', 'let t = Arc::new(Mutex::new(Tally { sum: 0, helpers: 0 }));']),
  },
}
export default slips
