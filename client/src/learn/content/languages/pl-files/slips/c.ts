import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['        fprintf(f, "%s\\n", word);', '        f = freopen("list.txt", "w", f);\n        fprintf(f, "%s\\n", word);']),
    'one-line': swap(right.save, ['"%s\\n", word', '"%s", word']),
    spaces: swap(right.save, ['"%s\\n", word);\n    }', '"%s ", word);\n    }']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['        if (strcmp(line, "\\n") == 0) continue;', '        if (strcmp(line, "\\n") == 0) {\n            items++;\n            continue;\n        }']),
  },
  sum: {
    'not-closed': swap(right.sum, ['    else puts("bad line");', '    else {\n        puts("bad line");\n        return 0;\n    }']),
    partial: swap(right.sum, ['return false', 'break']),
    'too-early': swap(right.sum, ['    if (total_of(f, &total)) printf', '    bool ok = total_of(f, &total);\n    close_file(f);\n    if (ok) printf'], ['puts("bad line");\n    close_file(f);', 'puts("bad line");']),
  },
  best: {
    always: swap(right.best, ['score > best', 'score >= 0']),
    appends: swap(right.best, ['        f = fopen("best.txt", "w");\n        fprintf(f, "%d', '        f = fopen("best.txt", "a");\n        fprintf(f, "%d']),
    'nothing-saved': swap(right.best, ['best = -1;              //', 'best = 1000;            //']),
    'zero-lost': swap(right.best, ['best = -1;  ', 'best = 0;  ']),
  },
}
export default slips
