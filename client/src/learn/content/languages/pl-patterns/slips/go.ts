import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in Go. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
package main

import "fmt"

func main() {
	var rows, cols int
	fmt.Scan(&rows, &cols)
	for r := 1; r <= cols; r++ {
		for c := 1; c <= rows; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
    each: prog`
package main

import "fmt"

func main() {
	var rows, cols int
	fmt.Scan(&rows, &cols)
	for r := 1; r <= rows; r++ {
		for c := 1; c <= cols; c++ {
			fmt.Print("*")
			fmt.Println()
		}
	}
}
`,
    short: prog`
package main

import "fmt"

func main() {
	var rows, cols int
	fmt.Scan(&rows, &cols)
	for r := 1; r < rows; r++ {
		for c := 1; c < cols; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  },
  down: {
    less: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
    square: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  },
  pyramid: {
    even: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= 2*r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
    slope: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= 2*r-1; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
    narrow: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  },
  table: {
    plus: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			fmt.Printf("%4d", r+c)
		}
		fmt.Println()
	}
}
`,
    width: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			fmt.Printf("%d ", r*c)
		}
		fmt.Println()
	}
}
`,
    row: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			fmt.Printf("%4d", r)
		}
		fmt.Println()
	}
}
`,
  },
  frame: {
    corners: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if (r == 1 || r == n) && (c == 1 || c == n) {
				fmt.Print("*")
			} else {
				fmt.Print(" ")
			}
		}
		fmt.Println()
	}
}
`,
    hole: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if r == 1 || r == n || c == 1 || c == n {
				fmt.Print("*")
			}
		}
		fmt.Println()
	}
}
`,
  },
}
export default slips
