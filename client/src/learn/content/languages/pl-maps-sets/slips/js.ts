import type { PackSlips } from '../../pack'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('  book.set(', '  if (!book.has(name)) book.set('),
    'prints-key': right['phone-book'].replace('console.log(book.get(lines[n + 1]) ?? "none")', 'const name = lines[n + 1];\nconsole.log(book.has(name) ? name : "none")'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('const seen = new Set()', 'let last = -1').replace('!seen.has(x)', 'x !== last').replace('seen.add(x)', 'last = x'),
    sorted: right['no-repeats'].replace('of xs)', 'of xs.sort((a, b) => a - b))'),
  },
  anagram: {
    'only-looks': right.anagram.replace('(count.get(c) ?? 0) - 1', '0'),
    'one-way': right.anagram.replace('n !== 0', 'n > 0'),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('[...count.keys()].sort()', 'count.keys()'),
    'words-only': right['word-count'].replace('console.log(w, count.get(w))', 'console.log(w)'),
    'one-short': right['word-count'].replace('count.get(w) ?? 0', 'count.get(w) ?? -1'),
  },
  walk: {
    'no-start': right.walk.replace('new Set(["0,0"])', 'new Set()'),
    'counts-moves': right.walk.replace('seen.size', 'moves.length + 1'),
  },
}
export default slips
