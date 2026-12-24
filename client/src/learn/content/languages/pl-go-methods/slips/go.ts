import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  fits: {
    'not-turned': swap(right.fits, [' || r.w <= big.h && r.h <= big.w', '']),
    'other-way': swap(right.fits, ['a.fits(b)', 'b.fits(a)']),
    'by-area': swap(right.fits, ['r.w <= big.w && r.h <= big.h || r.w <= big.h && r.h <= big.w', 'r.w*r.h <= big.w*big.h']),
  },
  stack: {
    queue: swap(right.stack, ['s.items[len(s.items)-1]', 's.items[0]'], ['s.items[:len(s.items)-1]', 's.items[1:]']),
    stays: swap(right.stack, ['func (s *stack) pop', 'func (s stack) pop']),
  },
  clock: {
    'past-midnight': swap(right.clock, ['(x%1440 + 1440) % 1440', 'x']),
    'below-zero': swap(right.clock, ['(x%1440 + 1440) % 1440', 'x % 1440']),
  },
  limits: {
    'counted-anyway': swap(right.limits, ['	if b.total+w > b.limit {\n		return false\n	}\n	b.total += w\n	return true', '	b.total += w\n	return b.total <= b.limit']),
    'not-full': swap(right.limits, ['b.total+w > b.limit', 'b.total+w >= b.limit']),
  },
}
export default slips
