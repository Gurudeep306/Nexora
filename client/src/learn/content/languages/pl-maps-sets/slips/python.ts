import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book[name] = number', 'book.setdefault(name, number)'),
    'prints-key': right['phone-book'].replace('print(book.get(input(), "none"))', 'name = input()\nprint(name if name in book else "none")'),
    'says-None': swap(right['phone-book'], ['book.get(input(), "none")', 'book.get(input())']),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('seen = set()', 'last = None').replace('x not in seen', 'x != last').replace('seen.add(x)', 'last = x'),
    sorted: right['no-repeats'].replace('for x in xs:', 'for x in sorted(xs):'),
    'only-single': swap(right['no-repeats'], ['x not in seen', 'xs.count(x) == 1']),
    'only-repeats': swap(right['no-repeats'], ['    if x not in seen:\n        print(x)\n        seen.add(x)', '    if x in seen:\n        print(x)\n    seen.add(x)']),
  },
  anagram: {
    'only-looks': right.anagram.replace('count.get(c, 0) - 1', '0'),
    'one-way': right.anagram.replace('n == 0', 'n <= 0'),
    'letters-and-length': swap(right.anagram, ['count = {}\nfor c in a:\n    count[c] = count.get(c, 0) + 1\nfor c in b:\n    count[c] = count.get(c, 0) - 1\nprint("yes" if all(n == 0 for n in count.values()) else "no")', 'print("yes" if len(a) == len(b) and set(a) == set(b) else "no")']),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('sorted(count)', 'count'),
    'words-only': right['word-count'].replace('print(w, count[w])', 'print(w)'),
    'one-short': right['word-count'].replace('count.get(w, 0) + 1', 'count.get(w, -1) + 1'),
    'as-often': swap(right['word-count'], ['sorted(count)', 'sorted(words)']),
  },
  walk: {
    'no-start': right.walk.replace('{(0, 0)}', 'set()'),
    'counts-moves': right.walk.replace('len(seen)', 'len(moves) + 1'),
    'moves-only': swap(right.walk, ['len(seen)', 'len(moves)']),
    'sum-as-key': swap(right.walk, ['{(0, 0)}', '{0}'], ['seen.add((x, y))', 'seen.add(x + y)']),
    glued: swap(right.walk, ['{(0, 0)}', '{"00"}'], ['seen.add((x, y))', 'seen.add(f"{x}{y}")']),
  },
}
export default slips
