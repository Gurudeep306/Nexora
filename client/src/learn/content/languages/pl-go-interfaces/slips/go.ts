import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  areas: {
    around: swap(right.areas, ['q.side * q.side', '4 * q.side'], ['r.w * r.h', '2 * (r.w + r.h)']),
    'last-one': swap(right.areas, ['sum += s.area()', 'sum = s.area()']),
  },
  discounts: {
    'first-price': swap(right.discounts, ['	for _, d := range ds {\n		p = d.apply(p)\n	}\n', '	first := p\n	for _, d := range ds {\n		p -= first - d.apply(first)\n	}\n	p = max(p, 0)\n']),
    below: swap(right.discounts, ['max(p-int(m), 0)', 'p - int(m)']),
  },
  ages: {
    edge: swap(right.ages, ['age < 18', 'age <= 18']),
    'no-top': swap(right.ages, ['import (\n	"errors"\n	"fmt"\n)', 'import "fmt"'], ['	if age > 120 {\n		return errors.New("not possible")\n	}\n', '']),
  },
  kinds: {
    'int-case': swap(right.kinds, ['case float64', 'case int']),
    'list-of-ints': swap(right.kinds, ['case []any', 'case []int']),
  },
  'long-words': {
    'empty-error': swap(right['long-words'], ['	if len(bad) == 0 {\n		return nil\n	}\n', '']),
    'only-first': swap(right['long-words'], ['			bad = append(bad, w)\n', '			return longWords{w}\n']),
  },
}
export default slips
