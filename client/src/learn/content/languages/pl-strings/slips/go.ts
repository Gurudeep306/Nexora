import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('found = true\n', 'found = true\n\t\t\ti += len(w) - 1\n'),
    'first-only': right['every-start'].replace('found = true\n', 'found = true\n\t\t\tbreak\n'),
    'none-each': swap(right['every-start'], ['"os"\n', '"os"\n\t"strings"\n'], ['\tfound := false\n\tfor i := 0; i+len(w) <= len(text); i++ {\n\t\tif text[i:i+len(w)] == w {\n\t\t\tfmt.Println(i)\n\t\t\tfound = true\n\t\t}\n\t}\n\tif !found {\n\t\tfmt.Println("none")\n\t}', '\tfor i := 0; i < len(text); i++ {\n\t\tif strings.HasPrefix(text[i:], w) {\n\t\t\tfmt.Println(i)\n\t\t} else {\n\t\t\tfmt.Println("none")\n\t\t}\n\t}']),
    'no-none': swap(right['every-start'], ['\tfound := false\n', ''], ['\t\t\tfound = true\n', ''], ['\tif !found {\n\t\tfmt.Println("none")\n\t}\n', '']),
    'from-one': swap(right['every-start'], ['Println(i)', 'Println(i + 1)']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at+1', 'at'),
    'other-side': right['after-at'].replace('s[at+1:]', 's[:at]'),
    'whole-line': right['after-at'].replace('at == -1', 'at < -1'),
    'at-zero': swap(right['after-at'], ['at == -1', 'at <= 0']),
    'last-at': swap(right['after-at'], ['strings.Index(', 'strings.LastIndex(']),
    between: swap(right['after-at'], ['s[at+1:]', 'strings.Split(s, "@")[1]']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('\t\t\ttotal += n\n\t\t}', '\t\t\ttotal += n\n\t\t} else {\n\t\t\tbreak\n\t\t}'),
    'first-field': right['sum-fields'].replace('\t\t\ttotal += n\n\t\t}', '\t\t\ttotal += n\n\t\t}\n\t\tbreak'),
    'minus-lost': swap(right['sum-fields'], ['err == nil', 'err == nil && n >= 0']),
    joins: swap(right['sum-fields'], ['\t"strconv"\n', ''], ['total := 0', 'total := ""'], ['\t\tif n, err := strconv.Atoi(field); err == nil {\n\t\t\ttotal += n\n\t\t}', '\t\ttotal += field']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('i == 0 || s[i] != s[i-1]', '!strings.Contains(out.String(), s[i:i+1])'),
    'starts-late': right.squeeze.replace('i == 0 ||', 'i > 0 &&'),
  },
  double: {
    'text-twice': right.double.replace('n, err', '_, err').replace('n * 2', 's + s'),
    'no-minus': right.double.replace('err != nil', 'err != nil || s[0] == \'-\''),
    'as-it-was': swap(right.double, ['n * 2', 'n']),
    'only-digits': swap(right.double, ['\tn, err := strconv.Atoi(s)', '\tdigits := ""\n\tfor _, c := range s {\n\t\tif c >= \'0\' && c <= \'9\' {\n\t\t\tdigits += string(c)\n\t\t}\n\t}\n\tn, err := strconv.Atoi(digits)']),
    'drops-half': swap(right.double, ['strconv.Atoi(s)', 'strconv.ParseFloat(s, 64)'], ['n * 2', 'int(n) * 2']),
  },
}
export default slips
