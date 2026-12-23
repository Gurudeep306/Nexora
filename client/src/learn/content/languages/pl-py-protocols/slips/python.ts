import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  exporters: {
    same: swap(s.exporters, ['{name}: {mark}', '{name},{mark}']),
    'first-only': swap(s.exporters, ['for row in rows', 'for row in rows[:1]'], ['for name, mark in rows', 'for name, mark in rows[:1]']),
  },
  payments: {
    'no-min': swap(s.payments, ['max(1, n * 2 // 100)', 'n * 2 // 100']),
    'all-pay': swap(s.payments, ['return 0', 'return max(1, n * 2 // 100)']),
  },
  discounts: {
    'below-zero': swap(s.discounts, ['max(0, price - self.r)', 'price - self.r']),
    'from-start': swap(s.discounts, ['price = int(input())', 'start = price = int(input())'], ['price = d.apply(price)', 'price = d.apply(start)']),
    'rounds-price': swap(s.discounts, ['price - price * self.p // 100', 'price * (100 - self.p) // 100']),
  },
}
export default slips
