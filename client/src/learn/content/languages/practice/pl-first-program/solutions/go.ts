import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
package main

import "fmt"

func main() {
	fmt.Println("  *")
	fmt.Println(" ***")
	fmt.Println("*****")
	fmt.Println(" ***")
	fmt.Println("  *")
}
`,
  'one-line': prog`
package main

import "fmt"

func main() {
	fmt.Print("Pune")
	fmt.Print(" -> Mumbai")
	fmt.Println(" -> Goa")
}
`,
  'clean-up': prog`
package main

import "fmt"

func main() {
	// fmt.Println("test 123")
	fmt.Println("1. Mumbai")
	fmt.Println("2. Nashik")
	fmt.Println("3. Nagpur")
}
`,
  program: prog`
package main

import "fmt"

func main() {
	fmt.Println("if rain:")
	fmt.Println("\tprint(\"Take an umbrella\")")
	fmt.Println("print(\"Go\")")
}
`,
}
export default solutions
