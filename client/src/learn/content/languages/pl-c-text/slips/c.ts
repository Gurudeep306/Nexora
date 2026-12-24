import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'first-word': {
    'last-space': swap(done['first-word'], ["    int i = 0;\n    while (s[i] != '\\0' && s[i] != ' ') i++;\n    s[i] = '\\0';", "    char *space = strrchr(s, ' ');\n    if (space != NULL) *space = '\\0';"]),
    'not-cut': swap(done['first-word'], ["    s[i] = '\\0';\n    printf(\"%s %zu\\n\", s, strlen(s));", '    printf("%s %d\\n", s, i);']),
    'too-early': swap(done['first-word'], ['    int i = 0;', '    size_t n = strlen(s);\n    int i = 0;'], ['s, strlen(s)', 's, n']),
  },
  label: {
    'one-late': swap(done.label, ['want >= (int)sizeof label', 'want > (int)sizeof label']),
    'one-early': swap(done.label, ['want >= (int)sizeof label', 'want >= (int)sizeof label - 1']),
  },
  'first-name': {
    largest: swap(done['first-name'], ['strcmp(word, best) < 0', 'strcmp(word, best) > 0']),
    'same-place': swap(done['first-name'], ['char word[50], best[50];', 'char word[50];\n    const char *best = word;'], ['scanf("%49s", best)', 'scanf("%49s", word)'], ['strcpy(best, word)', 'best = word']),
  },
  title: {
    'only-first': swap(done.title, ["i == 0 || s[i - 1] == ' '", 'i == 0']),
    'rest-left': swap(done.title, ['        else s[i] = tolower(c);\n', '']),
  },
  sum: {
    'first-only': swap(done.sum, ['    for (char *w = strtok(s, "+"); w != NULL; w = strtok(NULL, "+")) {\n        total += atoi(w);\n    }', '    char *w = strtok(s, "+");\n    total += atoi(w);']),
    'skips-first': swap(done.sum, ['    for (char *w = strtok(s, "+"); w != NULL; w = strtok(NULL, "+")) {', '    char *w = strtok(s, "+");\n    while ((w = strtok(NULL, "+")) != NULL) {']),
    counts: swap(done.sum, ['total += atoi(w)', 'total++'], ['#include <stdlib.h>\n', '']),
  },
}
export default slips
