import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    joined: {
      starter: prog`
package main

import "fmt"

func joined(a, b []int) []int {
	fresh := make([]int, len(a)+len(b))
	// your code here
	return fresh
}

func show(xs []int) {
	for _, x := range xs {
		fmt.Print(x, " ")
	}
	fmt.Println()
}

func main() {
	// This part reads the two lists.
	var n, m int
	fmt.Scan(&n, &m)
	a, b := make([]int, n), make([]int, m)
	for i := range a {
		fmt.Scan(&a[i])
	}
	for i := range b {
		fmt.Scan(&b[i])
	}

	fresh := joined(a, b)
	show(a)
	show(b)
	show(fresh)
}
`,
      idiom: '`slices.Concat(a, b)` always makes a new list. `append(a, b...)` may write into the memory of a.',
    },
    photos: {
      starter: prog`
package main

import "fmt"

func main() {
	boxes := []int{0, 0, 0}
	photos := [][]int{}

	// This part reads one box after the other.
	for box := 0; ; {
		if _, err := fmt.Scan(&box); err != nil {
			break
		}
		boxes[box-1]++
		// your code here
	}

	for _, photo := range photos {
		fmt.Println(photo[0], photo[1], photo[2])
	}
}
`,
      idiom: '`slices.Clone(boxes)` copies in one step. Appending `boxes` itself would share its memory.',
    },
    highest: {
      starter: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	// This part reads the log.
	log := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		log = append(log, word)
	}

	best := []string{}
	// your code here
	fmt.Println(strings.Join(best, " "))
}
`,
      idiom: '`best = stack` keeps the length, but shares the memory: the next call would write its name into `best` too.',
    },
    named: {
      starter: prog`
package main

import "fmt"

func main() {
	holds := map[string]int{} // name -> number of its block

	// your code here
	// This part reads line by line: x is the name to change, y is new, none or a name.
	for x, y := "", ""; ; {
		if _, err := fmt.Scan(&x, &y); err != nil {
			break
		}
		holds[x] = 0
	}

	alive := map[int]bool{}
	// and here
	fmt.Println(len(alive))
}
`,
      idiom: 'The garbage collector asks the same question: which blocks can still be reached? The rest may go.',
    },
  },
}
export default pack
