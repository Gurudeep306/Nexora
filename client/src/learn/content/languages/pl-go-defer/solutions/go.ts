import { GO_LINE, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  tags: goMain([], `	for w := ""; ; {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		fmt.Printf("<%s>\\n", w)
		defer fmt.Printf("</%s>\\n", w)
	}
`),
  report: goMain([], `	fmt.Println(sum())
`, `func sum() int {
	total, n := 0, 0
	defer func() { fmt.Println("read", n) }()
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		n++
		if x > 100 {
			return -1
		}
		total += x
	}
	return total
}`),
  at: goMain(['bufio', 'os', 'strings'], `	xs, places := line[int](), line[int]()
	for _, i := range places {
		x, err := at(xs, i)
		if err != nil {
			fmt.Println(err)
			continue
		}
		fmt.Println(x)
	}
`, `${GO_LINE}

func at(xs []int, i int) (int, error) {
	if i < 0 || i >= len(xs) {
		return 0, fmt.Errorf("no place %d", i)
	}
	return xs[i], nil
}`),
  jobs: goMain([], `	for n := 0; ; {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		run(n)
	}
`, `func job(n int) int {
	if n < 0 {
		panic("negative")
	}
	return 100 / n
}

func run(n int) {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("failed:", r)
		}
	}()
	fmt.Println(job(n))
}`),
}
export default solutions
