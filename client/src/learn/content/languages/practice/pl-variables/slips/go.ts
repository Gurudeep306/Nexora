import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  bus: {
    forgot: prog`
package main

import "fmt"

func main() {
	// This part reads people, off and on.
	var people, off, on int
	fmt.Scan(&people, &off, &on)

	fmt.Println(people - off)
	fmt.Println(people + on)
}
`,
    turned: prog`
package main

import "fmt"

func main() {
	// This part reads people, off and on.
	var people, off, on int
	fmt.Scan(&people, &off, &on)

	people = people + on
	fmt.Println(people)
	people = people - off
	fmt.Println(people)
}
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['Println(one)', 'Println(price)'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['"Before:\\t', '"Before: '], ['"After:\\t', '"After: ']),
    same: swap(s.six, ['runs = runs + 6\n', '']),
  },
  'last-two': {
    same: prog`
package main

import "fmt"

func main() {
	// This part reads a and b.
	var a, b int
	fmt.Scan(&a, &b)

	fmt.Println(a + b)
	fmt.Println(a + b)
	fmt.Println(a + b)
}
`,
    early: prog`
package main

import "fmt"

func main() {
	// This part reads a and b.
	var a, b int
	fmt.Scan(&a, &b)

	a = b
	b = a + b
	fmt.Println(b)
	a = b
	b = a + b
	fmt.Println(b)
	a = b
	b = a + b
	fmt.Println(b)
}
`,
  },
}
export default slips
