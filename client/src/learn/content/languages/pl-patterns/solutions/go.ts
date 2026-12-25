import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in Go. */
const solutions: PackSolutions = {
  rect: prog`
package main

import "fmt"

func main() {
	var rows, cols int
	fmt.Scan(&rows, &cols)
	for r := 1; r <= rows; r++ {
		for c := 1; c <= cols; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  down: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r+1; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  pyramid: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= 2*r-1; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  table: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			fmt.Printf("%4d", r*c)
		}
		fmt.Println()
	}
}
`,
  frame: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if r == 1 || r == n || c == 1 || c == n {
				fmt.Print("*")
			} else {
				fmt.Print(" ")
			}
		}
		fmt.Println()
	}
}
`,
}
export default solutions
