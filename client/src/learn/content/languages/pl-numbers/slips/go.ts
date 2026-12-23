import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

const slips: PackSlips = {
  century: {
    late: prog`
package main

import "fmt"

func main() {
	// This part reads days.
	var days int32
	fmt.Scan(&days)

	seconds := int64(days * 24 * 60 * 60)
	fmt.Println(seconds)
}
`,
    minutes: prog`
package main

import "fmt"

func main() {
	// This part reads days.
	var days int32
	fmt.Scan(&days)

	seconds := int64(days) * 24 * 60
	fmt.Println(seconds)
}
`,
    hours: prog`
package main

import "fmt"

func main() {
	// This part reads days.
	var days int32
	fmt.Scan(&days)

	fmt.Println(days * 24)
}
`,
  },
  hours: {
    swapped: prog`
package main

import "fmt"

func main() {
	// This part reads minutes.
	var minutes int
	fmt.Scan(&minutes)

	fmt.Println(minutes%60, minutes/60)
}
`,
    all: prog`
package main

import "fmt"

func main() {
	// This part reads minutes.
	var minutes int
	fmt.Scan(&minutes)

	fmt.Println(minutes/60, minutes)
}
`,
  },
  average: {
    part: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c float64
	fmt.Scan(&a, &b, &c)

	fmt.Printf("%.1f\n", a+b+c/3)
}
`,
    two: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c float64
	fmt.Scan(&a, &b, &c)

	fmt.Printf("%.2f\n", (a+b+c)/3)
}
`,
    digits: swap(solutions.average, ['fmt.Printf("%.1f\\n", (a+b+c)/3)', 'fmt.Println((a + b + c) / 3)']),
    whole: swap(solutions.average, ['%.1f', '%.0f']),
  },
  'two-orders': {
    books: prog`
package main

import "fmt"

func main() {
	// This part reads price and delivery.
	var price, delivery int
	fmt.Scan(&price, &delivery)

	fmt.Println(price*3*2 + delivery)
}
`,
    one: prog`
package main

import "fmt"

func main() {
	// This part reads price and delivery.
	var price, delivery int
	fmt.Scan(&price, &delivery)

	fmt.Println(price*3 + delivery)
}
`,
  },
  percent: {
    early: prog`
package main

import "fmt"

func main() {
	// This part reads right and total.
	var right, total int
	fmt.Scan(&right, &total)

	fmt.Println(right / total * 100)
}
`,
    upside: prog`
package main

import "fmt"

func main() {
	// This part reads right and total.
	var right, total int
	fmt.Scan(&right, &total)

	fmt.Println(total * 100 / right)
}
`,
  },
}
export default slips
