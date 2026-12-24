import { goImports } from '../../gotrack'
import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  prices: {
    'zero-is-missing': swap(right.prices, ['if p, ok := price[want]; ok', 'if p := price[want]; p != 0']),
    'no-question': swap(right.prices, [`		if p, ok := price[want]; ok {
			fmt.Println(p)
		} else {
			fmt.Println("not sold")
		}
`, '		fmt.Println(price[want])\n']),
  },
  'by-length': {
    'only-last': swap(right['by-length'], ['append(groups[len(w)], w)', '[]string{w}']),
    'all-lengths': swap(right['by-length'], ['		if g, ok := groups[n]; ok {\n			fmt.Println(n, g)\n		}\n', '		fmt.Println(n, groups[n])\n']),
  },
  totals: {
    'last-points': swap(right.totals, ['total[name] += points', 'total[name] = points']),
    'as-they-came': swap(right.totals, goImports(['slices'], []), ['	name, points := "", 0\n', '	name, points := "", 0\n	names := []string{}\n'], ['		total[name] += points\n	}\n	names := []string{}\n	for n := range total {\n		names = append(names, n)\n	}\n	slices.Sort(names)\n', '		if _, ok := total[name]; !ok {\n			names = append(names, name)\n		}\n		total[name] += points\n	}\n']),
  },
  accounts: {
    'not-back': swap(right.accounts, ['		accounts[name] = a\n', '']),
    fresh: swap(right.accounts, ['		a := accounts[name]\n		a.balance += amount', '		a := account{}\n		a.balance += amount']),
  },
}
export default slips
