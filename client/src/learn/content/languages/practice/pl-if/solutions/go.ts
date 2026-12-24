import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
package main

import "fmt"

func main() {
	// This part reads level.
	var level int
	fmt.Scan(&level)

	if level < 20 {
		fmt.Println("pump on")
	} else if level > 90 {
		fmt.Println("pump off")
	} else {
		fmt.Println("wait")
	}
}
`,
  month: prog`
package main

import "fmt"

func main() {
	// This part reads month.
	var month int
	fmt.Scan(&month)

	if month < 1 || month > 12 {
		fmt.Println("no such month")
	} else if month == 2 {
		fmt.Println("28")
	} else if month == 4 || month == 6 || month == 9 || month == 11 {
		fmt.Println("30")
	} else {
		fmt.Println("31")
	}
}
`,
  'last-bus': prog`
package main

import "fmt"

func main() {
	// This part reads hour and minute.
	var hour, minute int
	fmt.Scan(&hour, &minute)

	left := 21*60 + 30 - (hour*60 + minute)
	if left > 0 {
		fmt.Println(left)
	} else if left == 0 {
		fmt.Println("now")
	} else {
		fmt.Println("gone")
	}
}
`,
  'ride-home': prog`
package main

import "fmt"

func main() {
	// This part reads km.
	var km int
	fmt.Scan(&km)

	autoPrice := 25 * km
	taxi := 50
	if km > 4 {
		taxi += 12 * (km - 4)
	}
	if autoPrice < taxi {
		fmt.Printf("auto %d\n", autoPrice)
	} else if taxi < autoPrice {
		fmt.Printf("taxi %d\n", taxi)
	} else {
		fmt.Printf("same %d\n", taxi)
	}
}
`,
}
export default solutions
