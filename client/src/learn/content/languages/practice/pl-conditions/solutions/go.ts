import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
package main

import "fmt"

func main() {
	// This part reads hour.
	var hour int
	fmt.Scan(&hour)

	open := (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20)
	if open {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  ride: prog`
package main

import "fmt"

func main() {
	// This part reads height, age and parent.
	var height, age, parent int
	fmt.Scan(&height, &age, &parent)

	may := (height >= 120 || parent == 1) && age >= 4
	if may {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  sweets: prog`
package main

import "fmt"

func main() {
	// This part reads sweets and children.
	var sweets, children int
	fmt.Scan(&sweets, &children)

	fair := children > 0 && sweets%children == 0
	if fair {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  meetings: prog`
package main

import "fmt"

func main() {
	// This part reads start1, end1, start2 and end2.
	var start1, end1, start2, end2 int
	fmt.Scan(&start1, &end1, &start2, &end2)

	overlap := start1 < end2 && start2 < end1
	if overlap {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
}
export default solutions
