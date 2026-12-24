import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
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
    'only-single': swap(right['no-repeats'], ['    bool seen[100] = {false};\n    int x;\n    while (scanf("%d", &x) == 1) {\n        if (!seen[x]) {\n            printf("%d\\n", x);\n        }\n        seen[x] = true;\n    }', '    int count[100] = {0}, xs[100], n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) count[xs[n++]]++;\n    for (int i = 0; i < n; i++) {\n        if (count[xs[i]] == 1) printf("%d\\n", xs[i]);\n    }'], ['#include <stdbool.h>\n', '']),
    'only-repeats': swap(right['no-repeats'], ['!seen[x]', 'seen[x]']),
  },
  anagram: {
    'only-looks': right.anagram.replace('count[b[i] - \'a\']--', 'count[b[i] - \'a\'] = 0'),
    'one-way': right.anagram.replace('!= 0) same', '> 0) same'),
    'letters-and-length': swap(right.anagram, ['#include <stdio.h>\n', '#include <stdio.h>\n#include <string.h>\n'], ['    int count[26] = {0};\n    for (int i = 0; a[i] != \'\\0\'; i++) count[a[i] - \'a\']++;\n    for (int i = 0; b[i] != \'\\0\'; i++) count[b[i] - \'a\']--;\n    int same = 1;\n    for (int k = 0; k < 26; k++) {\n        if (count[k] != 0) same = 0;\n    }', '    int same = strlen(a) == strlen(b);\n    for (int i = 0; a[i] != \'\\0\'; i++) {\n        if (strchr(b, a[i]) == NULL) same = 0;\n    }\n    for (int i = 0; b[i] != \'\\0\'; i++) {\n        if (strchr(a, b[i]) == NULL) same = 0;\n    }']),
  },
  'word-count': {
    'words-only': right['word-count'].replace('printf("%s %d\\n", words[i], count)', 'printf("%s\\n", words[i])'),
    'one-short': right['word-count'].replace('words[i], count)', 'words[i], count - 1)'),
  },
  walk: {
    'no-start': right.walk.replace('size = 1', 'size = 0').replace('    seen[x][y] = true;\n    for', '    for'),
    'counts-moves': right.walk.replace('if (!seen[x][y]) size++', 'size++'),
    'moves-only': swap(right.walk, ['size = 1;', 'size = 0;'], ['if (!seen[x][y]) size++', 'size++']),
    'sum-as-key': swap(right.walk, ['static bool seen[101][101];', 'static bool seen[201];'], ['    seen[x][y] = true;\n    for', '    seen[x + y] = true;\n    for'], ['if (!seen[x][y]) size++;\n        seen[x][y] = true;', 'if (!seen[x + y]) size++;\n        seen[x + y] = true;']),
  },
}
export default slips
