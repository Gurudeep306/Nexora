import type { PackSlips } from '../../pack'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book[name] = number', 'book.insert({name, number})'),
    'prints-key': right['phone-book'].replace('<< book[name]', '<< name'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('std::unordered_set<int> seen;', 'int last = -1;').replace('!seen.contains(x)', 'x != last').replace('seen.insert(x)', 'last = x'),
    sorted: right['no-repeats'].replace('            std::cout << x << "\\n";\n', '').replace('            seen.insert(x);\n        }\n    }', '            seen.insert(x);\n        }\n    }\n    for (int k = 0; k < 100; k++) {\n        if (seen.contains(k)) std::cout << k << "\\n";\n    }'),
  },
  anagram: {
    'only-looks': right.anagram.replace('count[c]--', 'count[c] = 0'),
    'one-way': right.anagram.replace('n != 0', 'n > 0'),
  },
  'word-count': {
    'words-only': right['word-count'].replace('<< word << " " << n <<', '<< word <<'),
    'one-short': right['word-count'].replace('<< n <<', '<< n - 1 <<'),
  },
  walk: {
    'no-start': right.walk.replace(' = {{0, 0}}', ''),
    'counts-moves': right.walk.replace('seen.size()', 'moves.size() + 1'),
  },
}
export default slips
