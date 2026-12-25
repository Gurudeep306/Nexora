import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
package main

import "fmt"

func showAll(xs []int, f func(int) int) {
	for _, x := range xs {
		fmt.Println(f(x))
	}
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
	showAll(xs, func(n int) int { return n * n })
}
`,
  'two-counters': prog`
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
	two := makeCounter()
	for _, person := range people {
		if person == 1 {
			fmt.Println(one())
		} else {
			fmt.Println(two())
		}
	}
}
`,
  'first-above': prog`
package main

import "fmt"

func findFirst(xs []int, test func(int) bool) {
	for _, x := range xs {
		if test(x) {
			fmt.Println(x)
			return
		}
	}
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

	findFirst(xs, func(x int) bool { return x > limit })
}
`,
  recipe: prog`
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

	recipe := []func(int) int{}
	for _, step := range steps {
		if step == 1 {
			recipe = append(recipe, func(n int) int { return n + 3 })
		} else if step == 2 {
			recipe = append(recipe, func(n int) int { return n * 2 })
		} else {
			recipe = append(recipe, func(n int) int { return n * n })
		}
	}
	for _, f := range recipe {
		x = f(x)
	}
	fmt.Println(x)
}
`,
}
export default solutions
