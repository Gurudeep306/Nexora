import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const READ = '        int guess;\n        std::cin >> guess;\n'
const slips: PackSlips = {
  answer: {
    flipped: swap(s.answer, ['guess > secret', 'guess # secret'], ['guess < secret', 'guess > secret'], ['guess # secret', 'guess < secret']),
    loose: swap(s.answer, ['} else if', '}\n    if']),
  },
  again: {
    stuck: swap(s.again, [READ, ''], ['    bool found', READ.replace(/^ {4}/gm, '') + '    bool found']),
    silent: swap(s.again, [String.raw`            std::cout << guess << ": correct\n";` + '\n', '']),
    'goes-on': swap(s.again, ['while (!found) {\n        int guess;\n        std::cin >> guess;\n', 'int guess;\n    while (std::cin >> guess) {\n']),
  },
  seven: {
    six: swap(s.seven, ['used < 7', 'used < 6']),
    eight: swap(s.seven, ['used < 7', 'used < 8']),
    late: swap(s.seven, ['if (found)', 'if (used < 7)']),
    'one-tries': swap(s.seven, [String.raw`(used == 1 ? " try!\n" : " tries!\n")`, String.raw`" tries!\n"`]),
  },
  close: {
    long: swap(s.close, [' && i < 20', '']),
    'one-side': swap(s.close, ['std::abs(guess - secret)', 'guess - secret']),
  },
  parking: {
    'no-top': swap(s.parking, ['        if (price > 100) price = 100;\n', '']),
    'all-hours': swap(s.parking, ['(hours - 2) * 10', 'hours * 10']),
  },
  board: {
    stripes: swap(s.board, ['(row + col)', 'col']),
    inverted: swap(s.board, ['% 2 == 0', '% 2 == 1']),
  },
}
export default slips
