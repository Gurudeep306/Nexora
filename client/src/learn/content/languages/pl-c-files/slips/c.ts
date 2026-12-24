import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import done from '../solutions/c'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  save: {
    'not-closed': swap(done.save, ['    fclose(f);\n}\n\nint main', '}\n\nint main']),
    'opened-again': swap(done.save, ['    FILE *f = fopen(name, "w");\n    if (f == NULL) return;\n    for (int i = 0; i < n; i++) {\n        fprintf(f, "%s\\n", words[i]);\n    }\n    fclose(f);', '    for (int i = 0; i < n; i++) {\n        FILE *f = fopen(name, "w");\n        if (f == NULL) return;\n        fprintf(f, "%s\\n", words[i]);\n        fclose(f);\n    }']),
  },
  'count-lines': {
    pieces: swap(done['count-lines'], ["        open = strchr(s, '\\n') == NULL;\n        if (!open) lines++;", '        lines++;']),
    newlines: swap(done['count-lines'], ['    if (open) lines++;\n', '']),
  },
  'until-bad': {
    feof: swap(done['until-bad'], ['    while (scanf("%d", &x) == 1) {', '    while (!feof(stdin)) {\n        int got = scanf("%d", &x);\n        (void)got;']),
    'not-eof': swap(done['until-bad'], ['== 1', '!= EOF']),
  },
  at: {
    bytes: swap(done.at, ['k * (long)sizeof x', 'k']),
    'from-here': swap(done.at, ['SEEK_SET', 'SEEK_CUR']),
    'no-check': swap(done.at, ['if (fread(&x, sizeof x, 1, f) != 1) return -1;', 'if (fread(&x, sizeof x, 1, f)) return x;']),
  },
  load: {
    'no-name': swap(done.load, ['"%s: %s\\n", name, strerror(errno)', '"%s\\n", strerror(errno)'], ['"%s: no number\\n", name', '"no number\\n"']),
    zero: swap(done.load, ['    if (fscanf(f, "%d", &x) == 1) printf("%d\\n", x);\n    else printf("%s: no number\\n", name);', '    int got = fscanf(f, "%d", &x);\n    (void)got;\n    printf("%d\\n", x);']),
  },
}
export default slips
