import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const sum = prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	total := 0
	for i := 0; i < n; i++ {
		var item string
		var pieces, price int
		fmt.Scan(&item, &pieces, &price)
		money := pieces * price
		total += money
	}
	fmt.Printf("%d sales, %d rupees\n", n, total)
}
`
const biggest = more(
  swap(sum, ['	total := 0\n', '	total := 0\n	best := 0\n	bestItem := ""\n'], ['		total += money\n', `		total += money
		if money > best {
			best = money
			bestItem = item
		}
`]),
  String.raw`	fmt.Printf("Biggest: %s, %d\n", bestItem, best)
`,
)
const items = more(
  swap(biggest, ['	bestItem := ""\n', '	bestItem := ""\n	sold := map[string]int{}\n	names := []string{}\n'], ['		total += money\n', `		total += money
		if _, known := sold[item]; !known {
			names = append(names, item)
		}
		sold[item] += money
`]),
  `	for _, name := range names {
		fmt.Println(name, sold[name])
	}
`,
)
const top = more(
  swap(items, ['import "fmt"\n', 'import (\n	"fmt"\n	"slices"\n)\n']),
  String.raw`
	slices.SortStableFunc(names, func(a, b string) int { return sold[b] - sold[a] })
	for i := 0; i < len(names) && i < 3; i++ {
		fmt.Printf("%d. %s %d\n", i+1, names[i], sold[names[i]])
	}
`,
)

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	var rows, k int
	fmt.Scan(&rows, &k)

	for r := 1; r <= rows; r++ {
		var row string
		fmt.Scan(&row)
		if strings.Contains(row, strings.Repeat(".", k)) {
			fmt.Println(r)
			return
		}
	}
	fmt.Println("none")
}
`,
  both: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"slices"
	"strings"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	first := strings.Fields(in.Text())
	in.Scan()
	second := strings.Fields(in.Text())

	slices.Sort(first)
	done := map[string]bool{}
	for _, thing := range first {
		if !done[thing] && slices.Contains(second, thing) {
			fmt.Println(thing)
		}
		done[thing] = true
	}
}
`,
}
export default solutions
