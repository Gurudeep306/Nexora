import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
package main

import "fmt"

func main() {
	total, days := 0, 0
	for steps := 0; ; {
		if _, err := fmt.Scan(&steps); err != nil {
			break
		}
		total += steps
		days++
		if days == 7 {
			fmt.Println(total)
			total = 0
			days = 0
		}
	}
	if days > 0 {
		fmt.Println(total)
	}
}
`,
  order: prog`
package main

import "fmt"

func inOrder(xs []int) bool {
	ok := true
	for i := 1; i < len(xs); i++ {
		if xs[i] < xs[i-1] {
			ok = false
		}
	}
	return ok
}

func main() {
	row := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		row = append(row, x)
	}
	if inOrder(row) {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  votes: prog`
package main

import "fmt"

func main() {
	names := []string{} // in the order of their first vote
	counts := map[string]int{}
	for vote := ""; ; {
		if _, err := fmt.Scan(&vote); err != nil {
			break
		}
		if counts[vote] == 0 {
			names = append(names, vote)
		}
		counts[vote]++
	}

	best := ""
	most := 0
	for _, name := range names {
		if counts[name] > most {
			best = name
			most = counts[name]
		}
	}
	fmt.Println(best, counts[best])
}
`,
  middle: prog`
package main

import "fmt"

func middle(a, b, c int) int {
	switch {
	case a <= b && b <= c:
		return b
	case a <= c && c <= b:
		return c
	case b <= a && a <= c:
		return a
	case b <= c && c <= a:
		return c
	case c <= a && a <= b:
		return a
	default:
		return b
	}
}

func main() {
	var a, b, c int
	fmt.Scan(&a, &b, &c)
	fmt.Println(middle(a, b, c))
}
`,
}
export default solutions
