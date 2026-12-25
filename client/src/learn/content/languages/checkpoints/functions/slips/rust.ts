import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  energy: {
    'one-price': swap(s.energy, ['300 + (units - 100) * 5', 'units * 5'], ['1300 + (units - 300) * 8', 'units * 8']),
    'forgot-first': swap(s.energy, [' 300 + ', ' '], ['1300 +', '1000 +']),
  },
  total: {
    'always-home': swap(s.total, ['{ 120 }', '{ 50 }']),
    'mixed-up': swap(s.total, ['"shop"', '"home"']),
  },
  late: {
    'first-amount': swap(s.late, ['late(total, months)', 'total + total * 2 * months / 100']),
    'one-month': swap(s.late, ['late(total, months)', 'late(total, 1)']),
  },
  offer: {
    dearer: swap(s.offer, ['.min(', '.max(']),
    both: swap(s.offer, ['first(amount).min(second(amount))', 'second(first(amount))']),
    rounded: swap(s.offer, ['amount - amount / 10', 'amount * 90 / 100']),
  },
  tiles: {
    'short-side': swap(s.tiles, ['tile(w, h));', 'w.min(h));']),
    smallest: swap(s.tiles, ['    println!("{}", tile(w, h));', '    let mut side = 1;\n    while w % side != 0 || h % side != 0 {\n        side += 1;\n    }\n    println!("{side}");']),
  },
  repair: {
    untouched: swap(s.repair, ['    for i in', '    let mut xs = xs.clone();\n    for i in']),
    'one-gap': swap(s.repair, ['    for i in', '    let old = xs.clone();\n    for i in'], ['= xs[i - 1]', '= old[i - 1]']),
  },
}
export default slips
