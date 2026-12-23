import { GO_TODO, goImports, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const CARD = 'type card struct{ stamps int }'
const ACCOUNT = `type account struct {
	balance int
	moves   int
}`

/** The start of "Balance and moves": it reads, and prints at the end. */
const ACCOUNTS = goMain(['maps', 'slices'], `	accounts := map[string]account{}
	name, amount := "", 0
	for {
		if _, err := fmt.Scan(&name, &amount); err != nil {
			break
		}
		// your code here
	}
	for _, name := range slices.Sorted(maps.Keys(accounts)) {
		a := accounts[name]
		fmt.Println(name, a.balance, "in", a.moves)
	}
`, ACCOUNT)

/* Maps in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-mp-ok': prog`
price := map[string]int{ // @start
	"tea":   20,         // @start
	"water": 0,          // @start
}
v, ok := price["{=k}"]    // @look
fmt.Println(v, ok)       // @result
// only ok tells the two apart  @after
`,
    'pl-go-mp-group': prog`
words := strings.Fields(  // @start
	"{=w}")                 // @start
groups := map[int][]string{} // @start
for _, w := range words {
	n := len(w)
	groups[n] = append(      // @put
		groups[n], w)        // @read,put
}
fmt.Println(groups)       // @after
`,
    'pl-go-mp-order': prog`
age := map[string]int{    // @start
	"ravi": 12, "asha": 11, // @start
	"mina": 13,             // @start
}
names := []string{}
for n := range age {      // @walk
	names = append(names, n) // @walk
}
slices.Sort(names)        // @sort
for _, n := range names {
	fmt.Println(n, age[n])  // @print
}
`,
    'pl-go-mp-copy': prog`
type card struct{ stamps int }

cards := map[string]card{ // @start
	"asha": {{=n}},          // @start
	"ravi": {5},          // @start
}
c := cards["asha"]        // @get
c.stamps++                // @change
fmt.Println(
	cards["asha"].stamps) // @look
cards["asha"] = c         // @put
fmt.Println(
	cards["asha"].stamps) // @after
`,
  },
  syntax: {
    ok: [
      ['v', 'the value, or a zero if there is none'],
      ', ',
      ['ok', 'true if the key is there'],
      ' := price["cake"]\n\nif ',
      ['p, ok := price["tea"]', 'both can be made right inside the if'],
      '; ',
      ['ok', 'the question the if asks'],
      ' {\n\tfmt.Println(p)\n}\n',
      ['delete(price, "tea")', 'takes a key out; a missing one is fine'],
    ],
    group: [
      'groups := map[int]',
      ['[]string', 'each value is a slice of words'],
      '{}\n',
      ['groups[n] =', 'put the longer slice back'],
      ' append(',
      ['groups[n]', 'the slice so far, or an empty one'],
      ', w)\n\n',
      ['count[w]++', 'the same idea with numbers: from 0 to 1'],
    ],
    sorted: [
      'names := []string{}\nfor ',
      ['n', 'one name: range gives only the key'],
      ' := range age {\n\tnames = append(names, n)\n}\n',
      ['slices.Sort(names)', 'the order comes from here'],
      '\n\n',
      ['maps.Keys(age)', 'all keys, in no order'],
      '\n',
      ['slices.Sorted(maps.Keys(age))', 'collects and sorts in one go'],
    ],
    back: [
      ['c := cards["asha"]', 'a copy of the card'],
      '\n',
      ['c.stamps++', 'changes the copy'],
      '\n',
      ['cards["asha"] = c', 'puts it back into the map'],
      '\n\n',
      ['b := maps.Clone(cards)', 'a second map with the same keys and values'],
    ],
  },
  bridge: {},
  labs: {
    'nil-map': {
      code: goMain([], `	var m map[string]int
	v, ok := m["x"]
	fmt.Println(v, ok, len(m))
`),
      out: '0 false 0\n',
    },
    reading: {
      code: goMain([], `	m := map[string]int{}
	m["a"] += 2
	fmt.Println(m["b"])
	fmt.Println(len(m), "key")
`),
      out: '0\n1 key\n',
    },
    println: {
      code: goMain([], `	m := map[string]int{}
	m["c"] = 3
	m["a"] = 1
	m["b"] = 2
	fmt.Println(m)
`),
      out: 'map[a:1 b:2 c:3]\n',
    },
    'second-name': {
      code: goMain([], `	a := map[string]int{"x": 1}
	b := a
	b["y"] = 2
	fmt.Println(len(a))
`),
      out: '2\n',
    },
  },
  breaks: {
    free: goMistake({
      code: goMain([], `	price := map[string]int{
		"tea":   20,
		"water": 0,
	}
	p := price["water"]
	if p == 0 {
		fmt.Println("not sold")
	} else {
		fmt.Println("water costs", p)
	}
`),
      at: ['if p == 0', 'p := price'],
      kind: 'wrong',
      shows: 'not sold\n',
      why: 'The value 0 can mean “free” or “no such key”. Only ok knows which of the two it is.',
      fix: [['p := price["water"]', 'p, ok := price["water"]'], ['if p == 0', 'if !ok']],
      out: 'water costs 0\n',
    }),
    'nil-write': goMistake({
      code: goMain([], `	var visits map[string]int
	visits["asha"]++
	fmt.Println(visits["asha"])
`),
      at: ['var visits', 'visits["asha"]++'],
      kind: 'runtime',
      shows: 'panic: assignment to entry in nil map\n\ngoroutine 1 [running]:\nmain.main()\n\tmain.go:7\nexit status 2\n',
      match: 'assignment to entry in nil map',
      why: 'var gives visits a name and a type, but no table. Reading would work. Writing has nowhere to go.',
      fix: [['var visits map[string]int', 'visits := map[string]int{}']],
      out: '1\n',
    }),
    'empty-names': goMistake({
      code: goMain(['slices'], `	age := map[string]int{"ravi": 12, "asha": 11}
	names := make([]string, len(age))
	for n := range age {
		names = append(names, n)
	}
	slices.Sort(names)
	fmt.Printf("%q\\n", names)
`),
      at: 'make([]string',
      kind: 'wrong',
      shows: '["" "" "asha" "ravi"]\n',
      why: 'make built a slice that already has two empty texts. append adds the names behind them.',
      fix: [['make([]string, len(age))', 'make([]string, 0, len(age))']],
      out: '["asha" "ravi"]\n',
    }),
    'in-place': goMistake({
      code: goMain([], `	cards := map[string]card{"asha": {3}}
	cards["asha"].stamps++
	fmt.Println(cards["asha"].stamps)
`, CARD),
      at: 'stamps++',
      kind: 'compile',
      shows: 'main.go:9:2: cannot assign to struct field cards["asha"].stamps in map\n',
      match: 'cannot assign to struct field cards["asha"].stamps in map',
      why: 'cards["asha"] is a copy with no name. A change to it would be lost at once, so Go refuses the line.',
      fix: [['	cards["asha"].stamps++', '	c := cards["asha"]\n	c.stamps++\n	cards["asha"] = c']],
      out: '4\n',
    }),
  },
  arrange: {
    'by-letter': {
      before: goOpen([], '\tgroups := map[string][]string{}\n'),
      lines: ['\tfor _, w := range []string{"tea", "egg", "tin"} {', '\t\tk := w[{{:1|1:}}]', '\t\tgroups[k] = append({{groups[k]|nil}}, w)', '\t}', '\tfmt.Println(groups)'],
      after: '}',
      out: 'map[e:[egg] t:[tea tin]]\n',
    },
    'sorted-walk': {
      before: goOpen(['maps', 'slices'], '\tprice := map[string]int{"pen": 5, "ink": 3}\n'),
      lines: ['\tnames := slices.Sorted({{maps.Keys|maps.Values}}(price))', '\tfor _, n := range {{names|price}} {', '\t\tfmt.Println(n, price[{{n|"pen"}}])', '\t}'],
      after: '}',
      out: 'ink 3\npen 5\n',
    },
  },
  makes: {
    prices: {
      idiom: '`if p, ok := price[want]; ok {` asks and answers in one line.',
      starter: goMain([], `	n := 0
	fmt.Scan(&n)
	price := map[string]int{}
	for range n {
		name, p := "", 0
		fmt.Scan(&name, &p)
		price[name] = p
	}
	want := ""
	for {
		if _, err := fmt.Scan(&want); err != nil {
			break
		}
		// your code here
	}
`),
    },
    'by-length': {
      idiom: '`groups[k] = append(groups[k], w)`, without an if. Any order of keys: `slices.Sorted(maps.Keys(groups))`.',
      starter: goMain([], `	groups := map[int][]string{}
	w := ""
	for {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		// your code here
	}
	fmt.Println(len(groups))
`),
    },
    totals: {
      idiom: '`for _, n := range slices.Sorted(maps.Keys(total))` does the last steps in one line.',
      starter: goMain([], `	total := map[string]int{}
	name, points := "", 0
	for {
		if _, err := fmt.Scan(&name, &points); err != nil {
			break
		}
		// your code here
	}
	fmt.Println(len(total))
`),
    },
    accounts: { idiom: 'Out, change, back for small records. For big ones, many use a map of pointers.', starter: ACCOUNTS },
  },
}
export default pack
