import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
package main

import "fmt"

func main() {
	fmt.Println("I can code")
	fmt.Println("This is my first program")
}
`,
  board: prog`
package main

import "fmt"

func main() {
	fmt.Println("Train 12951")
	fmt.Println("Mumbai to Delhi")
	fmt.Println("Platform 3")
}
`,
  'marks-table': prog`
package main

import "fmt"

func main() {
	fmt.Println("Name\tMarks")
	fmt.Println("Asha\t92")
	fmt.Println("Result: \"pass\"")
}
`,
  quiet: prog`
package main

import "fmt"

func main() {
	fmt.Println("Marks saved")
	// fmt.Println("debug: step 2")
	fmt.Println("Goodbye")
}
`,
  'fix-change': prog`
package main

import "fmt"

func main() {
	// This part reads paid, first and second.
	var paid, first, second int
	fmt.Scan(&paid, &first, &second)

	fmt.Println("Change:", paid-(first+second))
}
`,
}
export default solutions
