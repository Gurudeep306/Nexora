import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
package main

import "fmt"

func main() {
	var goal int
	fmt.Scan(&goal)
	money := 1
	days := 0
	for money < goal {
		money *= 2
		days++
	}
	fmt.Println(days)
}
`,
  table: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for i := 1; i <= 5; i++ {
		fmt.Println(n * i)
	}
}
`,
  above: prog`
package main

import "fmt"

func main() {
	temps := []int{}
	for t := 0; ; {
		if _, err := fmt.Scan(&t); err != nil {
			break
		}
		temps = append(temps, t)
	}
	for _, t := range temps {
		if t > 30 {
			fmt.Println(t)
		}
	}
}
`,
  'first-negative': prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	at := -1
	for i, x := range xs {
		if x < 0 {
			at = i
			break
		}
	}
	if at >= 0 {
		fmt.Println(at)
	} else {
		fmt.Println("none")
	}
}
`,
  streak: prog`
package main

import "fmt"

func main() {
	days := []int{}
	for d := 0; ; {
		if _, err := fmt.Scan(&d); err != nil {
			break
		}
		days = append(days, d)
	}
	now, best := 0, 0
	for _, d := range days {
		if d == 1 {
			now++
		} else {
			now = 0
		}
		if now > best {
			best = now
		}
	}
	fmt.Println(best)
}
`,
}
export default solutions
