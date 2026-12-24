import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
package main

import "fmt"

func main() {
	// This part reads days.
	var days int32
	fmt.Scan(&days)

	seconds := int64(days) * 24 * 60 * 60
	fmt.Println(seconds)
}
`,
  hours: prog`
package main

import "fmt"

func main() {
	// This part reads minutes.
	var minutes int
	fmt.Scan(&minutes)

	fmt.Println(minutes/60, minutes%60)
}
`,
  average: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c float64
	fmt.Scan(&a, &b, &c)

	fmt.Printf("%.1f\n", (a+b+c)/3)
}
`,
  'two-orders': prog`
package main

import "fmt"

func main() {
	// This part reads price and delivery.
	var price, delivery int
	fmt.Scan(&price, &delivery)

	fmt.Println((price*3 + delivery) * 2)
}
`,
  percent: prog`
package main

import "fmt"

func main() {
	// This part reads right and total.
	var right, total int
	fmt.Scan(&right, &total)

	fmt.Println(right * 100 / total)
}
`,
}
export default solutions
