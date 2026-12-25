import { GO_NUMS, GO_WORDS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  largest: goMain([], `${GO_NUMS}	if v, ok := largest(xs); ok {
		fmt.Println(v)
	} else {
		fmt.Println("none")
	}
`, `func largest(xs []int) (int, bool) {
	if len(xs) == 0 {
		return 0, false
	}
	best := xs[0]
	for _, x := range xs {
		if x > best {
			best = x
		}
	}
	return best, true
}`),
  garbage: goMain(['maps', 'slices', 'strings'], `	names := map[string]bool{}
	a, b := "", ""
	for {
		if _, err := fmt.Scan(&a, &b); err != nil {
			break
		}
		links[a] = append(links[a], b)
		names[a], names[b] = true, true
	}
	mark("main")
	lost := []string{}
	for _, x := range slices.Sorted(maps.Keys(names)) {
		if !marked[x] {
			lost = append(lost, x)
		}
	}
	if len(lost) == 0 {
		lost = []string{"nothing"}
	}
	fmt.Println(strings.Join(lost, " "))
`, `var links = map[string][]string{}
var marked = map[string]bool{}

func mark(x string) {
	if marked[x] {
		return
	}
	marked[x] = true
	for _, y := range links[x] {
		mark(y)
	}
}`),
  'in-place': goMain([], `${GO_NUMS}	kept := xs[:0]
	for _, x := range xs {
		if x > 0 {
			kept = append(kept, x)
		}
	}
	fmt.Println(kept, cap(kept) == cap(xs))
`),
  cache: goMain([], `	k := 0
	fmt.Scan(&k)
${GO_WORDS}	store := map[string]bool{}
	order := []string{}
	for _, w := range ws {
		if store[w] {
			fmt.Println("hit")
			continue
		}
		fmt.Println("miss")
		if len(order) == k {
			delete(store, order[0])
			order[0] = ""
			order = order[1:]
		}
		store[w] = true
		order = append(order, w)
	}
`),
}
export default solutions
