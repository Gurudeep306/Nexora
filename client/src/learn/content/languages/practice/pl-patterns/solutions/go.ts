import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	for r := 1; r <= n; r++ {
		for c := 1; c <= r; c++ {
			fmt.Print(r)
		}
		fmt.Println()
	}
}
`,
  cross: prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if r == c || r+c == n+1 {
				fmt.Print("*")
			} else {
				fmt.Print(".")
			}
		}
		fmt.Println()
	}
}
`,
  bars: prog`
package main

import "fmt"

func main() {
	// This part reads sold.
	sold := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		sold = append(sold, x)
	}

	for _, books := range sold {
		fmt.Printf("%d ", books)
		for k := 0; k < books; k++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
  calendar: prog`
package main

import "fmt"

func main() {
	// This part reads first and days.
	var first, days int
	fmt.Scan(&first, &days)

	for blank := 1; blank < first; blank++ {
		fmt.Print("   ")
	}
	for day := 1; day <= days; day++ {
		fmt.Printf("%3d", day)
		if (day+first-1)%7 == 0 || day == days {
			fmt.Println()
		}
	}
}
`,
}
export default solutions
