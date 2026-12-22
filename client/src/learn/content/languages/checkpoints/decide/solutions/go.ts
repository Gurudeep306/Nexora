import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
package main

import "fmt"

func main() {
	var secret int
	fmt.Scan(&secret)

	found := false
	for !found {
		var guess int
		fmt.Scan(&guess)
		if guess > secret {
			fmt.Printf("%d: too high\n", guess)
		} else if guess < secret {
			fmt.Printf("%d: too low\n", guess)
		} else {
			fmt.Printf("%d: correct\n", guess)
			found = true
		}
	}
}
`
const seven = swap(
  again,
  ['	found := false\n', '	used := 0\n	found := false\n'],
  ['for !found {', 'for !found && used < 7 {'],
  ['		fmt.Scan(&guess)\n', '		fmt.Scan(&guess)\n		used++\n'],
  ['found = true\n		}\n	}\n', String.raw`found = true
		}
	}

	if found {
		word := "tries"
		if used == 1 {
			word = "try"
		}
		fmt.Printf("You got it in %d %s!\n", used, word)
	} else {
		fmt.Printf("Out of tries. It was %d.\n", secret)
	}
`],
)

const solutions: PackSolutions = {
  answer: prog`
package main

import "fmt"

func main() {
	var secret, guess int
	fmt.Scan(&secret, &guess)

	if guess > secret {
		fmt.Printf("%d: too high\n", guess)
	} else if guess < secret {
		fmt.Printf("%d: too low\n", guess)
	} else {
		fmt.Printf("%d: correct\n", guess)
	}
}
`,
  again,
  seven,
  close: swap(
    seven,
    [String.raw`too high\n`, 'too high '],
    [String.raw`too low\n`, 'too low '],
    [String.raw`correct\n`, 'correct'],
    ['found = true\n		}\n', `found = true
		}

		away := guess - secret
		if away < 0 {
			away = -away
		}
		for i := 0; i < away && i < 20; i++ {
			fmt.Print("*")
		}
		fmt.Println()
`],
  ),
  parking: prog`
package main

import "fmt"

func main() {
	var cars int
	fmt.Scan(&cars)

	total := 0
	for i := 0; i < cars; i++ {
		var hours int
		fmt.Scan(&hours)
		price := 30
		if hours > 2 {
			price += (hours - 2) * 10
		}
		if price > 100 {
			price = 100
		}
		total += price
	}
	fmt.Println(total)
}
`,
  board: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	for row := 0; row < n; row++ {
		for col := 0; col < n; col++ {
			if (row+col)%2 == 0 {
				fmt.Print("#")
			} else {
				fmt.Print(".")
			}
		}
		fmt.Println()
	}
}
`,
}
export default solutions
