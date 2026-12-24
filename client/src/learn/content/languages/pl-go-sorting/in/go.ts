import { GO_NUMS, GO_TODO, GO_WORDS, goImports, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const PLAYER = `type player struct {
	name   string
	points int
}`
const PERSON = `type person struct {
	name string
	age  int
}`

/* Sorting and searching. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-so-sort': prog`
a := []int{{=xs}} // @start
b := a              // @start
slices.Sort(a)      // @sort,sorted
fmt.Println(b[0])   // @after
`,
    'pl-go-so-compare': prog`
ws := strings.Fields( // @start
	"{=w}")          // @start
slices.SortFunc(ws, // @call
	func(a, b string) int { // @call
		return cmp.Compare( // @call
			len(a), len(b)) // @call
	})
fmt.Println(ws)     // @after
`,
    'pl-go-so-ties': prog`
type player struct { // @start
	name   string      // @start
	points int         // @start
}                   // @start
// the function for SortFunc:
func order(a, b player) int {
	return cmp.Or(
		cmp.Compare( // @points
			b.points, a.points), // @points
		cmp.Compare( // @name
			a.name, b.name)) // @name
}
// a before b if below 0  @after
`,
    'pl-go-so-search': prog`
xs := []int{3, 8, 12, 17, // @start
	25, 31, 40}         // @start
i, found := slices. // @look
	BinarySearch(xs, {=x}) // @look
fmt.Println(i, found) // @after
`,
  },
  syntax: {
    sort: [
      ['slices.Sort(xs)', 'small to large, in place'],
      '\n',
      ['slices.Reverse(xs)', 'turns the slice around, in place'],
      '\nxs = ',
      ['slices.Compact(xs)', 'one of each group of equal neighbours'],
      '\nlo, hi := ',
      ['slices.Min(xs), slices.Max(xs)', 'the ends, without sorting'],
      '\nys := ',
      ['slices.Clone(xs)', 'a copy, so xs can stay as it is'],
    ],
    func: [
      ['slices.SortFunc', 'sorts with your own comparison'],
      '(ws, func(',
      ['a, b string', 'any two items of the slice'],
      ') ',
      ['int', 'below 0: a first; above 0: b first; 0: equal'],
      ' {\n\treturn ',
      ['cmp.Compare(len(a), len(b))', 'gives −1, 0 or 1'],
      '\n})',
    ],
    or: [
      'slices.SortFunc(xs, func(a, b player) int {\n\treturn ',
      ['cmp.Or', 'the first result that is not 0'],
      '(\n\t\t',
      ['cmp.Compare(b.points, a.points)', 'b before a: large to small'],
      ',\n\t\t',
      ['cmp.Compare(a.name, b.name)', 'only counts if the points are equal'],
      ',\n\t)\n})',
    ],
    search: [
      ['i', 'its place, or the place where it would go'],
      ', ',
      ['found', 'whether it is there'],
      ' := slices.BinarySearch(',
      ['xs', 'must be sorted from small to large'],
      ', x)\nxs = ',
      ['slices.Insert(xs, i, x)', 'puts x at place i; the rest moves up'],
      '\nok := ',
      ['slices.Contains(xs, x)', 'for unsorted slices: looks at every item'],
    ],
  },
  bridge: {},
  labs: {
    texts: {
      code: goMain(['slices'], `	ws := []string{"file10", "file9", "Zoo"}
	slices.Sort(ws)
	fmt.Println(ws)
`),
      out: '[Zoo file10 file9]\n',
    },
    'swap-ab': {
      code: goMain(['cmp', 'slices'], `	xs := []int{4, 1, 8}
	slices.SortFunc(xs, func(a, b int) int {
		return cmp.Compare(b, a)
	})
	fmt.Println(xs)
`),
      out: '[8 4 1]\n',
    },
    stable: {
      code: goMain(['cmp', 'slices'], `	ws := []string{"fig", "egg", "date", "kiwi"}
	slices.Sort(ws)
	slices.SortStableFunc(ws, func(a, b string) int {
		return cmp.Compare(len(a), len(b))
	})
	fmt.Println(ws)
`),
      out: '[egg fig date kiwi]\n',
    },
    'first-equal': {
      code: goMain(['slices'], `	xs := []int{2, 5, 5, 5, 9}
	i, found := slices.BinarySearch(xs, 5)
	fmt.Println(i, found)
`),
      out: '1 true\n',
    },
  },
  breaks: {
    'no-result': goMistake({
      code: goMain(['slices'], `	xs := []int{5, 2, 8}
	ys := slices.Sort(xs)
	fmt.Println(ys)
`),
      at: 'slices.Sort',
      kind: 'compile',
      shows: 'main.go:10:8: slices.Sort(xs) (no value) used as value\n',
      match: 'slices.Sort(xs) (no value) used as value',
      why: 'Sort works in place and returns nothing, so there is no value for ys. Go refuses the line.',
      fix: [['	ys := slices.Sort(xs)\n	fmt.Println(ys)', '	slices.Sort(xs)\n	fmt.Println(xs)']],
      out: '[2 5 8]\n',
    }),
    'yes-no': goMistake({
      code: goMain(['slices'], `	ws := []string{"plum", "fig", "banana"}
	slices.SortFunc(ws, func(a, b string) bool {
		return len(a) < len(b)
	})
	fmt.Println(ws)
`),
      at: 'func(a, b string) bool',
      kind: 'compile',
      shows: 'main.go:10:22: type func(a string, b string) bool of func(a, b string) bool {…} does not match inferred type func(a string, b string) int for func(a E, b E) int\n',
      match: 'does not match inferred type',
      why: 'SortFunc wants a number, not yes or no. With a bool it could not tell “equal” from “b first”.',
      fix: [goImports(['slices'], ['cmp', 'slices']), ['b string) bool', 'b string) int'], ['len(a) < len(b)', 'cmp.Compare(len(a), len(b))']],
      out: '[fig plum banana]\n',
    }),
    'wrong-key': goMistake({
      code: goMain(['cmp', 'slices'], `	xs := []player{{"mina", 7}, {"asha", 7}, {"ravi", 9}}
	slices.SortFunc(xs, func(a, b player) int {
		return cmp.Or(
			cmp.Compare(a.name, b.name),
			cmp.Compare(b.points, a.points),
		)
	})
	fmt.Println(xs)
`, PLAYER),
      at: ['a.name', 'b.points'],
      kind: 'wrong',
      shows: '[{asha 7} {mina 7} {ravi 9}]\n',
      why: 'The names are all different, so the first question always decides. The points are never needed.',
      fix: [['			cmp.Compare(a.name, b.name),\n			cmp.Compare(b.points, a.points),', '			cmp.Compare(b.points, a.points),\n			cmp.Compare(a.name, b.name),']],
      out: '[{ravi 9} {asha 7} {mina 7}]\n',
    }),
    unsorted: goMistake({
      code: goMain(['slices'], `	xs := []int{9, 4, 7}
	_, found := slices.BinarySearch(xs, 9)
	fmt.Println(found)
`),
      at: 'BinarySearch',
      kind: 'wrong',
      shows: 'false\n',
      why: 'The middle is 4, so it goes on to the right. The 9 stands on the left. This search needs a sorted slice.',
      fix: [['	_, found', '	slices.Sort(xs)\n	_, found']],
      out: 'true\n',
    }),
  },
  arrange: {
    longest: {
      before: goOpen(['cmp', 'slices'], '\tws := []string{"plum", "fig", "banana"}\n'),
      lines: ['\tslices.{{SortFunc|Sort}}(ws, func(a, b string) int {', '\t\treturn cmp.Compare(len({{b|a}}), len({{a|b}}))', '\t})', '\tfmt.Println(ws)'],
      after: '}',
      out: '[banana plum fig]\n',
    },
    oldest: {
      before: goOpen(['cmp', 'slices'], '\txs := []person{{"mina", 12}, {"ravi", 15}, {"asha", 12}}\n', PERSON),
      lines: ['\tslices.SortFunc(xs, func(a, b person) int {', '\t\tbyAge := cmp.Compare({{b.age|a.age}}, a.age)', '\t\tbyName := cmp.Compare(a.name, {{b.name|a.name}})', '\t\treturn cmp.Or({{byAge|byName}}, byName)', '\t})', '\tfmt.Println(xs)'],
      after: '}',
      out: '[{ravi 15} {asha 12} {mina 12}]\n',
      free: [[1, 2]],
    },
    insert: {
      before: goOpen(['slices'], '\txs := []int{2, 5, 9}\n\tfor _, x := range []int{7, 5} {\n'),
      lines: ['\t\ti, found := slices.BinarySearch(xs, {{x|i}})', '\t\tif {{!found|found}} {', '\t\t\txs = slices.Insert(xs, {{i|x}}, x)', '\t\t}'],
      after: '\t}\n\tfmt.Println(xs)\n}',
      out: '[2 5 7 9]\n',
    },
  },
  makes: {
    down: { idiom: 'Sort, then Compact: together they are Go’s way to remove repeats from a slice.', starter: goMain([], `${GO_NUMS}${GO_TODO}	fmt.Println(xs)\n`) },
    'any-case': { idiom: 'Many words? Then make the small-letter forms once and keep them, instead of anew for each comparison.', starter: goMain([], `${GO_WORDS}${GO_TODO}	fmt.Println(ws)\n`) },
    'most-common': {
      idiom: '`slices.SortedFunc(maps.Keys(n), …)` takes the keys and sorts them in one call.',
      starter: goMain([], `	n := map[string]int{}
	for w := ""; ; {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		n[w]++
	}
	// your code here
	fmt.Println(n)
`),
    },
    between: { idiom: 'Half-open ranges again: from the first place that counts to the first that does not.', starter: goMain([], `	var lo, hi int\n	fmt.Scan(&lo, &hi)\n${GO_NUMS}${GO_TODO}`) },
  },
}
export default pack
