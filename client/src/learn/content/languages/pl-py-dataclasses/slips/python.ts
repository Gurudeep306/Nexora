import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    last: swap(s.marks, ['return max(self.marks, default=0)', 'return self.marks[-1] if self.marks else 0']),
    'no-round': swap(s.marks, ['round(sum(self.marks) / len(self.marks), 1)', 'sum(self.marks) / len(self.marks)']),
    'no-marks': swap(s.marks, ['        if not self.marks:\n            return 0\n', '']),
  },
  'both-ways': {
    'way-back': swap(s['both-ways'], ['(value - 32) * 5 / 9', 'value * 5 / 9 - 32']),
    'not-back': swap(s['both-ways'], ['(value - 32) * 5 / 9', 'value']),
  },
  orders: {
    'no-count': swap(s.orders, ['self.price * self.count', 'self.price']),
    zero: swap(s.orders, ['count: int = 1', 'count: int = 0']),
  },
  route: {
    'every-step': swap(s.route, ['seen = {pos}', 'seen = [pos]'], ['seen.add(pos)', 'seen.append(pos)']),
    'no-start': swap(s.route, ['seen = {pos}', 'seen = set()']),
    'in-place': swap(s.route, ['return Pos(self.x + dx, self.y + dy)', 'self.x += dx\n        self.y += dy\n        return self']),
  },
}
export default slips
