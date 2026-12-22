import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read } from '../in/go'

const solutions: PackSolutions = {
  'col-sums': main(
    read +
      prog`
	for c := 0; c < cols; c++ {
		total := 0
		for r := 0; r < rows; r++ {
			total += g[r][c]
		}
		fmt.Println(total)
	}
`,
  ),
  reshape: main(prog`
	var width int
	fmt.Scan(&width)
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	for i, x := range xs {
		fmt.Print(x, " ")
		if (i+1)%width == 0 {
			fmt.Println()
		}
	}
`),
  peak: main(
    read +
      prog`
	br, bc := 0, 0
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if g[r][c] > g[br][bc] {
				br, bc = r, c
			}
		}
	}
	fmt.Println(br, bc)
`,
  ),
}
export default solutions
