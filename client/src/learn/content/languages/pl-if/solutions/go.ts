import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the tasks solved in Go. */
const solutions: PackSolutions = {
  result: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	if marks >= 40 {
		fmt.Println("pass")
	} else {
		fmt.Printf("needs %d more\n", 40-marks)
	}
}
`,
  fare: prog`
package main

import "fmt"

func main() {
	var age int
	fmt.Scan(&age)
	if age < 5 {
		fmt.Println("0")
	} else if age < 18 {
		fmt.Println("10")
	} else if age < 60 {
		fmt.Println("20")
	} else {
		fmt.Println("10")
	}
}
`,
  days: prog`
package main

import "fmt"

func main() {
	var day int
	fmt.Scan(&day)
	switch day {
	case 1, 2, 3, 4, 5:
		fmt.Println("weekday")
	case 6, 7:
		fmt.Println("weekend")
	default:
		fmt.Println("no such day")
	}
}
`,
  bigger: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	bigger := b
	if a > b {
		bigger = a
	}
	fmt.Println(bigger)
}
`,
  door: prog`
package main

import "fmt"

func main() {
	var ticket, age int
	fmt.Scan(&ticket, &age)
	if ticket == 1 {
		if age >= 18 {
			fmt.Println("come in")
		} else {
			fmt.Println("too young")
		}
	} else {
		fmt.Println("buy a ticket")
	}
}
`,
}
export default solutions
