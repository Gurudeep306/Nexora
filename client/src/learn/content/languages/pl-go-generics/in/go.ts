import { GO_LINE, goMain, goMistake } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const READ = ['bufio', 'os', 'strings']

/* Generics. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-ge-func': prog`
func last[T any](xs []T) T { // @start,calla,callb
	return xs[len(xs)-1] // @runa,runb
}
a := []int{3, 8}   // @start
fmt.Println(last(a)) // @calla,runa
b := {=b}  // @start
fmt.Println(last(b)) // @callb,runb,after
`,
    'pl-go-ge-constraints': prog`
type day int       // @base
type number interface { // @check
	~int | ~float64  // @check
}
func sum[T number](xs []T) T { // @start,err,after
	var s T
	for _, x := range xs {
		s += x         // @after
	}
	return s
}
sum([]{=t}{}) // @start,err
`,
    'pl-go-ge-types': prog`
type stack[T any] struct {
	items []T // @start
}
func (s *stack[T]) push(x T) { // @push
	s.items = append( // @push
		s.items, x)     // @push
}
func (s *stack[T]) pop() (
	T, bool) {
	if len(s.items) == 0 {
		var zero T       // @empty
		return zero, false // @empty
	}
	// take the top one  @pop
	// and return it, true  @pop
}
// push {=v}, then pop  @start,after
`,
    'pl-go-ge-convert': prog`
func convert[A, B any]( // @start
	xs []A, f func(A) B) []B { // @start,make
	out := []B{}     // @make
	for _, x := range xs { // @loop
		y := f(x)          // @loop
		out = append(out, y) // @loop
	}
	return out
}
xs := strings.Fields( // @start
	"{=w}")            // @start
n := convert(xs, length)
fmt.Println(n) // @after
`,
  },
  syntax: {
    func: [
      'func last',
      ['[T any]', 'T is a type; any type will do'],
      '(xs ',
      ['[]T', 'a slice of that type'],
      ') ',
      ['T', 'and one value of it comes back'],
      ' { … }\n\n',
      ['last(names)', 'Go sees the type of names'],
      '\n',
      ['last[string](names)', 'or you write it yourself'],
    ],
    constraints: [
      'func f[T ',
      ['any', 'every type; you can only pass it around'],
      '](…)\nfunc f[T ',
      ['comparable', 'types with == and !='],
      '](…)\nfunc f[T ',
      ['cmp.Ordered', 'numbers and texts: with < as well'],
      '](…)\n\ntype number interface {\n\t',
      ['~int', 'int, and types made from it'],
      ' ',
      ['|', 'or'],
      ' ~float64\n}',
    ],
    types: [
      'type stack',
      ['[T any]', 'the parameter stands after the name'],
      ' struct {\n\titems []T\n}\n\nfunc (s ',
      ['*stack[T]', 'repeat the T, without any'],
      ') push(x T) { … }\n\nvar s ',
      ['stack[string]', 'here T must be written'],
      '\n\n',
      ['var zero T', 'the zero value of T'],
    ],
    convert: [
      'func convert[',
      ['A, B any', 'two types, which may differ'],
      '](xs []A, ',
      ['f func(A) B', 'a function from one to the other'],
      ') []B { … }\n\nn := convert(words, ',
      ['func(w string) int {', 'so A is string and B is int'],
      '\n\treturn len(w)\n})',
    ],
  },
  bridge: {},
  labs: {
    keys: {
      code: goMain([], `	price := map[string]int{"tea": 4}
	fmt.Printf("%T\\n", keys(price))
	fmt.Println(keys(price))
`, `func keys[K comparable, V any](m map[K]V) []K {
	ks := []K{}
	for k := range m {
		ks = append(ks, k)
	}
	return ks
}`),
      out: '[]string\n[tea]\n',
    },
    bigger: {
      code: goMain(['cmp'], `	fmt.Println(bigger("tea", "biscuits"))
	fmt.Println(bigger(2.5, 1.5))
`, `func bigger[T cmp.Ordered](a, b T) T {
	if a > b {
		return a
	}
	return b
}`),
      out: 'tea\n2.5\n',
    },
    set: {
      code: goMain([], `	s := set[string]{}
	s.add("tea")
	s.add("egg")
	s.add("tea")
	fmt.Println(len(s))
`, `type set[T comparable] map[T]bool

func (s set[T]) add(x T) { s[x] = true }`),
      out: '2\n',
    },
    itoa: {
      code: goMain(['strconv'], `	xs := convert([]int{1, 20}, strconv.Itoa)
	fmt.Printf("%q %T\\n", xs, xs)
`, `func convert[A, B any](xs []A, f func(A) B) []B {
	out := []B{}
	for _, x := range xs {
		out = append(out, f(x))
	}
	return out
}`),
      out: '["1" "20"] []string\n',
    },
  },
  breaks: {
    'two-types': goMistake({
      code: goMain([], `	n, f := 2, 2.5
	fmt.Println(pick(false, n, f))
`, `func pick[T any](first bool, a, b T) T {
	if first {
		return a
	}
	return b
}`),
      at: 'pick(false, n, f)',
      kind: 'compile',
      shows: 'main.go:14:29: in call to pick, type float64 of f does not match inferred type int for T\n',
      match: 'type float64 of f does not match inferred type int for T',
      why: 'a and b have the same T. n makes it an int, and then f does not fit.',
      fix: [['pick(false, n, f)', 'pick(false, float64(n), f)']],
      out: '2.5\n',
    }),
    'any-less': goMistake({
      code: goMain([], `	fmt.Println(smaller(8, 3))
`, `func smaller[T any](a, b T) T {
	if a < b {
		return a
	}
	return b
}`),
      at: '[T any]',
      kind: 'compile',
      shows: 'main.go:6:5: invalid operation: a < b (type parameter T cannot use operator <)\n',
      match: 'cannot use operator <',
      why: 'any lets in every type, also bools and maps. They have no <. So the body may not use it.',
      fix: [['import "fmt"', 'import (\n	"cmp"\n	"fmt"\n)'], ['[T any]', '[T cmp.Ordered]']],
      out: '3\n',
    }),
    'nil-t': goMistake({
      code: goMain([], `	x, ok := first([]int{})
	fmt.Println(x, ok)
`, `func first[T any](xs []T) (T, bool) {
	if len(xs) == 0 {
		return nil, false
	}
	return xs[0], true
}`),
      at: 'return nil, false',
      kind: 'compile',
      shows: 'main.go:7:10: cannot use nil as T value in return statement\n',
      match: 'cannot use nil as T value in return statement',
      why: 'T may be an int, and an int is never nil. The function must be right for every T.',
      fix: [['		return nil, false', '		var zero T\n		return zero, false']],
      out: '0 false\n',
    }),
    'no-infer': goMistake({
      code: goMain([], `	xs := newList()
	fmt.Println(len(xs))
`, `func newList[T any]() []T {
	return []T{}
}`),
      at: 'xs := newList()',
      kind: 'compile',
      shows: 'main.go:10:15: in call to newList, cannot infer T (declared at main.go:5:14)\n',
      match: 'in call to newList, cannot infer T',
      why: 'There is no argument, so nothing tells Go what the list should hold.',
      fix: [['xs := newList()', 'xs := newList[int]()']],
      out: '0\n',
    }),
  },
  arrange: {
    index: {
      before: 'package main\n\nimport "fmt"\n',
      lines: ['func index[T {{comparable|any}}](xs {{[]T|T}}, want T) int {', '\tfor i, x := range xs {', '\t\tif x == want {', '\t\t\treturn {{i|x}}', '\t\t}'],
      after: '\t}\n\treturn -1\n}\n\nfunc main() {\n\tws := []string{"tea", "egg", "oil"}\n\tfmt.Println(index(ws, "egg"), index(ws, "jam"))\n}',
      out: '1 -1\n',
    },
    fold: {
      before: 'package main\n\nimport "fmt"\n',
      lines: ['func fold[A, B any](xs []A, now B, f func(B, A) {{B|A}}) B {', '\tfor _, x := range xs {', '\t\tnow = f({{now|x}}, x)', '\t}', '\treturn {{now|xs}}', '}'],
      after: '\nfunc main() {\n\tws := []string{"tea", "milk", "egg"}\n\tn := fold(ws, 0, func(n int, w string) int { return n + len(w) })\n\tfmt.Println(n)\n}',
      out: '10\n',
    },
  },
  makes: {
    ends: {
      idiom: 'No result, no copy: like slices.Sort, it changes the slice in place.',
      starter: goMain(READ, `	nums, words := line[int](), line[string]()
	// your code here
	fmt.Println(nums)
	fmt.Println(words)
`, GO_LINE),
    },
    sums: {
      idiom: 'Look at `line` above: a generic function that reads any type. `fmt.Sscan` does the rest.',
      starter: goMain(READ, `	whole, dec := line[int](), line[float64]()
	// your code here
	fmt.Println(whole)
	fmt.Println(dec)
`, GO_LINE),
    },
    unique: {
      idiom: 'Many write `map[T]struct{}`: the empty struct takes no memory. The bool is easier to read.',
      starter: goMain(READ, `	nums, words := line[int](), line[string]()
	// your code here
	fmt.Println(nums)
	fmt.Println(words)
`, GO_LINE),
    },
    filter: {
      idiom: '`slices.DeleteFunc` is the library’s way, with the question turned around: true means delete.',
      starter: goMain(READ, `	nums, words := line[int](), line[string]()
	// your code here
	fmt.Println(nums)
	fmt.Println(words)
`, GO_LINE),
    },
  },
}
export default pack
