import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  player: {
    shared: swap(s.player, ['class Player {\n  scores = [];', 'const scores = [];\nclass Player {\n  scores = scores;']),
    zero: swap(s.player, ['n === 0 ? 0 : sum / n', 'sum / n']),
    sum: swap(s.player, ['n === 0 ? 0 : sum / n', 'sum']),
  },
  square: {
    one: swap(s.square, ['super(side, side)', 'super(side)']),
    'no-super': swap(s.square, ['super(side, side);', 'this.w = side;\n    this.h = side;']),
    flat: swap(s.square, ['super(side, side)', 'super(side, 0)']),
  },
  savings: {
    edge: swap(s.savings, ['n < 100', 'n <= 100']),
    twice: swap(s.savings, ['    return super.take(n);', '    this.balance -= n;\n    return super.take(n);']),
    silent: swap(s.savings, ['return super.take(n)', 'super.take(n)']),
  },
  safe: {
    'goes-on': swap(s.safe, ['      this.#wrong = 0;\n', '']),
    late: swap(s.safe, ['this.#wrong === 3', 'this.#wrong > 3']),
    kind: swap(s.safe, ['this.#code = code;', 'this.#code = Number(code);']),
  },
}
export default slips
