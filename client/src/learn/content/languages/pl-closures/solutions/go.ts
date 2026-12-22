import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
package main

import "fmt"

func addThree(n int) int { return n + 3 }

func applyTimes(f func(int) int, n, x int) int {
	for range n {
		x = f(x)
	}
	return x
}

func main() {
	var n, x int
	fmt.Scan(&n, &x)
	fmt.Println(applyTimes(addThree, n, x))
}
`,
  big: prog`
package main

import "fmt"

func countIf(xs []int, test func(int) bool) int {
	count := 0
	for _, x := range xs {
		if test(x) {
			count++
		}
	}
	return count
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
	fmt.Println(countIf(xs, func(k int) bool { return k > 10 }))
}
`,
  running: prog`
package main

import "fmt"

func makeTotal() func(int) int {
	sum := 0
	return func(x int) int {
		sum += x
		return sum
	}
}

func main() {
	add := makeTotal()
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		fmt.Println(add(x))
	}
}
`,
  table: prog`
package main

import "fmt"

func main() {
	var x int
	fmt.Scan(&x)
	all := []func(int) int{}
	for k := 1; k <= 3; k++ {
		all = append(all, func(n int) int { return n * k })
	}
	for _, times := range all {
		fmt.Println(times(x))
	}
}
`,
  evens: prog`
package main

import "fmt"

func main() {
	total, x := 0, 0
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		if x%2 == 0 {
			total += x * x
		}
	}
	fmt.Println(total)
}
`,
}
export default solutions
