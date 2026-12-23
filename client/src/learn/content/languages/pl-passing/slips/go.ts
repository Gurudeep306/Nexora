import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
package main

import "fmt"

func grow(n int) int {
	return n + 10
}

func main() {
	var x int
	fmt.Scan(&x)
	grow(x)
	grow(x)
	grow(x)
	fmt.Println(x)
}
`,
    once: prog`
package main

import "fmt"

func grow(n int) int {
	return n + 10
}

func main() {
	var x int
	fmt.Scan(&x)
	x = grow(x)
	grow(x)
	grow(x)
	fmt.Println(x)
}
`,
    twice: swap(solutions.thrice, ['	x = grow(x)\n	x = grow(x)\n	x = grow(x)', '	x = grow(x)\n	x = grow(x)']),
  },
  swap: {
    'second-twice': prog`
package main

import "fmt"

func swap(p, q *int) {
	*p = *q
	*q = *p
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	swap(&a, &b)
	fmt.Println(a, b)
}
`,
    'first-twice': prog`
package main

import "fmt"

func swap(p, q *int) {
	*q = *p
	*p = *q
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	swap(&a, &b)
	fmt.Println(a, b)
}
`,
    unchanged: swap(solutions.swap, ['p, q *int', 'p, q int'], ['old := *p', 'old := p'], ['*p = *q', 'p = q'], ['*q = old', 'q = old'], ['swap(&a, &b)', 'swap(a, b)']),
  },
  raise: {
    copies: prog`
package main

import "fmt"

func raiseAll(xs []int, k int) {
	for _, x := range xs {
		x += k
		_ = x // Go wants x to be used
	}
}

func main() {
	var k, x int
	fmt.Scan(&k)
	xs := []int{}
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	raiseAll(xs, k)
	for i, x := range xs {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(x)
	}
	fmt.Println()
}
`,
    sets: prog`
package main

import "fmt"

func raiseAll(xs []int, k int) {
	for i := range xs {
		xs[i] = k
	}
}

func main() {
	var k, x int
	fmt.Scan(&k)
	xs := []int{}
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	raiseAll(xs, k)
	for i, x := range xs {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(x)
	}
	fmt.Println()
}
`,
    'not-last': swap(solutions.raise, ['for i := range xs {\n		xs[i]', 'for i := range len(xs) - 1 {\n		xs[i]']),
  },
  middle: {
    sorted: prog`
package main

import (
	"fmt"
	"slices"
	"strings"
)

func middle(xs []int) int {
	slices.Sort(xs)
	return xs[len(xs)/2]
}

func main() {
	xs := []int{}
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	fmt.Println(middle(xs))
	fmt.Println(strings.Trim(fmt.Sprint(xs), "[]"))
}
`,
    unsorted: prog`
package main

import (
	"fmt"
	"slices"
	"strings"
)

func middle(xs []int) int {
	own := slices.Clone(xs)
	return own[len(own)/2]
}

func main() {
	xs := []int{}
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	fmt.Println(middle(xs))
	fmt.Println(strings.Trim(fmt.Sprint(xs), "[]"))
}
`,
  },
  cheer: {
    same: prog`
package main

import "fmt"

func shout(s string) string {
	return s + "!"
}

func main() {
	var word string
	var n int
	fmt.Scan(&word, &n)
	for range n {
		shout(word)
	}
	fmt.Println(word)
}
`,
    one: prog`
package main

import "fmt"

func shout(s string) string {
	return s + "!"
}

func main() {
	var word string
	var n int
	fmt.Scan(&word, &n)
	word = shout(word)
	fmt.Println(word)
}
`,
    'one-more': swap(solutions.cheer, ['range n', 'range n + 1']),
  },
}
export default slips
