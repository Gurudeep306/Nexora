import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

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
    'first-amount': swap(s.late, ['late(total, months)', 'total + Math.trunc(total * 2 * months / 100)']),
    'one-month': swap(s.late, ['late(total, months)', 'late(total, 1)']),
  },
  offer: {
    dearer: swap(s.offer, ['Math.min(', 'Math.max(']),
    both: swap(s.offer, ['Math.min(first(amount), second(amount))', 'second(first(amount))']),
    rounded: swap(s.offer, ['amount - Math.trunc(amount / 10)', 'Math.trunc(amount * 90 / 100)']),
  },
  tiles: {
    'short-side': swap(s.tiles, ['console.log(tile(w, h))', 'console.log(Math.min(w, h))']),
    smallest: swap(s.tiles, ['console.log(tile(w, h));', 'let side = 1;\nwhile (w % side !== 0 || h % side !== 0) side++;\nconsole.log(side);']),
  },
  repair: {
    untouched: swap(s.repair, ['  for (let', '  xs = [...xs];\n  for (let']),
    'one-gap': swap(s.repair, ['  for (let', '  const old = [...xs];\n  for (let'], ['= xs[i - 1]', '= old[i - 1]']),
  },
}
export default slips
