import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  without: {
    'in-place': swap(s.without, ['return [y for y in xs if y != x]', 'while x in xs:\n        xs.remove(x)\n    return xs']),
    'first-only': swap(s.without, ['return [y for y in xs if y != x]', 'new = xs[:]\n    if x in new:\n        new.remove(x)\n    return new']),
  },
  history: {
    shallow: swap(s.history, ['copy.deepcopy(board)', 'board[:]']),
    'to-start': swap(s.history, ['board = history.pop()', 'board = history[0]']),
  },
  weak: {
    strong: swap(s.weak, ['cache = WeakValueDictionary()', 'cache = {}']),
    leftover: swap(s.weak, ['        pic = None\n', '']),
  },
  sizes: {
    twice: swap(s.sizes, ['    seen = {id(x)}\n', '    first = x\n'], ['id(part) not in seen', 'part is not first'], ['                seen.add(id(part))\n', '']),
    equal: swap(s.sizes, ['seen = {id(x)}', 'seen = {repr(x)}'], ['id(part) not in seen', 'repr(part) not in seen'], ['seen.add(id(part))', 'seen.add(repr(part))']),
  },
}
export default slips
