import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['(tries == 3)', '(tries == -1)']),
    'no-restart': swap(s.lock, ['    if (number == code) {\n        tries = 0;', '    if (number == code) {']),
    'too-soon': swap(s.lock, ['"wrong";', 'tries == 3 ? "locked" : "wrong";']),
  },
  clash: {
    'same-module': swap(s.clash, ['if (strcmp(owners[i], module) != 0) {', '{']),
    'each-time': swap(s.clash, ['            clash[i] = true;', '            clash[i] = true;\n            printf("%s\\n", name);'], ['        if (clash[i]) {\n            printf("%s\\n", names[i]);\n            found++;\n        }', '        if (clash[i]) found++;']),
  },
  newer: {
    'as-text': swap(s.newer, ['#include <stdio.h>', '#include <stdio.h>\n#include <string.h>'], ['    int x[3], y[3];\n    sscanf(a, "%d.%d.%d", &x[0], &x[1], &x[2]);\n    sscanf(b, "%d.%d.%d", &y[0], &y[1], &y[2]);\n    for (int i = 0; i < 3; i++) {\n        if (x[i] != y[i]) {\n            return x[i] - y[i];\n        }\n    }\n    return 0;', '    return strcmp(a, b);']),
    'last-part': swap(s.newer, ['int compare(const char *a, const char *b) {', 'int compare(const char *a, const char *b) {\n    int last = 0;'], ['     return', '     last ='], ['    }\n    return 0;', '    }\n    return last;']),
    'no-dots': swap(s.newer, ['int compare(const char *a, const char *b) {\n    int x[3], y[3];\n    sscanf(a, "%d.%d.%d", &x[0], &x[1], &x[2]);\n    sscanf(b, "%d.%d.%d", &y[0], &y[1], &y[2]);\n    for (int i = 0; i < 3; i++) {\n        if (x[i] != y[i]) {\n            return x[i] - y[i];\n        }\n    }\n    return 0;\n}', 'int plain(const char *version) {\n    int n = 0;\n    for (int i = 0; version[i] != \'\\0\'; i++) {\n        if (version[i] != \'.\') n = n * 10 + (version[i] - \'0\');\n    }\n    return n;\n}\n\nint compare(const char *a, const char *b) {\n    return plain(a) - plain(b);\n}']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['    }\n    for (int i = 0; i < m->count; i++) {\n        load(find(m->needs[i]));\n    }\n    printf("%s\\n", m->name);\n    m->loaded = true;', '    }\n    printf("%s\\n", m->name);\n    m->loaded = true;\n    for (int i = 0; i < m->count; i++) {\n        load(find(m->needs[i]));\n    }']),
    twice: swap(s['load-order'], ['    printf("%s\\n", m->name);\n    m->loaded = true;', '    printf("%s\\n", m->name);']),
    'one-step': swap(s['load-order'], ['load(find(m->needs[i]));', 'printf("%s\\n", m->needs[i]);']),
  },
}
export default slips
