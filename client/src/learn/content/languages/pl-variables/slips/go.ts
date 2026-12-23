import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

const slips: PackSlips = {
  apples: {
    replace: prog`
package main

import "fmt"

func main() {
	// This part reads apples.
	var apples int
	fmt.Scan(&apples)

	fmt.Println(apples)
	apples = 5
	fmt.Println(apples)
}
`,
    early: prog`
package main

import "fmt"

func main() {
	// This part reads apples.
	var apples int
	fmt.Scan(&apples)

	apples = apples + 5
	fmt.Println(apples)
	fmt.Println(apples)
}
`,
    'one-line': swap(solutions.apples, ['\tfmt.Println(apples)\n\tapples = ', '\tapples = ']),
  },
  rotate: {
    lost: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	a = b
	b = c
	c = a
	fmt.Println(a, b, c)
}
`,
    right: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	temp := c
	c = b
	b = a
	a = temp
	fmt.Println(a, b, c)
}
`,
    ends: swap(solutions.rotate, ['\ta = b\n\tb = c\n', '\ta = c\n']),
  },
  'half-rupee': {
    half: prog`
package main

import "fmt"

func main() {
	// This part reads price.
	var price float64
	fmt.Scan(&price)

	higher := price / 2
	fmt.Println(higher)
}
`,
  },
  'bigger-bus': {
    first: prog`
package main

import "fmt"

func main() {
	const seats = 40
	// This part reads buses.
	var buses int
	fmt.Scan(&buses)

	fmt.Println(50)
	fmt.Println(seats * 2)
	fmt.Println(seats * buses)
}
`,
    last: prog`
package main

import "fmt"

func main() {
	const seats = 40
	// This part reads buses.
	var buses int
	fmt.Scan(&buses)

	fmt.Println(seats)
	fmt.Println(seats * 2)
	fmt.Println(50 * buses)
}
`,
  },
  room: {
    length: prog`
package main

import "fmt"

func main() {
	// This part reads length and width.
	var length, width int
	fmt.Scan(&length, &width)

	fmt.Println(length * width)
	fmt.Println(2*length + width)
}
`,
    two: prog`
package main

import "fmt"

func main() {
	// This part reads length and width.
	var length, width int
	fmt.Scan(&length, &width)

	fmt.Println(length * width)
	fmt.Println(length + width)
}
`,
  },
}
export default slips
