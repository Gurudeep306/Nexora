import type { PackSlips } from '../../pack'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('if (i == -1) {\n            i = size++;\n            strcpy(names[i], name);', 'if (i == -1) {\n            i = size++;\n            strcpy(names[i], name);\n            numbers[i] = number;').replace('        }\n        numbers[i] = number;\n', '        }\n'),
    'prints-key': right['phone-book'].replace('printf("%d\\n", numbers[i])', 'printf("%s\\n", names[i])'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('bool seen[100] = {false};', 'int last = -1;').replace('!seen[x]', 'x != last').replace('seen[x] = true', 'last = x'),
    sorted: right['no-repeats'].replace('        if (!seen[x]) {\n            printf("%d\\n", x);\n        }\n        seen[x] = true;\n    }', '        seen[x] = true;\n    }\n    for (int k = 0; k < 100; k++) {\n        if (seen[k]) printf("%d\\n", k);\n    }'),
  },
  anagram: {
    'only-looks': right.anagram.replace('count[b[i] - \'a\']--', 'count[b[i] - \'a\'] = 0'),
    'one-way': right.anagram.replace('!= 0) same', '> 0) same'),
  },
  'word-count': {
    'words-only': right['word-count'].replace('printf("%s %d\\n", words[i], count)', 'printf("%s\\n", words[i])'),
    'one-short': right['word-count'].replace('words[i], count)', 'words[i], count - 1)'),
  },
  walk: {
    'no-start': right.walk.replace('size = 1', 'size = 0').replace('    seen[x][y] = true;\n    for', '    for'),
    'counts-moves': right.walk.replace('if (!seen[x][y]) size++', 'size++'),
  },
}
export default slips
