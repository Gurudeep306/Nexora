import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
package main

import "fmt"

func main() {
	// This part reads first and last.
	var first, last string
	fmt.Scan(&first, &last)

	fmt.Printf("%c. %c.\n", first[0], last[0])
}
`,
  seat: prog`
package main

import "fmt"

func main() {
	// This part reads row and seat.
	var row, seat int
	fmt.Scan(&row, &seat)

	fmt.Printf("%c%d\n", 'A'+row-1, seat)
}
`,
  'check-digit': prog`
package main

import "fmt"

func main() {
	// This part reads code.
	var code string
	fmt.Scan(&code)

	sum := int(code[0]-'0') + int(code[1]-'0') + int(code[2]-'0')
	fmt.Println(sum % 10)
}
`,
  hidden: prog`
package main

import "fmt"

func main() {
	// This part reads code.
	var code string
	fmt.Scan(&code)

	n := len(code)
	fmt.Println(code[:2] + "***" + code[n-2:])
}
`,
}
export default solutions
