import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    knob: {
      starter: prog`
package main

import "fmt"

func clamp(x, low, high int) int {
	return x // not always
}

func main() {
	// This part reads x, low and high.
	var x, low, high int
	fmt.Scan(&x, &low, &high)

	fmt.Println(clamp(x, low, high))
}
`,
      idiom: 'Often written `max(low, min(x, high))`. Read it from the inside out.',
    },
    milestones: {
      starter: prog`
package main

import "fmt"

func distance(x, y int) int {
	return 0 // your code here
}

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	fmt.Println(distance(a, b))
}
`,
      idiom: 'Go has no `abs` for whole numbers, so this small function is what you will meet.',
    },
    primes: {
      starter: prog`
package main

import "fmt"

func isPrime(k int) bool {
	return true // your code here
}

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	// your code here
	fmt.Println(n)
}
`,
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
    },
    'day-number': {
      starter: prog`
package main

import "fmt"

func daysIn(month, year int) int {
	return 30 // your code here
}

func main() {
	// This part reads day, month and year.
	var day, month, year int
	fmt.Scan(&day, &month, &year)

	// your code here
	fmt.Println(day + daysIn(month, year))
}
`,
      idiom: 'Go knows it already: `time.Date(…).YearDay()`.',
    },
  },
}
export default pack
