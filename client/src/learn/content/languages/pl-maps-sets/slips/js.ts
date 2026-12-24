import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('  book.set(', '  if (!book.has(name)) book.set('),
    'prints-key': right['phone-book'].replace('console.log(book.get(lines[n + 1]) ?? "none")', 'const name = lines[n + 1];\nconsole.log(book.has(name) ? name : "none")'),
    'says-undefined': swap(right['phone-book'], [' ?? "none"', '']),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('const seen = new Set()', 'let last = -1').replace('!seen.has(x)', 'x !== last').replace('seen.add(x)', 'last = x'),
    sorted: right['no-repeats'].replace('of xs)', 'of xs.sort((a, b) => a - b))'),
    'only-single': swap(right['no-repeats'], ['!seen.has(x)', 'xs.filter((y) => y === x).length === 1']),
    'only-repeats': swap(right['no-repeats'], ['  if (!seen.has(x)) {\n    console.log(x);\n    seen.add(x);\n  }', '  if (seen.has(x)) console.log(x);\n  seen.add(x);']),
  },
  anagram: {
    'only-looks': right.anagram.replace('(count.get(c) ?? 0) - 1', '0'),
    'one-way': right.anagram.replace('n !== 0', 'n > 0'),
    'letters-and-length': swap(right.anagram, ['const count = new Map();\nfor (const c of a) count.set(c, (count.get(c) ?? 0) + 1);\nfor (const c of b) count.set(c, (count.get(c) ?? 0) - 1);\nlet same = true;\nfor (const n of count.values()) {\n  if (n !== 0) same = false;\n}', 'const same = a.length === b.length && [...a].every((c) => b.includes(c)) && [...b].every((c) => a.includes(c));']),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('[...count.keys()].sort()', 'count.keys()'),
    'words-only': right['word-count'].replace('console.log(w, count.get(w))', 'console.log(w)'),
    'one-short': right['word-count'].replace('count.get(w) ?? 0', 'count.get(w) ?? -1'),
    'as-often': swap(right['word-count'], ['[...count.keys()].sort()', 'words.sort()']),
  },
  walk: {
    'no-start': right.walk.replace('new Set(["0,0"])', 'new Set()'),
    'counts-moves': right.walk.replace('seen.size', 'moves.length + 1'),
    'moves-only': swap(right.walk, ['seen.size', 'moves.length']),
    'sum-as-key': swap(right.walk, ['new Set(["0,0"])', 'new Set([0])'], ['seen.add(`${x},${y}`)', 'seen.add(x + y)']),
    glued: swap(right.walk, ['"0,0"', '"00"'], ['`${x},${y}`', '`${x}${y}`']),
  },
}
export default slips
