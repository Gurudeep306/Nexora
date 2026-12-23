import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'last-empty': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads customers.
	customers := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		customers = append(customers, x)
	}

	// your code here
}
`,
      idiom: 'Make a name just outside the loop that needs it, and not one block further out.',
    },
    cinema: {
      starter: prog`
package main

import "fmt"

var inside = 0

func enter() {
	// your code here
}

func leave() {
	// your code here
}

func main() {
	// This part reads moves.
	moves := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		moves = append(moves, x)
	}

	for _, move := range moves {
		if move == 1 {
			enter()
		} else {
			leave()
		}
	}
	fmt.Println(inside)
}
`,
      idiom: 'A name in small letters, like `inside`, stays private to its package.',
    },
    'best-week': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads weeks and km.
	var weeks int
	fmt.Scan(&weeks)
	km := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		km = append(km, x)
	}

	// your code here
}
`,
      idiom: 'A slice takes a week in one piece: `km[week*4 : week*4+4]`.',
    },
    bell: {
      starter: prog`
package main

import "fmt"

func ring(now int) bool {
	return now >= 0 // your code here
}

func main() {
	// This part reads presses.
	presses := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		presses = append(presses, x)
	}

	rings := 0
	for _, now := range presses {
		if ring(now) {
			rings++
		}
	}
	fmt.Println(rings)
}
`,
      idiom: 'A closure would keep `last` to itself. You meet it at the end of this stage.',
    },
  },
}
export default pack
