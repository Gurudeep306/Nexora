import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  answer: {
    flipped: swap(s.answer, ['guess > secret', 'guess # secret'], ['guess < secret', 'guess > secret'], ['guess # secret', 'guess < secret']),
    loose: swap(s.answer, ['} else if', '}\nif']),
  },
  again: {
    stuck: swap(s.again, ['numbers[used]', 'numbers[1]']),
    silent: swap(s.again, ['    console.log(`${guess}: correct`);\n', '']),
    'goes-on': swap(s.again, ['while (!found)', 'while (used < numbers.length - 1)']),
  },
  seven: {
    six: swap(s.seven, ['used < 7', 'used < 6']),
    eight: swap(s.seven, ['used < 7', 'used < 8']),
    late: swap(s.seven, ['if (found)', 'if (used < 7)']),
    'one-tries': swap(s.seven, ['${used === 1 ? "try" : "tries"}', 'tries']),
  },
  close: {
    long: swap(s.close, ['Math.min(away, 20)', 'away']),
    'one-side': swap(s.close, ['Math.abs(guess - secret)', 'Math.max(guess - secret, 0)']),
  },
  parking: {
    'no-top': swap(s.parking, ['  if (price > 100) price = 100;\n', '']),
    'all-hours': swap(s.parking, ['(h - 2) * 10', 'h * 10']),
  },
  board: {
    stripes: swap(s.board, ['(row + col)', 'col']),
    inverted: swap(s.board, ['% 2 === 0', '% 2 === 1']),
  },
}
export default slips
