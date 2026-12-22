import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
package main

import "fmt"

func main() {
	d := '7'
	fmt.Println((d - '0') * 2)
}
`,
  room: prog`
package main

import "fmt"

func main() {
	s := "नमस्ते"
	left := 20 - len(s)
	fmt.Println(s, left)
}
`,
  quoted: prog`
package main

import "fmt"

func main() {
	fmt.Println("\"C:\\temp\"")
}
`,
  report: prog`
package main

import "fmt"

func main() {
	name := "Asha"
	right := 37
	total := 40
	fmt.Printf("%s scored %d of %d\n", name, right, total)
}
`,
  cut: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "cat"
	fmt.Println(strings.Replace(s, "a", "u", 1))
}
`,
}
export default solutions
