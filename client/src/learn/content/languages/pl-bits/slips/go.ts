import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/go'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
package main

import "fmt"

func main() {
	// This part reads today.
	var today int
	fmt.Scan(&today)

	code := 100101
	fmt.Println(today + code)
}
`,
    reversed: prog`
package main

import "fmt"

func main() {
	// This part reads today.
	var today int
	fmt.Scan(&today)

	code := 0b101001
	fmt.Println(code + today)
}
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
package main

import "fmt"

func main() {
	// This part reads before and after.
	var before, after int
	fmt.Scan(&before, &after)

	fmt.Println(before | after)
}
`,
    minus: prog`
package main

import "fmt"

func main() {
	// This part reads before and after.
	var before, after int
	fmt.Scan(&before, &after)

	fmt.Println(before - after)
}
`,
  },
  power: {
    two: prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(2 << n)
}
`,
    turned: prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(n << 1)
}
`,
  },
  'switch-off': {
    ask: prog`
package main

import "fmt"

func main() {
	// This part reads lights.
	var lights int
	fmt.Scan(&lights)

	fmt.Println(lights & 8)
}
`,
    minus: prog`
package main

import "fmt"

func main() {
	// This part reads lights.
	var lights int
	fmt.Scan(&lights)

	fmt.Println(lights - 8)
}
`,
    on: prog`
package main

import "fmt"

func main() {
	// This part reads lights.
	var lights int
	fmt.Scan(&lights)

	fmt.Println(lights | 8)
}
`,
    turn: swap(solutions['switch-off'], ['&^ 8', '^ 8']),
  },
  pack: {
    mirrored: prog`
package main

import "fmt"

func main() {
	// This part reads r, g and b.
	var r, g, b int
	fmt.Scan(&r, &g, &b)

	fmt.Println((b << 16) | (g << 8) | r)
}
`,
    narrow: prog`
package main

import "fmt"

func main() {
	// This part reads r, g and b.
	var r, g, b int
	fmt.Scan(&r, &g, &b)

	fmt.Println((r << 8) | (g << 4) | b)
}
`,
  },
}
export default slips
