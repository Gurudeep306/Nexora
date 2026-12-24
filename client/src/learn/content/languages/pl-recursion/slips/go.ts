import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
package main

import "fmt"

func power(b, e int) int {
	if e == 0 {
		return 1
	}
	return b
}

func main() {
	var b, e int
	fmt.Scan(&b, &e)
	fmt.Println(power(b, e))
}
`,
    adds: prog`
package main

import "fmt"

func power(b, e int) int {
	if e == 0 {
		return 1
	}
	return b + power(b, e-1)
}

func main() {
	var b, e int
	fmt.Scan(&b, &e)
	fmt.Println(power(b, e))
}
`,
    times: swap(solutions.power, ['b * power(b, e-1)', 'b * e']),
    zero: swap(solutions.power, ['return 1\n', 'return 0\n']),
    'never-smaller': swap(solutions.power, ['b, e-1', 'b, e']),
  },
  digits: {
    ones: prog`
package main

import "fmt"

func digits(n int) int {
	if n < 10 {
		return 1
	}
	return digits(n / 10)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(digits(n))
}
`,
    'digit-values': prog`
package main

import "fmt"

func digits(n int) int {
	if n < 10 {
		return 1
	}
	return n % 10 + digits(n / 10)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(digits(n))
}
`,
    'one-short': swap(solutions.digits, ['return 1\n	}', 'return 0\n	}']),
  },
  there: {
    'way-down': prog`
package main

import "fmt"

func thereAndBack(n int) {
	fmt.Println(n)
	if n == 1 {
		return
	}
	thereAndBack(n - 1)
}

func main() {
	var n int
	fmt.Scan(&n)
	thereAndBack(n)
}
`,
    'ones-twice': prog`
package main

import "fmt"

func thereAndBack(n int) {
	if n == 0 {
		return
	}
	fmt.Println(n)
	thereAndBack(n - 1)
	fmt.Println(n)
}

func main() {
	var n int
	fmt.Scan(&n)
	thereAndBack(n)
}
`,
    'side-by-side': swap(solutions.there, ['thereAndBack(n - 1)\n	fmt.Println(n)', 'fmt.Println(n)\n	thereAndBack(n - 1)']),
    'one-behind': swap(solutions.there, ['thereAndBack(n - 1)\n	fmt.Println(n)', 'thereAndBack(n - 1)\n	fmt.Println(n - 1)']),
  },
  climb: {
    'one-way': prog`
package main

import "fmt"

func climb(n int) int {
	if n <= 1 {
		return 1
	}
	return climb(n - 1)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(climb(n))
}
`,
    'none-left': prog`
package main

import "fmt"

func climb(n int) int {
	if n <= 1 {
		return n
	}
	return climb(n-1) + climb(n-2)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(climb(n))
}
`,
    'plus-one': swap(solutions.climb, ['climb(n-1) + climb(n-2)', 'climb(n-1) + 1']),
  },
  loop: {
    'only-n': prog`
package main

import "fmt"

// if n is 0: 0, else n + upTo(n-1)
func upTo(n int) int {
	total := 0
	total += n
	return total
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(upTo(n))
}
`,
    'before-n': prog`
package main

import "fmt"

// if n is 0: 0, else n + upTo(n-1)
func upTo(n int) int {
	total := 0
	for k := 1; k < n; k++ {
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
    'n-each-time': swap(solutions.loop, ['total += k', 'total += n']),
    'first-round': swap(solutions.loop, ['		total += k\n', '		total += k\n		return total\n']),
  },
}
export default slips
