import type { PackSlips } from '../../pack'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book[name] = number', 'book.setdefault(name, number)'),
    'prints-key': right['phone-book'].replace('print(book.get(input(), "none"))', 'name = input()\nprint(name if name in book else "none")'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('seen = set()', 'last = None').replace('x not in seen', 'x != last').replace('seen.add(x)', 'last = x'),
    sorted: right['no-repeats'].replace('for x in xs:', 'for x in sorted(xs):'),
  },
  anagram: {
    'only-looks': right.anagram.replace('count.get(c, 0) - 1', '0'),
    'one-way': right.anagram.replace('n == 0', 'n <= 0'),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('sorted(count)', 'count'),
    'words-only': right['word-count'].replace('print(w, count[w])', 'print(w)'),
    'one-short': right['word-count'].replace('count.get(w, 0) + 1', 'count.get(w, -1) + 1'),
  },
  walk: {
    'no-start': right.walk.replace('{(0, 0)}', 'set()'),
    'counts-moves': right.walk.replace('len(seen)', 'len(moves) + 1'),
  },
}
export default slips
