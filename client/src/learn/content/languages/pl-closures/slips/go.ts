import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  times: {
    once: prog`
package main

import "fmt"

func addThree(n int) int { return n + 3 }

func applyTimes(f func(int) int, n, x int) int {
	if n > 0 {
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
    'one-more': prog`
package main

import "fmt"

func addThree(n int) int { return n + 3 }

func applyTimes(f func(int) int, n, x int) int {
	for range n + 1 {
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
  },
  big: {
    zero: prog`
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
	fmt.Println(countIf(xs, func(k int) bool { return k > 0 }))
}
`,
    'ten-too': prog`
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
	fmt.Println(countIf(xs, func(k int) bool { return k >= 10 }))
}
`,
  },
  running: {
    echo: prog`
package main

import "fmt"

func makeTotal() func(int) int {
	sum := 0
	return func(x int) int {
		return sum + x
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
    behind: prog`
package main

import "fmt"

func makeTotal() func(int) int {
	sum := 0
	return func(x int) int {
		was := sum
		sum += x
		return was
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
  },
  table: {
    after: prog`
package main

import "fmt"

func main() {
	var x, k int
	fmt.Scan(&x)
	all := []func(int) int{}
	for k = 1; k <= 3; k++ {
		all = append(all, func(n int) int { return n * k })
	}
	for _, times := range all {
		fmt.Println(times(x))
	}
}
`,
    'from-zero': prog`
package main

import "fmt"

func main() {
	var x int
	fmt.Scan(&x)
	all := []func(int) int{}
	for k := 0; k < 3; k++ {
		all = append(all, func(n int) int { return n * k })
	}
	for _, times := range all {
		fmt.Println(times(x))
	}
}
`,
  },
  evens: {
    all: prog`
package main

import "fmt"

func main() {
	total, x := 0, 0
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		total += x * x
	}
	fmt.Println(total)
}
`,
    plain: prog`
package main

import "fmt"

func main() {
	total, x := 0, 0
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		if x%2 == 0 {
			total += x
		}
	}
	fmt.Println(total)
}
`,
  },
}
export default slips
