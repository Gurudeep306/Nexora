import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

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
    'first-amount': swap(s.late, ['late(total, months)', 'total + total * 2 * months / 100']),
    'one-month': swap(s.late, ['late(total, months)', 'late(total, 1)']),
  },
  offer: {
    dearer: swap(s.offer, ['std::min(', 'std::max(']),
    both: swap(s.offer, ['std::min(first(amount), second(amount))', 'second(first(amount))']),
    rounded: swap(s.offer, ['amount - amount / 10', 'amount * 90 / 100']),
  },
  tiles: {
    'short-side': swap(s.tiles, ['<< tile(w, h) <<', '<< (w < h ? w : h) <<']),
    smallest: swap(s.tiles, ['    std::cout << tile(w, h)', '    int side = 1;\n    while (w % side != 0 || h % side != 0) side++;\n    std::cout << side']),
  },
  repair: {
    untouched: swap(s.repair, ['std::vector<int>& xs', 'std::vector<int> xs']),
    'one-gap': swap(s.repair, ['    for (int i = 1', '    std::vector<int> old = xs;\n    for (int i = 1'], ['= xs[i - 1]', '= old[i - 1]']),
  },
}
export default slips
