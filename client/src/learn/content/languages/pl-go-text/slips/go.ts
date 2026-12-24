import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  mask: {
    bytes: swap(right.mask, ['	r := []rune(s)\n	n := len(r) - 2', '	n := len(s) - 2'], ['string(r[n:])', 's[n:]']),
    'first-two': swap(right.mask, ['strings.Repeat("*", n) + string(r[n:])', 'string(r[:2]) + strings.Repeat("*", n)']),
  },
  settings: {
    spaces: swap(right.settings, ['strings.TrimSpace(k) + ":" + strings.TrimSpace(v)', 'k + ":" + v']),
    'every-line': swap(right.settings, ['k, v, ok :=', 'k, v, _ :='], ['		if !ok {\n			continue\n		}\n', '']),
  },
  bases: {
    'base-ten': swap(right.bases, ['w, 2, 64', 'w, 10, 64']),
    'eight-bits': swap(right.bases, ['w, 2, 64', 'w, 2, 8']),
  },
  table: {
    'names-right': swap(right.table, ['%-8s', '%8s']),
    'one-digit': swap(right.table, ['%7.2f', '%7.1f']),
  },
}
export default slips
