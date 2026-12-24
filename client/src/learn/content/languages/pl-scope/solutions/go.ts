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
  marks: prog`
package main

import "fmt"

func main() {
	var pupils int
	fmt.Scan(&pupils)
	for p := 0; p < pupils; p++ {
		sum := 0
		for k := 0; k < 3; k++ {
			var mark int
			fmt.Scan(&mark)
			sum += mark
		}
		fmt.Println(sum)
	}
}
`,
  limit: prog`
package main

import "fmt"

var limit = 50

func above(speed, allowed int) int {
	return max(speed-allowed, 0)
}

func main() {
	var speed, school int
	fmt.Scan(&speed, &school)
	if school == 1 {
		limit := 30
		fmt.Println(above(speed, limit))
	} else {
		fmt.Println(above(speed, limit))
	}
	fmt.Println(limit)
}
`,
}
export default solutions
