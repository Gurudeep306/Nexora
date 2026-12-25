import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
package main

import "fmt"

func main() {
	// This part reads apples.
	var apples int
	fmt.Scan(&apples)

	fmt.Println(apples)
	apples = apples + 5
	fmt.Println(apples)
}
`,
  rotate: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	temp := a
	a = b
	b = c
	c = temp
	fmt.Println(a, b, c)
}
`,
  'half-rupee': prog`
package main

import "fmt"

func main() {
	// This part reads price.
	var price float64
	fmt.Scan(&price)

	higher := price + 0.5
	fmt.Println(higher)
}
`,
  'bigger-bus': prog`
package main

import "fmt"

func main() {
	const seats = 50
	// This part reads buses.
	var buses int
	fmt.Scan(&buses)

	fmt.Println(seats)
	fmt.Println(seats * 2)
	fmt.Println(seats * buses)
}
`,
  room: prog`
package main

import "fmt"

func main() {
	// This part reads length and width.
	var length, width int
	fmt.Scan(&length, &width)

	fmt.Println(length * width)
	fmt.Println(2 * (length + width))
}
`,
}
export default solutions
