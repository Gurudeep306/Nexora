import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/go'

/** Each note that fits is taken, in the order they come. */
const rush = prog`
package main

import "fmt"

func canPay(notes []int, i int, price int) bool {
	if price == 0 {
		return true
	}
	if i == len(notes) {
		return false
	}
	if notes[i] <= price {
		return canPay(notes, i+1, price-notes[i])
	}
	return canPay(notes, i+1, price)
}

func main() {
	// This part reads price and notes.
	var price int
	fmt.Scan(&price)
	notes := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		notes = append(notes, x)
	}

	paid := canPay(notes, 0, price)
	if paid {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['\t\treturn 0', '\t\treturn 1']),
    'odd-one': swap(s.rounds, ['\treturn 1 + rounds((n+1)/2)', '\treturn 1 + rounds(n/2)']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['\tdraw(n - 1)\n\tfmt.Print(")")', '\tdraw(n - 1)']),
    'side-by-side': swap(s.brackets, ['\tdraw(n - 1)\n\tfmt.Print(")")', '\tfmt.Print(")")\n\tdraw(n - 1)']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' && same(word[1:last])', '']),
    turned: swap(s.mirror, ['if same', 'if !same']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['\tif price == 0 {\n\t\treturn true\n\t}\n\tif i == len(notes) || price < 0 {', '\tif price <= 0 {\n\t\treturn true\n\t}\n\tif i == len(notes) {']),
    'small-first': swap(rush, ['\tpaid := canPay(notes, 0, price)', '\tslices.Sort(notes)\n\tpaid := canPay(notes, 0, price)'], ['import "fmt"', 'import (\n\t"fmt"\n\t"slices"\n)']),
    neighbours: swap(s['exact-change'], ['\tif price == 0 {\n\t\treturn true\n\t}\n\tif i == len(notes) || price < 0 {\n\t\treturn false\n\t}\n\treturn canPay(notes, i+1, price-notes[i]) || canPay(notes, i+1, price)', '\tfor from := i; from < len(notes); from++ {\n\t\tsum := 0\n\t\tfor k := from; k < len(notes); k++ {\n\t\t\tsum += notes[k]\n\t\t\tif sum == price {\n\t\t\t\treturn true\n\t\t\t}\n\t\t}\n\t}\n\treturn false']),
  },
}
export default slips
