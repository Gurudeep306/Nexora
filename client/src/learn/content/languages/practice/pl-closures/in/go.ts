import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'two-ways': {
      starter: prog`
package main

import "fmt"

func showAll(xs []int, f func(int) int) {
	// your code here
}

func main() {
	// This part reads xs.
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	showAll(xs, func(n int) int { return n * 2 })
	// and once more, with a function that squares
}
`,
      idiom: 'Go has no ready-made `map` over a list. A plain loop like yours is normal there.',
    },
    'two-counters': {
      starter: prog`
package main

import "fmt"

func makeCounter() func() int {
	last := 0
	return func() int {
		last++
		return last
	}
}

func main() {
	// This part reads people.
	people := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		people = append(people, x)
	}

	one := makeCounter()
	for range people {
		// everybody asks the same counter
		fmt.Println(one())
	}
}
`,
      idiom: 'Go moves `last` to the heap by itself, because the function that is handed back still needs it.',
    },
    'first-above': {
      starter: prog`
package main

import "fmt"

func findFirst(xs []int, test func(int) bool) {
	// your code here
	fmt.Println("none")
}

func main() {
	// This part reads limit and xs.
	var limit int
	fmt.Scan(&limit)
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	findFirst(xs, func(x int) bool { return true }) // not always
}
`,
      idiom: 'The library has it: `slices.IndexFunc(xs, test)` gives the position, or -1.',
    },
    recipe: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads x and steps.
	var x int
	fmt.Scan(&x)
	steps := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		steps = append(steps, x)
	}

	// your code here: []func(int) int{} is an empty list of functions
	fmt.Println(x, steps)
}
`,
      idiom: 'Web servers in Go are built this way: a list of functions that a request passes through.',
    },
  },
}
export default pack
