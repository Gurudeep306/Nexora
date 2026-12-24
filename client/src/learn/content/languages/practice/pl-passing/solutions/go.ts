import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
package main

import "fmt"

func moveOn(hour, minute *int, passed int) {
	*minute += passed
	if *minute >= 60 {
		*minute -= 60
		*hour = (*hour + 1) % 24
	}
}

func main() {
	// This part reads hour, minute and passed.
	var hour, minute, passed int
	fmt.Scan(&hour, &minute, &passed)

	moveOn(&hour, &minute, passed)
	fmt.Println(hour, minute)
}
`,
  'back-of-queue': prog`
package main

import "fmt"

func nextTurn(queue []int) {
	first := queue[0]
	for i := 1; i < len(queue); i++ {
		queue[i-1] = queue[i]
	}
	last := len(queue) - 1
	queue[last] = first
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
  pour: prog`
package main

import "fmt"

func pour(from, to *int, room int) {
	amount := min(*from, room-*to)
	*from -= amount
	*to += amount
}

func main() {
	// This part reads first, second and room.
	var first, second, room int
	fmt.Scan(&first, &second, &room)

	pour(&first, &second, room)
	fmt.Println(first, second)
}
`,
  'in-place': prog`
package main

import (
	"fmt"
	"slices"
)

func inPlace(row []int) int {
	own := slices.Clone(row)
	slices.Sort(own)
	count := 0
	for i := range row {
		if own[i] == row[i] {
			count++
		}
	}
	return count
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
}
export default solutions
