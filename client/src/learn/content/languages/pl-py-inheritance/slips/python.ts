import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  shapes: {
    'parent-name': swap(s.shapes, ['{type(self).__name__}', 'Shape']),
    'round-edge': swap(s.shapes, ['math.pi * self.size ** 2', '2 * math.pi * self.size']),
  },
  'loud-list': {
    'all-in': swap(s['loud-list'], ['            return\n', '']),
    edges: swap(s['loud-list'], ['0 <= x <= 100', '0 < x < 100']),
  },
  mixins: {
    'one-only': swap(s.mixins, ['"*" + super().text() + "*"', '"*" + Plain.text(self) + "*"']),
    'other-order': swap(s.mixins, ['Title(Stars, Upper, Plain)', 'Title(Upper, Stars, Plain)']),
  },
  playlist: {
    'last-first': swap(s.playlist, ['popleft()', 'pop()']),
    stays: swap(s.playlist, ['self._songs.popleft()', 'self._songs[0]']),
  },
}
export default slips
