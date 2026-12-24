import { goImports } from '../../gotrack'
import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  down: {
    'compact-first': swap(right.down, ['	slices.Sort(xs)\n	xs = slices.Compact(xs)', '	xs = slices.Compact(xs)\n	slices.Sort(xs)']),
    upwards: swap(right.down, ['	slices.Reverse(xs)\n', '']),
  },
  'any-case': {
    plain: swap(right['any-case'], goImports(['cmp', 'slices', 'strings'], ['cmp', 'slices']), ['strings.ToLower(a), strings.ToLower(b)', 'a, b']),
    lowered: swap(right['any-case'], ['	slices.SortFunc', '	for i := range ws {\n		ws[i] = strings.ToLower(ws[i])\n	}\n	slices.SortFunc']),
  },
  'most-common': {
    'alphabet-only': swap(right['most-common'], ['cmp.Or(cmp.Compare(n[b], n[a]), cmp.Compare(a, b))', 'cmp.Compare(a, b)']),
    'rare-first': swap(right['most-common'], ['n[b], n[a]', 'n[a], n[b]']),
  },
  between: {
    'hi-out': swap(right.between, ['hi+1', 'hi']),
    'one-more': swap(right.between, ['j - i', 'j - i + 1']),
  },
}
export default slips
