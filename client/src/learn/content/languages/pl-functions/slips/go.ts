import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
package main

import "fmt"

func cube(n int) int {
	return n * n
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(cube(n))
}
`,
    'times-three': prog`
package main

import "fmt"

func cube(n int) int {
	return n * 3
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(cube(n))
}
`,
  },
  order: {
    'as-given': prog`
package main

import "fmt"

func order(a, b int) (int, int) {
	// give back the smaller, then the larger
	return a, b
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	low, high := order(a, b)
	fmt.Println(low, high)
}
`,
    'always-swaps': prog`
package main

import "fmt"

func order(a, b int) (int, int) {
	// give back the smaller, then the larger
	return b, a
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	low, high := order(a, b)
	fmt.Println(low, high)
}
`,
    sign: swap(solutions.order, ['a < b', 'a * a < b * b']),
  },
  four: {
    'first-two': prog`
package main

import "fmt"

func max2(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func max4(a, b, c, d int) int {
	// only call max2 in here
	return max2(a, b)
}

func main() {
	var a, b, c, d int
	fmt.Scan(&a, &b, &c, &d)
	fmt.Println(max4(a, b, c, d))
}
`,
    'first-three': prog`
package main

import "fmt"

func max2(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func max4(a, b, c, d int) int {
		return max2(max2(a, b), c)
}

func main() {
	var a, b, c, d int
	fmt.Scan(&a, &b, &c, &d)
	fmt.Println(max4(a, b, c, d))
}
`,
    'last-two': swap(solutions.four, ['max2(max2(a, b), max2(c, d))', 'max2(c, d)']),
  },
  area: {
    side: prog`
package main

import "fmt"

func areaRect(w, h int) int {
	return w * h
}

func areaSquare(side int) int {
	return side
}

func main() {
	var w, h int
	count, _ := fmt.Scan(&w, &h)
	if count == 2 {
		fmt.Println(areaRect(w, h))
	} else {
		fmt.Println(areaSquare(w))
	}
}
`,
    around: prog`
package main

import "fmt"

func areaRect(w, h int) int {
	return w * h
}

func areaSquare(side int) int {
	return 4 * side
}

func main() {
	var w, h int
	count, _ := fmt.Scan(&w, &h)
	if count == 2 {
		fmt.Println(areaRect(w, h))
	} else {
		fmt.Println(areaSquare(w))
	}
}
`,
    twice: swap(solutions.area, ['areaRect(side, side)', '2 * side']),
  },
  total: {
    rupees: prog`
package main

import "fmt"

func totalWith(price, percent int) int {
	return price + percent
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
    'tax-only': prog`
package main

import "fmt"

func totalWith(price, percent int) int {
	return price*percent/100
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
    early: swap(solutions.total, ['price*percent/100', 'price/100*percent']),
  },
}
export default slips
