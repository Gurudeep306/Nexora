import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    rounds: {
      starter: prog`
package main

import "fmt"

func rounds(n int) int {
	return n // your code here
}

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(rounds(n))
}
`,
      idiom: '`(n + 1) / 2` is how whole division rounds up. You will use it for pages, buses and boxes.',
    },
    brackets: {
      starter: prog`
package main

import "fmt"

func draw(n int) {
	// your code here
}

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	draw(n)
	fmt.Println()
}
`,
      idiom: 'What stands before the call happens on the way in, what stands after it on the way out.',
    },
    mirror: {
      starter: prog`
package main

import "fmt"

func same(word string) bool {
	return len(word) == 1 // your code here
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
      idiom: '`word[1:last]` copies no letters. It is only a new view of the same text.',
    },
    'exact-change': {
      starter: prog`
package main

import "fmt"

func canPay(notes []int, i int, price int) bool {
	return i == len(notes) || price == 0 // your code here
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
      idiom: 'This is the subset sum problem. Every further note can double the number of choices.',
    },
  },
}
export default pack
