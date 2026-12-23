import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
package main

import "fmt"

func main() {
	fmt.Println("I can code")
	fmt.Println("I can code")
}
`,
    replaced: prog`
package main

import "fmt"

func main() {
	fmt.Println("This is my first program")
}
`,
  },
  board: {
    'one-line': prog`
package main

import "fmt"

func main() {
	fmt.Println("Train 12951 Mumbai to Delhi Platform 3")
}
`,
    small: prog`
package main

import "fmt"

func main() {
	fmt.Println("train 12951")
	fmt.Println("mumbai to delhi")
	fmt.Println("platform 3")
}
`,
  },
  'marks-table': {
    spaces: prog`
package main

import "fmt"

func main() {
	fmt.Println("Name    Marks")
	fmt.Println("Asha    92")
	fmt.Println("Result: \"pass\"")
}
`,
    'no-quotes': prog`
package main

import "fmt"

func main() {
	fmt.Println("Name\tMarks")
	fmt.Println("Asha\t92")
	fmt.Println("Result: pass")
}
`,
  },
  quiet: {
    'too-much': prog`
package main

import "fmt"

func main() {
	fmt.Println("Marks saved")
	// fmt.Println("debug: step 2")
	// fmt.Println("Goodbye")
}
`,
    inside: prog`
package main

import "fmt"

func main() {
	fmt.Println("Marks saved")
	fmt.Println("// debug: step 2")
	fmt.Println("Goodbye")
}
`,
  },
  'fix-change': {
    'same-order': prog`
package main

import "fmt"

func main() {
	// This part reads paid, first and second.
	var paid, first, second int
	fmt.Scan(&paid, &first, &second)

	fmt.Println("Change:", (paid-first)+second)
}
`,
    one: prog`
package main

import "fmt"

func main() {
	// This part reads paid, first and second.
	var paid, first, second int
	fmt.Scan(&paid, &first, &second)

	fmt.Println("Change:", paid-first)
}
`,
  },
}
export default slips
