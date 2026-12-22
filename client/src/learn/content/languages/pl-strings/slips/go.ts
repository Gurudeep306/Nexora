import type { PackSlips } from '../../pack'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('found = true\n', 'found = true\n\t\t\ti += len(w) - 1\n'),
    'first-only': right['every-start'].replace('found = true\n', 'found = true\n\t\t\tbreak\n'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at+1', 'at'),
    'other-side': right['after-at'].replace('s[at+1:]', 's[:at]'),
    'whole-line': right['after-at'].replace('at == -1', 'at < -1'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('\t\t\ttotal += n\n\t\t}', '\t\t\ttotal += n\n\t\t} else {\n\t\t\tbreak\n\t\t}'),
    'first-field': right['sum-fields'].replace('\t\t\ttotal += n\n\t\t}', '\t\t\ttotal += n\n\t\t}\n\t\tbreak'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s[i] != s[i-1]', '!strings.Contains(out.String(), s[i:i+1])'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'text-twice': right.double.replace('n, err', '_, err').replace('n * 2', 's + s'),
    'no-minus': right.double.replace('err != nil', 'err != nil || s[0] == \'-\''),
  },
}
export default slips
