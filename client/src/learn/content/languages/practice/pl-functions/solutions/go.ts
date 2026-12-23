import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
package main

import "fmt"

func clamp(x, low, high int) int {
	if x < low {
		return low
	}
	if x > high {
		return high
	}
	return x
}

func main() {
	// This part reads x, low and high.
	var x, low, high int
	fmt.Scan(&x, &low, &high)

	fmt.Println(clamp(x, low, high))
}
`,
  milestones: prog`
package main

import "fmt"

func distance(x, y int) int {
	if x > y {
		return x - y
	}
	return y - x
}

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	fmt.Println(distance(a, b) + distance(b, c))
}
`,
  primes: prog`
package main

import "fmt"

func isPrime(k int) bool {
	if k < 2 {
		return false
	}
	for d := 2; d < k; d++ {
		if k%d == 0 {
			return false
		}
	}
	return true
}

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	count := 0
	for k := 1; k <= n; k++ {
		if isPrime(k) {
			count++
		}
	}
	fmt.Println(count)
}
`,
  'day-number': prog`
package main

import "fmt"

func isLeap(year int) bool {
	return (year%4 == 0 && year%100 != 0) || year%400 == 0
}

func daysIn(month, year int) int {
	if month == 2 {
		if isLeap(year) {
			return 29
		}
		return 28
	}
	if month == 4 || month == 6 || month == 9 || month == 11 {
		return 30
	}
	return 31
}

func main() {
	// This part reads day, month and year.
	var day, month, year int
	fmt.Scan(&day, &month, &year)

	total := day
	for m := 1; m < month; m++ {
		total += daysIn(m, year)
	}
	fmt.Println(total)
}
`,
}
export default solutions
