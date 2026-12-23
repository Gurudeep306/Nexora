import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

const slips: PackSlips = {
  twice: {
    code: prog`
package main

import "fmt"

func main() {
	// This part reads d.
	var word string
	fmt.Scan(&word)
	d := word[0]

	fmt.Println(2 * d)
}
`,
    once: prog`
package main

import "fmt"

func main() {
	// This part reads d.
	var word string
	fmt.Scan(&word)
	d := word[0]

	fmt.Println(d - '0')
}
`,
  },
  room: {
    letters: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"unicode/utf8"
)

func main() {
	// This part reads s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	left := 20 - utf8.RuneCountInString(s)
	fmt.Println(s, left)
}
`,
    used: prog`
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

	left := len(s)
	fmt.Println(s, left)
}
`,
    below: prog`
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

	left := len(s) - 20
	fmt.Println(s, left)
}
`,
  },
  quoted: {
    bare: prog`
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

	fmt.Printf("C:\\%s\n", name)
}
`,
    joined: prog`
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

	fmt.Printf("\"C:%s\"\n", name)
}
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
package main

import "fmt"

func main() {
	// This part reads name, right and total.
	var name string
	var right, total int
	fmt.Scan(&name, &right, &total)

	fmt.Printf("%sscored%dof%d\n", name, right, total)
}
`,
    swapped: prog`
package main

import "fmt"

func main() {
	// This part reads name, right and total.
	var name string
	var right, total int
	fmt.Scan(&name, &right, &total)

	fmt.Printf("%s scored %d of %d\n", name, total, right)
}
`,
  },
  hat: {
    kept: prog`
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

	fmt.Println("h" + s)
}
`,
    second: prog`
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

	fmt.Println(s[:1] + "h" + s[2:])
}
`,
  },
}
export default slips
