import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'clock-on': {
      starter: prog`
package main

import "fmt"

func moveOn(hour, minute *int, passed int) {
	// your code here
}

func main() {
	// This part reads hour, minute and passed.
	var hour, minute, passed int
	fmt.Scan(&hour, &minute, &passed)

	moveOn(&hour, &minute, passed)
	fmt.Println(hour, minute)
}
`,
      idiom: 'Go often hands back both instead: `func moveOn(…) (int, int)`. Then nothing changes unseen.',
    },
    'back-of-queue': {
      starter: prog`
package main

import "fmt"

func nextTurn(queue []int) {
	// your code here
}

func main() {
	// This part reads queue.
	queue := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		queue = append(queue, x)
	}

	nextTurn(queue)
	for _, x := range queue {
		fmt.Print(x, " ")
	}
	fmt.Println()
}
`,
      idiom: 'Shorter: `copy(queue, queue[1:])` moves all of them up in one step.',
    },
    pour: {
      starter: prog`
package main

import "fmt"

func pour(from, to *int, room int) {
	// your code here
}

func main() {
	// This part reads first, second and room.
	var first, second, room int
	fmt.Scan(&first, &second, &room)

	pour(&first, &second, room)
	fmt.Println(first, second)
}
`,
      idiom: '`min` is built in since Go 1.21. Before that it took an `if`.',
    },
    'in-place': {
      starter: prog`
package main

import (
	"fmt"
	"slices"
)

func inPlace(row []int) int {
	// this sorts the caller's own row
	slices.Sort(row)
	return 0 // your code here
}

func main() {
	// This part reads row.
	row := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		row = append(row, x)
	}

	fmt.Println(inPlace(row))
	for _, height := range row {
		fmt.Print(height, " ")
	}
	fmt.Println()
}
`,
      idiom: '`own := row` would not copy anything: both names would look at the same numbers.',
    },
  },
}
export default pack
