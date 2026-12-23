import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  answer: {
    flipped: swap(s.answer, ['guess > secret', 'guess # secret'], ['guess < secret', 'guess > secret'], ['guess # secret', 'guess < secret']),
    loose: swap(s.answer, ['} else if', '}\n    if']),
  },
  again: {
    stuck: swap(s.again, ['numbers[used]', 'numbers[1]']),
    silent: swap(s.again, ['            println!("{guess}: correct");\n', '']),
    'goes-on': swap(s.again, ['while !found', 'while used < numbers.len() - 1']),
  },
  seven: {
    six: swap(s.seven, ['used < 7', 'used < 6']),
    eight: swap(s.seven, ['used < 7', 'used < 8']),
    late: swap(s.seven, ['if found {', 'if used < 7 {']),
    'one-tries': swap(s.seven, ['if used == 1 { "try" } else { "tries" }', '"tries"']),
  },
  close: {
    long: swap(s.close, ['.min(20)', '']),
    'one-side': swap(s.close, ['(guess - secret).abs()', 'guess - secret']),
  },
  parking: {
    'no-top': swap(s.parking, ['        if price > 100 {\n            price = 100;\n        }\n', '']),
    'all-hours': swap(s.parking, ['(h - 2) * 10', 'h * 10']),
  },
  board: {
    stripes: swap(s.board, ['(row + col)', 'col']),
    inverted: swap(s.board, ['% 2 == 0', '% 2 == 1']),
  },
}
export default slips
