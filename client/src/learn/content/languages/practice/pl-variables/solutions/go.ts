import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
package main

import "fmt"

func main() {
	// This part reads people, off and on.
	var people, off, on int
	fmt.Scan(&people, &off, &on)

	people = people - off
	fmt.Println(people)
	people = people + on
	fmt.Println(people)
}
`,
  delivery: prog`
package main

import "fmt"

func main() {
	// This part reads price.
	var price int
	fmt.Scan(&price)

	const delivery = 40
	one := price + delivery
	fmt.Println(one)
	fmt.Println(one + one)
}
`,
  six: prog`
package main

import "fmt"

func main() {
	// This part reads runs and wickets.
	var runs, wickets int
	fmt.Scan(&runs, &wickets)

	fmt.Printf("Before:\t%d/%d\n", runs, wickets)
	runs = runs + 6
	fmt.Printf("After:\t%d/%d\n", runs, wickets)
}
`,
  'last-two': prog`
package main

import "fmt"

func main() {
	// This part reads a and b.
	var a, b int
	fmt.Scan(&a, &b)

	sum := a + b
	fmt.Println(sum)
	a = b
	b = sum
	sum = a + b
	fmt.Println(sum)
	a = b
	b = sum
	sum = a + b
	fmt.Println(sum)
}
`,
}
export default solutions
