import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  energy: {
    'one-price': swap(s.energy, ['300 + (units - 100) * 5', 'units * 5'], ['1300 + (units - 300) * 8', 'units * 8']),
    'forgot-first': swap(s.energy, ['return 300 + ', 'return '], ['1300 +', '1000 +']),
  },
  total: {
    'always-home': swap(s.total, ['return 120', 'return 50']),
    'mixed-up': swap(s.total, ['"shop"', '"home"']),
  },
  late: {
    'first-amount': swap(s.late, ['late(total, months)', 'total + total * 2 * months // 100']),
    'one-month': swap(s.late, ['late(total, months)', 'late(total, 1)']),
  },
  offer: {
    dearer: swap(s.offer, ['min(', 'max(']),
    both: swap(s.offer, ['min(first(amount), second(amount))', 'second(first(amount))']),
    rounded: swap(s.offer, ['amount - amount // 10', 'amount * 90 // 100']),
  },
  tiles: {
    'short-side': swap(s.tiles, ['print(tile(w, h))', 'print(min(w, h))']),
    smallest: swap(s.tiles, ['print(tile(w, h))', 'side = 1\nwhile w % side != 0 or h % side != 0:\n    side += 1\nprint(side)']),
  },
  repair: {
    untouched: swap(s.repair, ['    for i', '    xs = xs[:]\n    for i']),
    'one-gap': swap(s.repair, ['    for i', '    old = xs[:]\n    for i'], ['= xs[i - 1]', '= old[i - 1]']),
  },
}
export default slips
