import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  answer: {
    flipped: swap(s.answer, ['guess > secret', 'guess # secret'], ['guess < secret', 'guess > secret'], ['guess # secret', 'guess < secret']),
    loose: swap(s.answer, ['elif', 'if']),
  },
  again: {
    stuck: swap(s.again, ['    guess = int(input())\n', ''], ['found = False\n', 'guess = int(input())\nfound = False\n']),
    silent: swap(s.again, ['        print(f"{guess}: correct")\n', '']),
    'goes-on': swap(s.again, ['secret = int(input())\n', 'import sys\n\nsecret = int(input())\n'], ['while not found:\n    guess = int(input())\n', 'for line in sys.stdin:\n    guess = int(line)\n']),
  },
  seven: {
    six: swap(s.seven, ['used < 7', 'used < 6']),
    eight: swap(s.seven, ['used < 7', 'used < 8']),
    late: swap(s.seven, ['if found:', 'if used < 7:']),
    'one-tries': swap(s.seven, ['"try" if used == 1 else "tries"', '"tries"']),
  },
  close: {
    long: swap(s.close, ['min(abs(guess - secret), 20)', 'abs(guess - secret)']),
    'one-side': swap(s.close, ['abs(guess - secret)', 'guess - secret']),
  },
  parking: {
    'no-top': swap(s.parking, ['    if price > 100:\n        price = 100\n', '']),
    'all-hours': swap(s.parking, ['(h - 2) * 10', 'h * 10']),
  },
  board: {
    stripes: swap(s.board, ['(row + col)', 'col']),
    inverted: swap(s.board, ['% 2 == 0', '% 2 == 1']),
  },
}
export default slips
