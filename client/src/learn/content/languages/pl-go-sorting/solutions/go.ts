import { GO_NUMS, GO_WORDS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  down: goMain(['slices'], `${GO_NUMS}	slices.Sort(xs)
	xs = slices.Compact(xs)
	slices.Reverse(xs)
	fmt.Println(xs)
`),
  'any-case': goMain(['cmp', 'slices', 'strings'], `${GO_WORDS}	slices.SortFunc(ws, func(a, b string) int {
		return cmp.Compare(strings.ToLower(a), strings.ToLower(b))
	})
	fmt.Println(ws)
`),
  'most-common': goMain(['cmp', 'slices'], `	n := map[string]int{}
	for w := ""; ; {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		n[w]++
	}
	words := []string{}
	for w := range n {
		words = append(words, w)
	}
	slices.SortFunc(words, func(a, b string) int {
		return cmp.Or(cmp.Compare(n[b], n[a]), cmp.Compare(a, b))
	})
	for _, w := range words {
		fmt.Println(w, n[w])
	}
`),
  between: goMain(['slices'], `	var lo, hi int
	fmt.Scan(&lo, &hi)
${GO_NUMS}	i, _ := slices.BinarySearch(xs, lo)
	j, _ := slices.BinarySearch(xs, hi+1)
	fmt.Println(j - i)
`),
}
export default solutions
