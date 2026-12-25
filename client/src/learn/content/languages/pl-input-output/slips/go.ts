import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

const slips: PackSlips = {
  welcome: {
    space: prog`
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
	fmt.Printf("Welcome to%s!\n", city)
}
`,
    word: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	fmt.Println("Welcome to city!")
}
`,
    loose: swap(solutions.welcome, ['%s!', '%s !']),
  },
  surname: {
    order: prog`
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
	fmt.Printf("%s, %s\n", first, last)
}
`,
    comma: prog`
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
	fmt.Printf("%s , %s\n", last, first)
}
`,
    tight: swap(solutions.surname, ['%s, %s', '%s,%s']),
  },
  area: {
    sum: prog`
package main

import "fmt"

func main() {
	var width, height int
	fmt.Scan(&width, &height)
	fmt.Println(width + height)
}
`,
    square: prog`
package main

import "fmt"

func main() {
	var width, height int
	fmt.Scan(&width, &height)
	fmt.Println(width * width)
}
`,
  },
  column: {
    narrow: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	fmt.Printf("%4d\n", a)
	fmt.Printf("%4d\n", b)
	fmt.Printf("%4d\n", c)
}
`,
    left: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	fmt.Printf("%-5d\n", a)
	fmt.Printf("%-5d\n", b)
	fmt.Printf("%-5d\n", c)
}
`,
  },
  three: {
    'no-flush': prog`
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
	fmt.Fprintln(out, a+b+c)
}
`,
    two: prog`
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
	fmt.Fprintln(out, a+b)
	out.Flush()
}
`,
    average: prog`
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
	fmt.Fprintln(out, (a+b+c)/3)
	out.Flush()
}
`,
    small: swap(solutions.three, ['a+b+c', 'int32(a+b+c)']),
  },
}
export default slips
