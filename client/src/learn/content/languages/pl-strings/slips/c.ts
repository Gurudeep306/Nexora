import type { PackSlips } from '../../pack'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('strstr(at + 1', 'strstr(at + strlen(w)'),
    'first-only': right['every-start'].replace('while (at != NULL)', 'if (at != NULL)'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('printf("%s\\n", at + 1)', 'printf("%.*s\\n", (int)(at - s), s)'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('total += atoi(s + i + 1);', 'if (s[i + 1] == \',\') break;\n            total += atoi(s + i + 1);'),
    'first-field': right['sum-fields'].replace('total += atoi(s + i + 1);', 'break;'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s[i] != s[i - 1]', 'len == 0 || memchr(out, s[i], len) == NULL'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'takes-the-start': right.double.replace(' || *end != \'\\0\'', ''),
    'no-minus': right.double.replace('end == s', 'end == s || s[0] == \'-\''),
  },
}
export default slips
