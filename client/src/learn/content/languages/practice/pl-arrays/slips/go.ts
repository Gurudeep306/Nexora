import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['\tfor i := 1; i < len(road)-1; i++ {\n\t\tif road[i] > road[i-1] && road[i] > road[i+1] {', '\tlast := len(road) - 1\n\tfor i := range road {\n\t\tif (i == 0 || road[i] > road[i-1]) && (i == last || road[i] > road[i+1]) {']),
    'one-side': swap(s.hills, ['&& road[i] > road[i+1] {', '{']),
    flat: swap(s.hills, ['> road[i-1] && road[i] >', '>= road[i-1] && road[i] >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['import (\n\t"fmt"\n\t"slices"\n)', 'import "fmt"'], ['\tline = slices.Insert(line, at, child)', '\tif at == len(line) {\n\t\tline = append(line, child)\n\t}\n\tline[at] = child']),
    tallest: swap(s['slot-in'], ['\t}\n\tline = slices.Insert(line, at, child)', '\t}\n\tif at == len(line) {\n\t\tat = 0\n\t}\n\tline = slices.Insert(line, at, child)']),
    'at-the-end': swap(s['slot-in'], ['import (\n\t"fmt"\n\t"slices"\n)', 'import "fmt"'], ['\tat := 0\n\tfor at < len(line) && line[at] <= child {\n\t\tat++\n\t}\n\tline = slices.Insert(line, at, child)', '\tline = append(line, child)']),
  },
  counter: {
    ten: swap(s.counter, ['import (\n\t"fmt"\n\t"slices"\n)', 'import "fmt"'], ['\ti := len(digits) - 1\n\tfor i >= 0 && digits[i] == 9 {\n\t\tdigits[i] = 0\n\t\ti--\n\t}\n\tif i >= 0 {\n\t\tdigits[i]++\n\t} else {\n\t\tdigits = slices.Insert(digits, 0, 1)\n\t}', '\tdigits[len(digits)-1]++']),
    'one-carry': swap(s.counter, ['for i >= 0 &&', 'if']),
    'lost-front': swap(s.counter, ['import (\n\t"fmt"\n\t"slices"\n)', 'import "fmt"'], ['\t\tdigits[i]++\n\t} else {\n\t\tdigits = slices.Insert(digits, 0, 1)', '\t\tdigits[i]++']),
    'one-number': swap(s.counter, ['	i := len(digits) - 1\n	for i >= 0 && digits[i] == 9 {\n		digits[i] = 0\n		i--\n	}\n	if i >= 0 {\n		digits[i]++\n	} else {\n		digits = slices.Insert(digits, 0, 1)\n	}', '	n := 0\n	for _, digit := range digits {\n		n = n*10 + digit\n	}\n	digits = nil\n	for n++; n > 0; n /= 10 {\n		digits = slices.Insert(digits, 0, n%10)\n	}']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['\ttotal := 0\n\tfor _, piece := range pieces {\n\t\ttotal += piece\n\t}\n\tleft, cut := 0, 0\n\tfor i, piece := range pieces {\n\t\tleft += piece\n\t\tif left == total-left {\n\t\t\tcut = i + 1\n\t\t\tbreak\n\t\t}\n\t}', '\tcut := len(pieces) / 2']),
    position: swap(s['fair-cut'], ['= i + 1', '= i']),
    'piece-between': swap(s['fair-cut'], ['if left', 'if left-piece']),
  },
}
export default slips
