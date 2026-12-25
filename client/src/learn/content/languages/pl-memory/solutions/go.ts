import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  digits: prog`
package main

import "fmt"

func digitSum(n int) int {
	total := 0
	for n > 0 {
		total += n % 10
		n /= 10
	}
	return total
}

func main() {
	var count, n int
	fmt.Scan(&count)
	for i := 0; i < count; i++ {
		fmt.Scan(&n)
		fmt.Println(digitSum(n))
	}
}
`,
  remember: prog`
package main

import "fmt"

var held [][]int

func remember(number int) {
	page := make([]int, 1000)
	page[0] = number
	held = append(held, page)
	if len(held) > 3 {
		held[0] = nil
		held = held[1:]
	}
}

func main() {
	var n, number int
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		fmt.Scan(&number)
		remember(number)
	}
	for _, page := range held {
		fmt.Print(page[0], " ")
	}
	fmt.Println()
}
`,
  countdown: prog`
package main

import "fmt"

func countdown(n int) []int {
	xs := make([]int, n)
	for i := range xs {
		xs[i] = n - i
	}
	return xs
}

func main() {
	var n int
	fmt.Scan(&n)
	for _, x := range countdown(n) {
		fmt.Print(x, " ")
	}
	fmt.Println()
}
`,
  raised: prog`
package main

import "fmt"

func raised(marks []int) []int {
	fresh := make([]int, len(marks))
	for i, m := range marks {
		fresh[i] = m + 10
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
	var n int
	fmt.Scan(&n)
	marks := make([]int, n)
	for i := range marks {
		fmt.Scan(&marks[i])
	}
	fresh := raised(marks)
	show(marks)
	show(fresh)
}
`,
  fits: prog`
package main

import "fmt"

func main() {
	var stack, frame, calls int
	fmt.Scan(&stack, &frame, &calls)
	fit := stack / frame
	fmt.Println(fit)
	if calls <= fit {
		fmt.Println("fits")
	} else {
		fmt.Println("too deep")
	}
}
`,
}
export default solutions
