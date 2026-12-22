import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
package main

import "fmt"

func main() {
	apples := 7
	fmt.Println(apples)
	apples = apples + 5
	fmt.Println(apples)
}
`,
  rotate: prog`
package main

import "fmt"

func main() {
	a := 1
	b := 2
	c := 3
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
	price := 99.5
	fmt.Println(price)
}
`,
  'bigger-bus': prog`
package main

import "fmt"

func main() {
	const seats = 50
	fmt.Println(seats)
	fmt.Println(seats * 2)
	fmt.Println(seats * 7)
}
`,
  room: prog`
package main

import "fmt"

func main() {
	length := 12
	width := 5
	fmt.Println(length * width)
	fmt.Println(2 * (length + width))
}
`,
}
export default solutions
