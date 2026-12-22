import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
package main

import "fmt"

func grow(n int) int {
	return n + 10
}

func main() {
	var x int
	fmt.Scan(&x)
	x = grow(x)
	x = grow(x)
	x = grow(x)
	fmt.Println(x)
}
`,
  swap: prog`
package main

import "fmt"

func swap(p, q *int) {
	old := *p
	*p = *q
	*q = old
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	swap(&a, &b)
	fmt.Println(a, b)
}
`,
  raise: prog`
package main

import "fmt"

func raiseAll(xs []int, k int) {
	for i := range xs {
		xs[i] += k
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
  middle: prog`
package main

import (
	"fmt"
	"slices"
	"strings"
)

func middle(xs []int) int {
	own := slices.Clone(xs)
	slices.Sort(own)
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
  cheer: prog`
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
		word = shout(word)
	}
	fmt.Println(word)
}
`,
}
export default solutions
