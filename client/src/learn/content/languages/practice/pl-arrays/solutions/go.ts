import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
package main

import "fmt"

func main() {
	// This part reads road.
	road := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		road = append(road, x)
	}

	hills := 0
	for i := 1; i < len(road)-1; i++ {
		if road[i] > road[i-1] && road[i] > road[i+1] {
			hills++
		}
	}
	fmt.Println(hills)
}
`,
  'slot-in': prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	// This part reads child and line.
	var child int
	fmt.Scan(&child)
	line := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		line = append(line, x)
	}

	at := 0
	for at < len(line) && line[at] <= child {
		at++
	}
	line = slices.Insert(line, at, child)
	for _, height := range line {
		fmt.Print(height, " ")
	}
	fmt.Println()
}
`,
  counter: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	// This part reads digits.
	digits := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		digits = append(digits, x)
	}

	i := len(digits) - 1
	for i >= 0 && digits[i] == 9 {
		digits[i] = 0
		i--
	}
	if i >= 0 {
		digits[i]++
	} else {
		digits = slices.Insert(digits, 0, 1)
	}
	for _, digit := range digits {
		fmt.Print(digit, " ")
	}
	fmt.Println()
}
`,
  'fair-cut': prog`
package main

import "fmt"

func main() {
	// This part reads pieces.
	pieces := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		pieces = append(pieces, x)
	}

	total := 0
	for _, piece := range pieces {
		total += piece
	}
	left, cut := 0, 0
	for i, piece := range pieces {
		left += piece
		if left == total-left {
			cut = i + 1
			break
		}
	}
	if cut > 0 {
		fmt.Println(cut)
	} else {
		fmt.Println("none")
	}
}
`,
}
export default solutions
