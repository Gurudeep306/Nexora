import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
package main

import "fmt"

func main() {
	lamps := 0b100101
	fmt.Println(lamps)
}
`,
  changed: prog`
package main

import "fmt"

func main() {
	before := 29
	after := 23
	fmt.Println(before ^ after)
}
`,
  power: prog`
package main

import "fmt"

func main() {
	fmt.Println(1 << 10)
}
`,
  'switch-off': prog`
package main

import "fmt"

func main() {
	lights := 13
	fmt.Println(lights &^ 8)
}
`,
  pack: prog`
package main

import "fmt"

func main() {
	r := 255
	g := 136
	b := 0
	fmt.Println((r << 16) | (g << 8) | b)
}
`,
}
export default solutions
