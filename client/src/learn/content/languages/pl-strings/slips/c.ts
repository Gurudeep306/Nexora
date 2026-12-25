import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('strstr(at + 1', 'strstr(at + strlen(w)'),
    'first-only': right['every-start'].replace('while (at != NULL)', 'if (at != NULL)'),
    'none-each': swap(right['every-start'], ['    char *at = strstr(text, w);\n    if (at == NULL) {\n        printf("none\\n");\n    }\n    while (at != NULL) {\n        printf("%d\\n", (int)(at - text));\n        at = strstr(at + 1, w);\n    }', '    for (int i = 0; text[i] != \'\\0\'; i++) {\n        if (strncmp(text + i, w, strlen(w)) == 0) {\n            printf("%d\\n", i);\n        } else {\n            printf("none\\n");\n        }\n    }']),
    'no-none': swap(right['every-start'], ['    if (at == NULL) {\n        printf("none\\n");\n    }\n', '']),
    'from-one': swap(right['every-start'], ['(int)(at - text)', '(int)(at - text) + 1']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('printf("%s\\n", at + 1)', 'printf("%.*s\\n", (int)(at - s), s)'),
    'at-zero': swap(right['after-at'], ['at == NULL', 'at == NULL || at == s']),
    'last-at': swap(right['after-at'], ['strchr', 'strrchr']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('total += atoi(s + i + 1);', 'if (s[i + 1] == \',\') break;\n            total += atoi(s + i + 1);'),
    'first-field': right['sum-fields'].replace('total += atoi(s + i + 1);', 'break;'),
    'minus-lost': swap(right['sum-fields'], ['int total = atoi(s);', 'int total = s[0] == \'-\' ? 0 : atoi(s);'], ['        if (s[i] == \',\') {', '        if (s[i] == \',\' && s[i + 1] != \'-\') {']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s[i] != s[i - 1]', 'len == 0 || memchr(out, s[i], len) == NULL'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'takes-the-start': right.double.replace(' || *end != \'\\0\'', ''),
    'no-minus': right.double.replace('end == s', 'end == s || s[0] == \'-\''),
    'as-it-was': swap(right.double, ['n * 2', 'n']),
    'only-digits': swap(right.double, ['    char *end;\n    long n = strtol(s, &end, 10);\n    if (end == s || *end != \'\\0\') {', '    int found = 0;\n    long n = 0;\n    for (int i = 0; s[i] != \'\\0\'; i++) {\n        if (s[i] >= \'0\' && s[i] <= \'9\') {\n            n = n * 10 + (s[i] - \'0\');\n            found = 1;\n        }\n    }\n    if (!found) {']),
    'drops-half': swap(right.double, ['long n = strtol(s, &end, 10)', 'long n = (long)strtod(s, &end)']),
  },
}
export default slips
