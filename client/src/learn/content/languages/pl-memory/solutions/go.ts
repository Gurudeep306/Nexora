import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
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
  total: prog`
package main

import "fmt"

func total(n int) int {
	sum := 0
	for i := 1; i <= n; i++ {
		sum += i
	}
	return sum
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(total(n))
}
`,
}
export default solutions
