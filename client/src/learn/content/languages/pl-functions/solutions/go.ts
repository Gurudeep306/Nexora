import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
package main

import "fmt"

func cube(n int) int {
	return n * n * n
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(cube(n))
}
`,
  order: prog`
package main

import "fmt"

func order(a, b int) (int, int) {
	if a < b {
		return a, b
	}
	return b, a
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	low, high := order(a, b)
	fmt.Println(low, high)
}
`,
  total: prog`
package main

import "fmt"

func totalWith(price, percent int) int {
	return price + price*percent/100
}

func total(price int) int {
	return totalWith(price, 18)
}

func main() {
	var price, percent int
	count, _ := fmt.Scan(&price, &percent)
	if count == 2 {
		fmt.Println(totalWith(price, percent))
	} else {
		fmt.Println(total(price))
	}
}
`,
}
export default solutions
