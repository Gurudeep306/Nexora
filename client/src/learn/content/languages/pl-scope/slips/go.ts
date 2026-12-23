import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
package main

import "fmt"

func main() {
	var pupils int
	fmt.Scan(&pupils)
	sum := 0
	for p := 0; p < pupils; p++ {
		for k := 0; k < 3; k++ {
			var mark int
			fmt.Scan(&mark)
			sum += mark
		}
		fmt.Println(sum)
	}
}
`,
    last: prog`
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
			sum = mark
		}
		fmt.Println(sum)
	}
}
`,
    grand: swap(solutions.marks, ['	for p := 0', '	sum := 0\n	for p := 0'], ['		sum := 0\n', ''], ['		fmt.Println(sum)\n	}\n', '	}\n	fmt.Println(sum)\n']),
    'each-mark': swap(solutions.marks, ['			sum += mark\n		}\n		fmt.Println(sum)\n', '			sum += mark\n			fmt.Println(sum)\n		}\n']),
  },
  add: {
    last: prog`
package main

import "fmt"

var total = 0

func add(n int) {
	// make the shared total grow by n
	total = n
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
    counts: prog`
package main

import "fmt"

var total = 0

func add(n int) {
	total += 1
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
  },
  best: {
    zero: prog`
package main

import "fmt"

func main() {
	best := 0
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		best := 0
		if n > best {
			best = n
		}
	}
	fmt.Println(best)
}
`,
    last: prog`
package main

import "fmt"

func main() {
	best := 0
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		best = n
	}
	fmt.Println(best)
}
`,
    'each-time': swap(solutions.best, ['			best = n\n		}\n', '			best = n\n		}\n		fmt.Println(best)\n'], ['	}\n	fmt.Println(best)\n', '	}\n']),
  },
  highest: {
    own: prog`
package main

import "fmt"

func highest(n int) int {
	// hand back the largest n of all calls so far
	return n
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
    late: prog`
package main

import "fmt"

var top = 0

func highest(n int) int {
	before := top
	if n > top {
		top = n
	}
	return before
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
    stuck: swap(solutions.highest, ['n > top', 'n < top']),
    adds: swap(solutions.highest, ['if n > top {\n		top = n\n	}', 'top += n']),
  },
  limit: {
    fifty: prog`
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
		// in this room the limit is 30
		fmt.Println(above(speed, limit))
	} else {
		fmt.Println(above(speed, limit))
	}
	fmt.Println(limit)
}
`,
    everywhere: prog`
package main

import "fmt"

var limit = 30

func above(speed, allowed int) int {
	return max(speed-allowed, 0)
}

func main() {
	var speed, school int
	fmt.Scan(&speed, &school)
	if school == 1 {
		fmt.Println(above(speed, limit))
	} else {
		fmt.Println(above(speed, limit))
	}
	fmt.Println(limit)
}
`,
    leaks: swap(solutions.limit, ['limit := 30', 'limit = 30']),
  },
}
export default slips
