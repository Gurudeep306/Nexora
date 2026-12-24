import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['n * n', 'n * 2']),
    plain: swap(s['two-ways'], ['f(x)', 'x']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['two()', 'one()'], ['two := makeCounter()\n', '']),
    fresh: prog`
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

	for range people {
		draw := makeCounter()
		fmt.Println(draw())
	}
}
`,
  },
  'first-above': {
    last: prog`
package main

import "fmt"

func findFirst(xs []int, test func(int) bool) {
	found := -1
	for i, x := range xs {
		if test(x) {
			found = i
		}
	}
	if found >= 0 {
		fmt.Println(xs[found])
	} else {
		fmt.Println("none")
	}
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
    equal: swap(s['first-above'], ['x > limit', 'x >= limit']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = f(x)', 'result = f(x)'], ['recipe := []func(int) int{}', 'recipe := []func(int) int{}\n\tresult := x'], ['Println(x)', 'Println(result)']),
    backwards: swap(s.recipe, ['for _, f := range recipe {\n\t\tx = f(x)\n\t}', 'for i := len(recipe) - 1; i >= 0; i-- {\n\t\tx = recipe[i](x)\n\t}']),
  },
}
export default slips
