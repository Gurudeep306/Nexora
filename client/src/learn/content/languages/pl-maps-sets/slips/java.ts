import type { PackSlips } from '../../pack'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book.put(', 'book.putIfAbsent('),
    'prints-key': right['phone-book'].replace('println(book.get(name))', 'println(name)'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('Set<Integer> seen = new HashSet<>();', 'int last = -1;').replace('seen.add(x)', 'x != last').replace('println(x);', 'println(x);\n                last = x;'),
    sorted: right['no-repeats'].replace('            if (seen.add(x)) {      // true if it was new\n                System.out.println(x);\n            }\n        }', '            seen.add(x);\n        }\n        for (int k = 0; k < 100; k++) {\n            if (seen.contains(k)) System.out.println(k);\n        }'),
  },
  anagram: {
    'only-looks': right.anagram.replace('count.merge(c, -1, Integer::sum)', 'count.put(c, 0)'),
    'one-way': right.anagram.replace('n != 0', 'n > 0'),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('new TreeMap', 'new java.util.LinkedHashMap'),
    'words-only': right['word-count'].replace('e.getKey() + " " + e.getValue()', 'e.getKey()'),
    'one-short': right['word-count'].replace('e.getValue())', '(e.getValue() - 1))'),
  },
  walk: {
    'no-start': right.walk.replace('        seen.add(new Point(0, 0));\n', ''),
    'counts-moves': right.walk.replace('seen.size()', 'moves.length() + 1'),
  },
}
export default slips
