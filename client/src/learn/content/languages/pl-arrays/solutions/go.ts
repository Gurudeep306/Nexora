import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	for i := len(xs) - 1; i >= 0; i-- {
		fmt.Println(xs[i])
	}
}
`,
  lookup: prog`
package main

import "fmt"

func main() {
	var i int
	fmt.Scan(&i)
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	if i >= 0 && i < len(xs) {
		fmt.Println(xs[i])
	} else {
		fmt.Println("none")
	}
}
`,
  undo: prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	kept := []int{}
	for _, x := range xs {
		if x != 0 {
			kept = append(kept, x)
		} else if len(kept) > 0 {
			kept = kept[:len(kept)-1]
		}
	}
	for _, x := range kept {
		fmt.Println(x)
	}
}
`,
  room: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	capacity := 4
	for capacity < n {
		capacity *= 2
	}
	fmt.Println(capacity)
}
`,
}
export default solutions
