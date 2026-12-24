import { GO_NUMS, GO_TODO, goImports, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Slices in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-sl-window': prog`
a := [5]int{10, 20, 30, 40, 50} // @start
s := a[{=i}:{=j}]                      // @cut
fmt.Println(len(s), cap(s))     // @size
s[0] = 99                       // @write
fmt.Println(a[{=i}])               // @after
`,
    'pl-go-sl-append': prog`
a := []int{1, 2, 3, 4} // @start
s := a[:{=n}]             // @cut
s = append(s, 99)      // @add
fmt.Println(a)         // @after
fmt.Println(s)         // @after
`,
    'pl-go-sl-call': prog`
func add(s []int, x int) { // @call
	s[0] = 9               // @write
	s = append(s, x)       // @append
}

s := make([]int, 2, 4) // @start
s[0], s[1] = 1, 2      // @start
add(s, {=x})              // @call
fmt.Println(s)         // @after
`,
    'pl-go-sl-filter': prog`
xs := []int{{=xs}}   // @start
kept := xs[:0]        // @empty
for _, x := range xs {
	if x >= {=m} {       // @skip,keep
		kept = append(kept, x) // @keep
	}
}
fmt.Println(kept)     // @after
fmt.Println(xs)       // @after
`,
  },
  syntax: {
    cut: [
      's := a[',
      ['1:3', 'from place 1, up to but not including 3'],
      ']\n',
      ['a[:3]', 'the first three'],
      '\n',
      ['a[3:]', 'from place 3 to the end'],
      '\n',
      ['len(s)', 'how many items it sees'],
      '\n',
      ['cap(s)', 'how many it could see: up to the array’s end'],
    ],
    own: [
      ['t := s', 'a second window on the same array'],
      '\n',
      ['u := slices.Clone(s)', 'a new array with the same items'],
      '\n',
      ['v := a[:2:2]', 'cap ends at 2 as well: append has to move'],
      '\n',
      ['n := copy(t, u)', 'copies items over; n says how many'],
    ],
    'give-back': [
      'func add(',
      ['s []int', 'a copy of start, len and cap'],
      ', x int) ',
      ['[]int', 'the slice it hands back'],
      ' {\n\treturn ',
      ['append(s, x)', 'may live in a new array'],
      '\n}\n\n',
      ['s =', 'the caller keeps the new one'],
      ' add(s, 7)',
    ],
    delete: [
      ['s = s[1:]', 'without the first'],
      '\n',
      ['s = s[:len(s)-1]', 'without the last'],
      '\ns = ',
      ['slices.Delete(s, 1, 3)', 'without places 1 and 2; the rest moves up'],
      '\ns = slices.DeleteFunc(s, ',
      ['bad', 'your function: true for an item that goes'],
      ')',
    ],
  },
  bridge: {},
  labs: {
    reslice: {
      code: goMain([], `	a := []int{10, 20, 30, 40, 50}
	s := a[1:3]
	fmt.Println(len(s), cap(s))
	fmt.Println(s[:4])
`),
      out: '2 4\n[20 30 40 50]\n',
    },
    full: {
      code: goMain([], `	a := []int{1, 2, 3}
	x := append(a, 4)
	x[0] = 9
	fmt.Println(a[0])
	fmt.Println(x)
`),
      out: '1\n[9 2 3 4]\n',
    },
    'sort-inside': {
      code: goMain(['slices'], `	s := []int{3, 1, 2}
	tidy(s)
	fmt.Println(s)
`, `func tidy(s []int) {
	slices.Sort(s)
	s = append(s, 0)
	fmt.Println("tidy:", s)
}`),
      out: 'tidy: [1 2 3 0]\n[1 2 3]\n',
    },
    leftover: {
      code: goMain(['slices'], `	s := []int{1, 2, 3, 4}
	t := slices.Delete(s, 1, 3)
	fmt.Println(t)
	fmt.Println(s)
`),
      out: '[1 4]\n[1 4 0 0]\n',
    },
  },
  breaks: {
    'own-count': goMistake({
      code: goMain([], `	a := []int{10, 20, 30, 40, 50}
	s := a[2:5]
	fmt.Println(s[2])
`),
      at: 's[2]',
      kind: 'wrong',
      shows: '50\n',
      why: 'A slice counts its own items from 0. The 30 stands at place 2 of a, but at place 0 of s.',
      fix: [['s[2]', 's[0]']],
      out: '30\n',
    }),
    'two-plans': goMistake({
      code: goMain([], `	base := make([]int, 0, 4)
	base = append(base, 7)
	x := append(base, 1)
	y := append(base, 2)
	fmt.Println(x)
	fmt.Println(y)
`),
      at: ['append(base, 2)', 'append(base, 1)'],
      kind: 'wrong',
      shows: '[7 2]\n[7 2]\n',
      why: 'base has room behind its 7. The second append writes its 2 into the same place where the 1 was.',
      fix: [goImports([], ['slices']), ['append(base, 1)', 'append(slices.Clone(base), 1)'], ['append(base, 2)', 'append(slices.Clone(base), 2)']],
      out: '[7 1]\n[7 2]\n',
    }),
    empty: goMistake({
      code: goMain([], `	basket := []string{"tea", "milk"}
	empty(basket)
	fmt.Println(len(basket))
`, `func empty(s []string) []string {
	return s[:0]
}`),
      at: '	empty(basket)',
      kind: 'wrong',
      shows: '2\n',
      why: 'empty gives back a shorter slice, but nobody takes it. basket still has its own length, 2.',
      fix: [['	empty(basket)', '	basket = empty(basket)']],
      out: '0\n',
    }),
    'skip-one': goMistake({
      code: goMain(['slices'], `	xs := []int{5, 0, 0, 7}
	for i := 0; i < len(xs); i++ {
		if xs[i] == 0 {
			xs = slices.Delete(xs, i, i+1)
		}
	}
	fmt.Println(xs)
`),
      at: ['for i := 0', 'slices.Delete'],
      kind: 'wrong',
      shows: '[5 0 7]\n',
      why: 'After a Delete the next item stands at place i, and then i++ jumps over it. From back to front, nothing unread moves.',
      fix: [['for i := 0; i < len(xs); i++', 'for i := len(xs) - 1; i >= 0; i--']],
      out: '[5 7]\n',
    }),
  },
  arrange: {
    halves: {
      before: goOpen([], '\txs := []int{1, 2, 3, 4, 5}\n'),
      lines: ['\tmid := len(xs) / 2', '\tleft := xs[{{:mid|:mid+1}}]', '\tright := xs[{{mid:|mid+1:}}]', '\tfmt.Println(right)', '\tfmt.Println(left)'],
      after: '}',
      out: '[3 4 5]\n[1 2]\n',
      free: [[1, 2]],
    },
    pop: {
      before: goOpen([], '\ts := []int{4, 8, 6}\n'),
      lines: ['\ttop := s[{{len(s)-1|len(s)}}]', '\ts = s[{{:len(s)-1|1:}}]', '\tfmt.Println(top)', '\tfmt.Println(s)'],
      after: '}',
      out: '6\n[4 8]\n',
      free: [[1, 2]],
    },
  },
  makes: {
    windows: { idiom: 'Short names and `i+k <= len(xs)`: Go programmers cut slices instead of copying items.', starter: goMain([], `	var k int\n	fmt.Scan(&k)\n${GO_NUMS}${GO_TODO}`) },
    'head-zero': { idiom: '`slices.Concat(xs[:k], []int{0})` always builds a new slice, so nothing is shared.', starter: goMain([], `	var k int\n	fmt.Scan(&k)\n${GO_NUMS}${GO_TODO}`) },
    'add-new': {
      idiom: 'Take a slice, return a slice, as append does. For many items, a map finds repeats faster.',
      starter: goMain([], `	s := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		s = addNew(s, x)
	}
	fmt.Println(s)
`, `func addNew(s []int, x int) []int {
	// your code here
	return s
}`),
    },
    'no-repeats': { idiom: '`xs = slices.Compact(xs)` is the library’s way. For numbers in any order, sort them first.', starter: goMain([], `${GO_NUMS}${GO_TODO}`) },
  },
}
export default pack
