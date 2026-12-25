import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['tries == 3', 'tries == -1']),
    'no-restart': swap(s.lock, ['\tif number == code {\n\t\ttries = 0', '\tif number == code {']),
    'too-soon': swap(s.lock, ['\ttries++', '\ttries++\n\tif tries == 3 {\n\t\treturn "locked"\n\t}']),
  },
  clash: {
    'same-module': swap(s.clash, ['if owner[name] != module {', '{']),
    'each-time': swap(s.clash, ['\t\t\tclash[name] = true', '\t\t\tclash[name] = true\n\t\t\tfmt.Println(name)'], ['\tfor _, name := range names {\n\t\tif clash[name] {\n\t\t\tfmt.Println(name)\n\t\t}\n\t}', '\t_ = names']),
  },
  newer: {
    'as-text': swap(s.newer, ['\t"fmt"\n\t"strconv"', '\t"fmt"'], ['\tx := strings.Split(a, ".")\n\ty := strings.Split(b, ".")\n\tfor i := range 3 {\n\t\tp, _ := strconv.Atoi(x[i])\n\t\tq, _ := strconv.Atoi(y[i])\n\t\tif p != q {\n\t\t\treturn p - q\n\t\t}\n\t}\n\treturn 0', '\treturn strings.Compare(a, b)']),
    'last-part': swap(s.newer, ['func compare(a, b string) int {', 'func compare(a, b string) int {\n\tlast := 0'], ['\t\treturn', '\t\tlast ='], ['return 0', 'return last']),
    'no-dots': swap(s.newer, ['	x := strings.Split(a, ".")\n	y := strings.Split(b, ".")\n	for i := range 3 {\n		p, _ := strconv.Atoi(x[i])\n		q, _ := strconv.Atoi(y[i])\n		if p != q {\n			return p - q\n		}\n	}\n	return 0\n', '	p, _ := strconv.Atoi(strings.ReplaceAll(a, ".", ""))\n	q, _ := strconv.Atoi(strings.ReplaceAll(b, ".", ""))\n	return p - q\n']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['\t}\n\tfor _, other := range needs[name] {\n\t\tload(other)\n\t}\n\tfmt.Println(name)\n\tloaded[name] = true', '\t}\n\tfmt.Println(name)\n\tloaded[name] = true\n\tfor _, other := range needs[name] {\n\t\tload(other)\n\t}']),
    twice: swap(s['load-order'], ['\tfmt.Println(name)\n\tloaded[name] = true', '\tfmt.Println(name)']),
    'one-step': swap(s['load-order'], ['load(other)', 'fmt.Println(other)']),
  },
}
export default slips
