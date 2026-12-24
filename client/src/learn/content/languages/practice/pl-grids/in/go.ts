import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    edge: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads the grid g.
	var rows, cols int
	fmt.Scan(&rows, &cols)
	g := make([][]int, rows)
	for r := range g {
		g[r] = make([]int, cols)
		for c := range g[r] {
			fmt.Scan(&g[r][c])
		}
	}

	flowers := 0
	// your code here
	fmt.Println(flowers)
}
`,
      idiom: '`range` gives the position and the value at once: `r` for the question, `x` for the sum.',
    },
    snake: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads rows and cols.
	var rows, cols int
	fmt.Scan(&rows, &cols)

	for r := range rows {
		for c := range cols {
			house := r + c // your code here
			fmt.Print(house, " ")
		}
		fmt.Println()
	}
}
`,
      idiom: 'No slice is needed: one sum turns row and column into the number of the house.',
    },
    around: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads your seat, row and col, and the grid room.
	var row, col int
	fmt.Scan(&row, &col)
	var rows, cols int
	fmt.Scan(&rows, &cols)
	room := make([][]int, rows)
	for r := range room {
		room[r] = make([]int, cols)
		for c := range room[r] {
			fmt.Scan(&room[r][c])
		}
	}

	taken := 0
	// your code here
	fmt.Println(taken)
}
`,
      idiom: 'Also usual: loop from `max(0, row-1)` to `min(rows-1, row+1)`. Then no place outside is ever looked at.',
    },
    photo: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads the grid g.
	var rows, cols int
	fmt.Scan(&rows, &cols)
	g := make([][]int, rows)
	for r := range g {
		g[r] = make([]int, cols)
		for c := range g[r] {
			fmt.Scan(&g[r][c])
		}
	}

	// your code here
}
`,
      idiom: 'To keep the turned photo, fill a second grid: `turned[c][rows-1-r] = g[r][c]`.',
    },
  },
}
export default pack
