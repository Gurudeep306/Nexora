import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
package main

import "fmt"

func main() {
	// This part reads today.
	var today int
	fmt.Scan(&today)

	code := 0b100101
	fmt.Println(code + today)
}
`,
  changed: prog`
package main

import "fmt"

func main() {
	// This part reads before and after.
	var before, after int
	fmt.Scan(&before, &after)

	fmt.Println(before ^ after)
}
`,
  power: prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(1 << n)
}
`,
  'switch-off': prog`
package main

import "fmt"

func main() {
	// This part reads lights.
	var lights int
	fmt.Scan(&lights)

	fmt.Println(lights &^ 8)
}
`,
  pack: prog`
package main

import "fmt"

func main() {
	// This part reads r, g and b.
	var r, g, b int
	fmt.Scan(&r, &g, &b)

	fmt.Println((r << 16) | (g << 8) | b)
}
`,
}
export default solutions
