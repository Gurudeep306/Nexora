import { GO_NUMS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const K = '\tvar k int\n\tfmt.Scan(&k)\n'

const solutions: PackSolutions = {
  windows: goMain([], `${K}${GO_NUMS}	for i := 0; i+k <= len(xs); i++ {
		fmt.Println(xs[i : i+k])
	}
`),
  'head-zero': goMain(['slices'], `${K}${GO_NUMS}	head := append(slices.Clone(xs[:k]), 0)
	fmt.Println(head)
	fmt.Println(xs)
`),
  'add-new': goMain(['slices'], `	s := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		s = addNew(s, x)
	}
	fmt.Println(s)
`, `func addNew(s []int, x int) []int {
	if slices.Contains(s, x) {
		return s
	}
	return append(s, x)
}`),
  'no-repeats': goMain([], `${GO_NUMS}	kept := xs[:0]
	for _, x := range xs {
		if len(kept) == 0 || x != kept[len(kept)-1] {
			kept = append(kept, x)
		}
	}
	fmt.Println(kept)
`),
}
export default solutions
