import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
package main

import "fmt"

func main() {
	// This part reads d.
	var word string
	fmt.Scan(&word)
	d := word[0]

	fmt.Println((d - '0') * 2)
}
`,
  room: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	left := 20 - len(s)
	fmt.Println(s, left)
}
`,
  quoted: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads name.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()

	fmt.Printf("\"C:\\%s\"\n", name)
}
`,
  report: prog`
package main

import "fmt"

func main() {
	// This part reads name, right and total.
	var name string
	var right, total int
	fmt.Scan(&name, &right, &total)

	fmt.Printf("%s scored %d of %d\n", name, right, total)
}
`,
  hat: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	fmt.Println("h" + s[1:])
}
`,
}
export default solutions
