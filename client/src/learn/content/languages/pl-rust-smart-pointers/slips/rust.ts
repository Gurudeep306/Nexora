import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  sum: {
    one: swap(s.sum, ['List::Node(x, rest) => x + rest.sum()', 'List::Node(x, _rest) => *x']),
    count: swap(s.sum, ['List::Node(x, rest) => x + rest.sum()', 'List::Node(_x, rest) => 1 + rest.sum()']),
  },
  share: {
    copy: swap(s.share, ['Rc::clone(song)', 'Rc::new(song.to_string())']),
    less: swap(s.share, ['for _ in 0..n {', 'for _ in 1..n {']),
  },
  account: {
    own: swap(s.account, ['Rc::clone(&acc)', 'Rc::new(RefCell::new(0))']),
    set: swap(s.account, ['*self.acc.borrow_mut() += n;', '*self.acc.borrow_mut() = n;']),
  },
  path: {
    back: swap(s.path, ['p.path(), self.name', 'self.name, p.path()']),
    near: swap(s.path, ['p.path(), self.name', 'p.name, self.name']),
  },
}
export default slips
