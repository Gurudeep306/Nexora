import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const READ = 'int guess = in.nextInt();\n'
const slips: PackSlips = {
  answer: {
    flipped: swap(s.answer, ['guess > secret', 'guess # secret'], ['guess < secret', 'guess > secret'], ['guess # secret', 'guess < secret']),
    loose: swap(s.answer, ['} else if', '}\n        if']),
  },
  again: {
    stuck: swap(s.again, ['            ' + READ, ''], ['boolean found', READ + '        boolean found']),
    silent: swap(s.again, ['                System.out.println(guess + ": correct");\n', '']),
    'goes-on': swap(s.again, ['while (!found)', 'while (in.hasNextInt())']),
  },
  seven: {
    six: swap(s.seven, ['used < 7', 'used < 6']),
    eight: swap(s.seven, ['used < 7', 'used < 8']),
    late: swap(s.seven, ['if (found)', 'if (used < 7)']),
    'one-tries': swap(s.seven, ['(used == 1 ? " try!" : " tries!")', '" tries!"']),
  },
  close: {
    long: swap(s.close, [' && i < 20', '']),
    'one-side': swap(s.close, ['Math.abs(guess - secret)', 'guess - secret']),
  },
  parking: {
    'no-top': swap(s.parking, ['            if (price > 100) price = 100;\n', '']),
    'all-hours': swap(s.parking, ['(hours - 2) * 10', 'hours * 10']),
  },
  board: {
    stripes: swap(s.board, ['(row + col)', 'col']),
    inverted: swap(s.board, ['% 2 == 0', '% 2 == 1']),
  },
}
export default slips
