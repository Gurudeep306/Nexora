import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in Go. */
const solutions: PackSolutions = {
  pass: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	passed := marks >= 40
	if passed {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  leap: prog`
package main

import "fmt"

func main() {
	var year int
	fmt.Scan(&year)
	leap := (year%4 == 0 && year%100 != 0) || year%400 == 0
	if leap {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  average: prog`
package main

import "fmt"

func main() {
	var total, count int
	fmt.Scan(&total, &count)
	good := count != 0 && total/count >= 40
	if good {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  digits: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	two := n >= 10 && n <= 99
	if two {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  left: prog`
package main

import "fmt"

func main() {
	var left int
	fmt.Scan(&left)
	some := left > 0
	if some {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
}
export default solutions
