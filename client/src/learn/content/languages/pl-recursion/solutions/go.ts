import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  power: prog`
package main

import "fmt"

func power(b, e int) int {
	if e == 0 {
		return 1
	}
	return b * power(b, e - 1)
}

func main() {
	var b, e int
	fmt.Scan(&b, &e)
	fmt.Println(power(b, e))
}
`,
  digits: prog`
package main

import "fmt"

func digits(n int) int {
	if n < 10 {
		return 1
	}
	return 1 + digits(n / 10)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(digits(n))
}
`,
  there: prog`
package main

import "fmt"

func thereAndBack(n int) {
	fmt.Println(n)
	if n == 1 {
		return
	}
	thereAndBack(n - 1)
	fmt.Println(n)
}

func main() {
	var n int
	fmt.Scan(&n)
	thereAndBack(n)
}
`,
  climb: prog`
package main

import "fmt"

func climb(n int) int {
	if n <= 1 {
		return 1
	}
	return climb(n - 1) + climb(n - 2)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(climb(n))
}
`,
  loop: prog`
package main

import "fmt"

// if n is 0: 0, else n + upTo(n-1)
func upTo(n int) int {
	total := 0
	for k := 1; k <= n; k++ {
		total += k
	}
	return total
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(upTo(n))
}
`,
}
export default solutions
