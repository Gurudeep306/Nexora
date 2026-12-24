import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  neighbours: {
    any: swap(s.neighbours, ['kept.last() != Some(&n)', '!kept.contains(&n)']),
    larger: swap(s.neighbours, ['kept.last() != Some(&n)', 'kept.is_empty() || kept[kept.len() - 1] < n']),
  },
  window: {
    chunks: swap(s.window, ['v.windows(k)', 'v.chunks(k)']),
    zero: swap(s.window, ['i32::MIN', '0']),
  },
  edits: {
    over: swap(s.edits, ['v.insert(n[0] as usize, n[1])', 'v[n[0] as usize] = n[1]']),
    swap: swap(s.edits, ['v.remove(', 'v.swap_remove(']),
  },
  ranking: {
    rising: swap(s.ranking, ['(-r.1, r.0)', '(r.1, r.0)']),
    ties: swap(s.ranking, ['(-r.1, r.0)', '-r.1']),
  },
}
export default slips
