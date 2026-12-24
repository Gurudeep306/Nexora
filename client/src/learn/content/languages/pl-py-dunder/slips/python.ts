import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  song: {
    'only-str': swap(s.song, ['return f"Length({self.seconds})"', 'return str(self)']),
    'one-digit': swap(s.song, ['{s:02d}', '{s}']),
  },
  words: {
    'hash-differs': swap(s.words, ['hash(self.text.lower())', 'hash(self.text)']),
    exact: swap(s.words, ['self.text.lower() == other.text.lower()', 'self.text == other.text'], ['hash(self.text.lower())', 'hash(self.text)']),
  },
  fraction: {
    'not-lowest': swap(s.fraction, ['g = gcd(top, bottom)', 'g = 1']),
    'by-top': swap(s.fraction, ['self.top * other.bottom < other.top * self.bottom', 'self.bottom < other.bottom']),
    'by-bottom': swap(s.fraction, ['self.top * other.bottom < other.top * self.bottom', 'self.bottom > other.bottom']),
  },
  matrix: {
    'read-stores': swap(s.matrix, ['self._cells.get(key, 0)', 'self._cells.setdefault(key, 0)']),
    'counts-writes': swap(s.matrix, ['self._cells = {}', 'self._cells = {}\n        self._n = 0'], ['self._cells[key] = value', 'self._cells[key] = value\n        self._n += 1'], ['return len(self._cells)', 'return self._n']),
  },
}
export default slips
