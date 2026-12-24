import { GO_WORDS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/go'

const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const HERE = '\t\t// your code here\n'

const solutions: PackSolutions = {
  prices: swap(starter('prices'), [HERE, `		if p, ok := price[want]; ok {
			fmt.Println(p)
		} else {
			fmt.Println("not sold")
		}
`]),
  'by-length': goMain([], `${GO_WORDS}	groups := map[int][]string{}
	for _, w := range ws {
		groups[len(w)] = append(groups[len(w)], w)
	}
	for n := 1; n <= 9; n++ {
		if g, ok := groups[n]; ok {
			fmt.Println(n, g)
		}
	}
`),
  totals: goMain(['slices'], `	total := map[string]int{}
	name, points := "", 0
	for {
		if _, err := fmt.Scan(&name, &points); err != nil {
			break
		}
		total[name] += points
	}
	names := []string{}
	for n := range total {
		names = append(names, n)
	}
	slices.Sort(names)
	for _, n := range names {
		fmt.Println(n, total[n])
	}
`),
  accounts: swap(starter('accounts'), [HERE, `		a := accounts[name]
		a.balance += amount
		a.moves++
		accounts[name] = a
`]),
}
export default solutions
