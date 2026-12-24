import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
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
	for r, row := range g {
		for c, x := range row {
			if r == 0 || r == rows-1 || c == 0 || c == cols-1 {
				flowers += x
			}
		}
	}
	fmt.Println(flowers)
}
`,
  snake: prog`
package main

import "fmt"

func main() {
	// This part reads rows and cols.
	var rows, cols int
	fmt.Scan(&rows, &cols)

	for r := range rows {
		for c := range cols {
			house := r*cols + c + 1
			if r%2 == 1 {
				house = r*cols + (cols - c)
			}
			fmt.Print(house, " ")
		}
		fmt.Println()
	}
}
`,
  around: prog`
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
	for r := row - 1; r <= row+1; r++ {
		for c := col - 1; c <= col+1; c++ {
			inside := r >= 0 && r < rows && c >= 0 && c < cols
			own := r == row && c == col
			if inside && !own {
				taken += room[r][c]
			}
		}
	}
	fmt.Println(taken)
}
`,
  photo: prog`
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

	for c := 0; c < cols; c++ {
		for r := rows - 1; r >= 0; r-- {
			fmt.Print(g[r][c], " ")
		}
		fmt.Println()
	}
}
`,
}
export default solutions
