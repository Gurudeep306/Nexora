import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
package main

import "fmt"

func main() {
	// This part reads a and b.
	var a, b int
	fmt.Scan(&a, &b)

	fmt.Println(a & b)
}
`,
  press: prog`
package main

import "fmt"

func main() {
	// This part reads lamps.
	var lamps int
	fmt.Scan(&lamps)

	fmt.Println(lamps ^ 4)
}
`,
  boxes: prog`
package main

import "fmt"

func main() {
	// This part reads n and k.
	var n, k int
	fmt.Scan(&n, &k)

	box := 1 << k
	fmt.Println(n/box, n%box)
}
`,
  'red-blue': prog`
package main

import "fmt"

func main() {
	// This part reads colour.
	var colour int
	fmt.Scan(&colour)

	red := colour >> 16 & 255
	green := colour >> 8 & 255
	blue := colour & 255
	fmt.Println(blue<<16 | green<<8 | red)
}
`,
}
export default solutions
