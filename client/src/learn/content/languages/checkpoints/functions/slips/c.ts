import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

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
    dearer: swap(s.offer, ['a < b', 'a > b']),
    both: swap(s.offer, ['second(amount);', 'second(a);']),
    rounded: swap(s.offer, ['amount - amount / 10', 'amount * 90 / 100']),
  },
  tiles: {
    'short-side': swap(s.tiles, ['tile(w, h));', 'w < h ? w : h);']),
    smallest: swap(s.tiles, [String.raw`    printf("%d\n", tile(w, h));`, String.raw`    int side = 1;
    while (w % side != 0 || h % side != 0) side++;
    printf("%d\n", side);`]),
  },
  repair: {
    untouched: swap(s.repair, ['if (xs[i] == -1) xs[i] = xs[i - 1];', 'int x = xs[i];\n        if (x == -1) x = xs[i - 1];']),
    'one-gap': swap(s.repair, ['    for (int i = 1', '    int old[100];\n    for (int i = 0; i < n; i++) old[i] = xs[i];\n    for (int i = 1'], ['= xs[i - 1]', '= old[i - 1]']),
  },
}
export default slips
