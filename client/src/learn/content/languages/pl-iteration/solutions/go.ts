import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, NUMS } from '../in/go'

const solutions: PackSolutions = {
  groups: main(
    [],
    NUMS +
      prog`
	i := 0
	for i < len(xs) {
		many := xs[i]
		i++
		sum := 0
		for range many {
			sum += xs[i]
			i++
		}
		fmt.Println(sum)
	}
`,
  ),
  winners: main(
    ['slices'],
    prog`
	var n int
	fmt.Scan(&n)
	rows := make([]row, n)
	for i := range rows {
		fmt.Scan(&rows[i].name)
	}
	for i := range rows {
		fmt.Scan(&rows[i].mark)
	}
	slices.SortStableFunc(rows, func(a, b row) int { return b.mark - a.mark })
	for i, r := range rows {
		fmt.Println(i+1, r.name)
	}
`,
    'type row struct {\n\tname string\n\tmark int\n}\n\n',
  ),
  sale: main(
    [],
    NUMS +
      prog`
	total := 0
	for _, price := range xs {
		if price < 100 {
			continue
		}
		fmt.Println(price - 10)
		total += price - 10
	}
	fmt.Println("total", total)
`,
  ),
  mirror: main(
    [],
    prog`
	var n, k int
	fmt.Scan(&n, &k)
	found := 0
	for x := n + 1; found < k; x++ {
		if turned(x) == x {
			fmt.Println(x)
			found++
		}
	}
`,
    prog`
func turned(x int) int {
	r := 0
	for x > 0 {
		r = r*10 + x%10
		x /= 10
	}
	return r
}

`,
  ),
  turns: main(
    ['iter'],
    prog`
	var a, b int
	fmt.Scan(&a, &b)
	first, stopFirst := iter.Pull(steps(a))
	defer stopFirst()
	second, stopSecond := iter.Pull(steps(b))
	defer stopSecond()
	for {
		x, okX := first()
		if okX {
			fmt.Println(x)
		}
		y, okY := second()
		if okY {
			fmt.Println(y)
		}
		if !okX && !okY {
			break
		}
	}
`,
    prog`
func steps(x int) iter.Seq[int] {
	return func(yield func(int) bool) {
		for yield(x) && x != 1 {
			if x%2 == 0 {
				x /= 2
			} else {
				x = 3*x + 1
			}
		}
	}
}

`,
  ),
}
export default solutions
