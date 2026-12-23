import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

var students = []Student{{"Asha", 82}, {"Ravi", 74}, {"Meena", 91}}

func find(name string) *Student {
	for i := range students {
		if students[i].name == name {
			return &students[i]
		}
	}
	return nil
}

func main() {
	var n int
	var name string
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		fmt.Scan(&name)
		s := find(name)
		if s == nil {
			fmt.Println("unknown")
		} else {
			fmt.Println(s.mark)
		}
	}
}
`,
  repeat: prog`
package main

import "fmt"

func smallest(xs []int) int {
	best := xs[0]
	for _, x := range xs {
		if x < best {
			best = x
		}
	}
	return best
}

func main() {
	var n int
	fmt.Scan(&n)
	xs := make([]int, n)
	for i := range xs {
		fmt.Scan(&xs[i])
	}
	fmt.Println(smallest(xs))
}
`,
  look: prog`
package main

import "fmt"

func streak(marks []int) int {
	run := 0
	best := 0
	for _, m := range marks {
		if m >= 40 {
			run++
			if run > best {
				best = run
			}
		} else {
			run = 0
		}
	}
	return best
}

func main() {
	var n int
	fmt.Scan(&n)
	marks := make([]int, n)
	for i := range marks {
		fmt.Scan(&marks[i])
	}
	fmt.Println(streak(marks))
}
`,
  halve: prog`
package main

import "fmt"

func subtotal(count, price int) int {
	return count * price
}

func discount(amount int) int {
	if amount >= 100 {
		return amount - amount/10
	}
	return amount
}

func delivery(amount int) int {
	if amount >= 200 {
		return amount
	}
	return amount + 20
}

func main() {
	var count, price int
	fmt.Scan(&count, &price)
	fmt.Println(delivery(discount(subtotal(count, price))))
}
`,
  tests: prog`
package main

import "fmt"

func price(age int) int {
	if age < 5 {
		return 0
	}
	if age < 18 {
		return 50
	}
	if age < 65 {
		return 100
	}
	return 70
}

func main() {
	var age int
	fmt.Scan(&age)
	fmt.Println(price(age))
}
`,
}
export default solutions
