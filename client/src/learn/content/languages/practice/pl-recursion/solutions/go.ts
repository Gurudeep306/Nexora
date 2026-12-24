import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
package main

import "fmt"

func rounds(n int) int {
	if n <= 1 {
		return 0
	}
	return 1 + rounds((n+1)/2)
}

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(rounds(n))
}
`,
  brackets: prog`
package main

import "fmt"

func draw(n int) {
	if n == 0 {
		return
	}
	fmt.Print("(")
	draw(n - 1)
	fmt.Print(")")
}

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	draw(n)
	fmt.Println()
}
`,
  mirror: prog`
package main

import "fmt"

func same(word string) bool {
	if len(word) <= 1 {
		return true
	}
	last := len(word) - 1
	return word[0] == word[last] && same(word[1:last])
}

func main() {
	// This part reads word.
	var word string
	fmt.Scan(&word)

	if same(word) {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  'exact-change': prog`
package main

import "fmt"

func canPay(notes []int, i int, price int) bool {
	if price == 0 {
		return true
	}
	if i == len(notes) || price < 0 {
		return false
	}
	return canPay(notes, i+1, price-notes[i]) || canPay(notes, i+1, price)
}

func main() {
	// This part reads price and notes.
	var price int
	fmt.Scan(&price)
	notes := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		notes = append(notes, x)
	}

	paid := canPay(notes, 0, price)
	if paid {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
}
export default solutions
