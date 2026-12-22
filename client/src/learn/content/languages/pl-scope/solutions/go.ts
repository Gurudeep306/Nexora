import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
package main

import "fmt"

var total = 0

func add(n int) {
	total += n
}

func main() {
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		add(n)
	}
	fmt.Println(total)
}
`,
  best: prog`
package main

import "fmt"

func main() {
	best := 0
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		if n > best {
			best = n
		}
	}
	fmt.Println(best)
}
`,
  highest: prog`
package main

import "fmt"

var top = 0

func highest(n int) int {
	if n > top {
		top = n
	}
	return top
}

func main() {
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		fmt.Println(highest(n))
	}
}
`,
}
export default solutions
