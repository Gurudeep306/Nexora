import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    weeks: {
      starter: prog`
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
			days = 0
		}
	}
	if days > 0 {
		fmt.Println(total)
	}
}
`,
      idiom: '`%+v` and a name in front keep print lines readable: `fmt.Println("days", days, "total", total)`.',
    },
    order: {
      starter: prog`
package main

import "fmt"

func inOrder(xs []int) bool {
	ok := true
	for i := 1; i < len(xs); i++ {
		ok = xs[i] >= xs[i-1]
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
      idiom: 'The library has this one: `slices.IsSorted(row)`.',
    },
    votes: {
      starter: prog`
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
		}
	}
	fmt.Println(best, counts[best])
}
`,
      idiom: "With `counts[name] > counts[best]` you don't need `most` at all: one thing less that can be forgotten.",
    },
    middle: {
      starter: prog`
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
		return b
	case c <= a && a <= b:
		return a
	default:
		return c
	}
}

func main() {
	var a, b, c int
	fmt.Scan(&a, &b, &c)
	fmt.Println(middle(a, b, c))
}
`,
      idiom: 'No branches at all: `max(min(a, b), min(max(a, b), c))`.',
    },
  },
}
export default pack
