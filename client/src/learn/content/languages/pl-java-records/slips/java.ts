import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const MONEY = 'int all = 100 * (rupees + other.rupees) + paise + other.paise;\n        return new Money(all / 100, all % 100);'

const slips: PackSlips = {
  money: {
    'no-carry': swap(right.money, [MONEY, 'return new Money(rupees + other.rupees, paise + other.paise);']),
    'lost-rupee': swap(right.money, [MONEY, 'return new Money(rupees + other.rupees, (paise + other.paise) % 100);']),
  },
  fractions: {
    'as-read': swap(right.fractions, ['int g = gcd(top, bottom);', 'int g = 1;']),
    'only-halves': swap(right.fractions, ['int g = gcd(top, bottom);', 'int g = top % 2 == 0 && bottom % 2 == 0 ? 2 : 1;']),
  },
  operators: {
    'other-way': swap(right.operators, ['a - b', 'b - a']),
    'all-plus': swap(right.operators, ['a - b', 'a + b'], ['a * b', 'a + b']),
  },
  evaluate: {
    'only-add': swap(right.evaluate, ['eval(l) * eval(r)', 'eval(l) + eval(r)']),
    'left-only': swap(right.evaluate, ['eval(l) + eval(r)', 'eval(l)'], ['eval(l) * eval(r)', 'eval(l)']),
  },
}
export default slips
