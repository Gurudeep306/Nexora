import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  energy: {
    'one-price': swap(s.energy, ['300 + (units-100)*5', 'units * 5'], ['1300 + (units-300)*8', 'units * 8']),
    'forgot-first': swap(s.energy, ['return 300 + ', 'return '], ['1300 +', '1000 +']),
  },
  total: {
    'always-home': swap(s.total, ['return 120', 'return 50']),
    'mixed-up': swap(s.total, ['"shop"', '"home"']),
  },
  late: {
    'first-amount': swap(s.late, ['late(total, months)', 'total + total*2*months/100']),
    'one-month': swap(s.late, ['late(total, months)', 'late(total, 1)']),
  },
  offer: {
    dearer: swap(s.offer, ['min(', 'max(']),
    both: swap(s.offer, ['min(first(amount), second(amount))', 'second(first(amount))']),
    rounded: swap(s.offer, ['amount - amount/10', 'amount * 90 / 100']),
  },
  tiles: {
    'short-side': swap(s.tiles, ['Println(tile(w, h))', 'Println(min(w, h))']),
    smallest: swap(s.tiles, ['	fmt.Println(tile(w, h))', '	side := 1\n	for w%side != 0 || h%side != 0 {\n		side++\n	}\n	fmt.Println(side)']),
  },
  repair: {
    untouched: swap(s.repair, ['	for i :=', '	xs = append([]int{}, xs...)\n	for i :=']),
    'one-gap': swap(s.repair, ['	for i :=', '	old := append([]int{}, xs...)\n	for i :='], ['= xs[i-1]', '= old[i-1]']),
  },
}
export default slips
