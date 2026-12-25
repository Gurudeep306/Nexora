import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
package main

import "fmt"

func joined(a, b []int) []int {
	fresh := make([]int, len(a)+len(b))
	for i, x := range a {
		fresh[i] = x
	}
	for i, x := range b {
		fresh[len(a)+i] = x
	}
	return fresh
}

func show(xs []int) {
	for _, x := range xs {
		fmt.Print(x, " ")
	}
	fmt.Println()
}

func main() {
	// This part reads the two lists.
	var n, m int
	fmt.Scan(&n, &m)
	a, b := make([]int, n), make([]int, m)
	for i := range a {
		fmt.Scan(&a[i])
	}
	for i := range b {
		fmt.Scan(&b[i])
	}

	fresh := joined(a, b)
	show(a)
	show(b)
	show(fresh)
}
`,
  photos: prog`
package main

import "fmt"

func main() {
	boxes := []int{0, 0, 0}
	photos := [][]int{}

	// This part reads one box after the other.
	for box := 0; ; {
		if _, err := fmt.Scan(&box); err != nil {
			break
		}
		boxes[box-1]++
		photo := make([]int, 3)
		copy(photo, boxes)
		photos = append(photos, photo)
	}

	for _, photo := range photos {
		fmt.Println(photo[0], photo[1], photo[2])
	}
}
`,
  highest: prog`
package main

import (
	"fmt"
	"slices"
	"strings"
)

func main() {
	// This part reads the log.
	log := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		log = append(log, word)
	}

	best := []string{}
	stack := []string{}
	for _, word := range log {
		if word == "-" {
			stack = stack[:len(stack)-1]
		} else {
			stack = append(stack, word)
			if len(stack) > len(best) {
				best = slices.Clone(stack)
			}
		}
	}
	fmt.Println(strings.Join(best, " "))
}
`,
  named: prog`
package main

import "fmt"

func main() {
	holds := map[string]int{} // name -> number of its block

	made := 0
	// This part reads line by line: x is the name to change, y is new, none or a name.
	for x, y := "", ""; ; {
		if _, err := fmt.Scan(&x, &y); err != nil {
			break
		}
		switch y {
		case "new":
			made++
			holds[x] = made
		case "none":
			holds[x] = 0
		default:
			holds[x] = holds[y]
		}
	}

	alive := map[int]bool{}
	for _, block := range holds {
		if block != 0 {
			alive[block] = true
		}
	}
	fmt.Println(len(alive))
}
`,
}
export default solutions
