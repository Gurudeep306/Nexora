import { GO_LINE, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const READ = ['bufio', 'os', 'strings']

const solutions: PackSolutions = {
  ends: goMain(READ, `	nums, words := line[int](), line[string]()
	swapEnds(nums)
	swapEnds(words)
	fmt.Println(nums)
	fmt.Println(words)
`, `${GO_LINE}

func swapEnds[T any](xs []T) {
	n := len(xs) - 1
	xs[0], xs[n] = xs[n], xs[0]
}`),
  sums: goMain(READ, `	whole, dec := line[int](), line[float64]()
	fmt.Println(sum(whole))
	fmt.Println(sum(dec))
`, `${GO_LINE}

type number interface {
	~int | ~float64
}

func sum[T number](xs []T) T {
	var s T
	for _, x := range xs {
		s += x
	}
	return s
}`),
  unique: goMain(READ, `	fmt.Println(unique(line[int]()))
	fmt.Println(unique(line[string]()))
`, `${GO_LINE}

type set[T comparable] map[T]bool

func (s set[T]) add(x T) bool {
	if s[x] {
		return false
	}
	s[x] = true
	return true
}

func unique[T comparable](xs []T) []T {
	seen := set[T]{}
	out := []T{}
	for _, x := range xs {
		if seen.add(x) {
			out = append(out, x)
		}
	}
	return out
}`),
  filter: goMain(READ, `	nums, words := line[int](), line[string]()
	fmt.Println(filter(nums, func(n int) bool { return n%2 == 0 }))
	fmt.Println(filter(words, func(w string) bool { return len(w) > 3 }))
`, `${GO_LINE}

func filter[T any](xs []T, keep func(T) bool) []T {
	out := []T{}
	for _, x := range xs {
		if keep(x) {
			out = append(out, x)
		}
	}
	return out
}`),
}
export default solutions
