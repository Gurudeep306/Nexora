import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const READ = '		var guess int\n		fmt.Scan(&guess)\n'
const slips: PackSlips = {
  answer: {
    flipped: swap(s.answer, ['guess > secret', 'guess # secret'], ['guess < secret', 'guess > secret'], ['guess # secret', 'guess < secret']),
    loose: swap(s.answer, ['} else if', '}\n	if']),
  },
  again: {
    stuck: swap(s.again, [READ, ''], ['	found := false\n', READ.replace(/^\t/gm, '') + '	found := false\n']),
    silent: swap(s.again, [String.raw`			fmt.Printf("%d: correct\n", guess)` + '\n', '']),
    'goes-on': swap(s.again, ['	found := false\n	for !found {', '	for {'], ['		fmt.Scan(&guess)\n', '		if _, err := fmt.Scan(&guess); err != nil {\n			break\n		}\n'], ['			found = true\n', '']),
  },
  seven: {
    six: swap(s.seven, ['used < 7', 'used < 6']),
    eight: swap(s.seven, ['used < 7', 'used < 8']),
    late: swap(s.seven, ['if found {', 'if used < 7 {']),
    'one-tries': swap(s.seven, ['		if used == 1 {\n			word = "try"\n		}\n', '']),
  },
  close: {
    long: swap(s.close, [' && i < 20', '']),
    'one-side': swap(s.close, ['		if away < 0 {\n			away = -away\n		}\n', '']),
  },
  parking: {
    'no-top': swap(s.parking, ['		if price > 100 {\n			price = 100\n		}\n', '']),
    'all-hours': swap(s.parking, ['(hours - 2) * 10', 'hours * 10']),
  },
  board: {
    stripes: swap(s.board, ['(row+col)%2', 'col%2']),
    inverted: swap(s.board, ['%2 == 0', '%2 == 1']),
  },
}
export default slips
