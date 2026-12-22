import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	city := in.Text()
	fmt.Printf("Welcome to %s!\n", city)
}
`,
  surname: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	first := in.Text()
	in.Scan()
	last := in.Text()
	fmt.Printf("%s, %s\n", last, first)
}
`,
  area: prog`
package main

import "fmt"

func main() {
	var width, height int
	fmt.Scan(&width, &height)
	fmt.Println(width * height)
}
`,
  column: prog`
package main

import "fmt"

func main() {
	fmt.Printf("%5d\n", 5)
	fmt.Printf("%5d\n", 50)
	fmt.Printf("%5d\n", 500)
}
`,
  three: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout)
	var a, b, c int64
	fmt.Fscan(in, &a, &b, &c)
	fmt.Fprintln(out, a + b + c)
	out.Flush()
}
`,
}
export default solutions
