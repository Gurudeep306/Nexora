import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Maps in Go, and maps used as sets. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main, with the packages it uses. */
export const main = (body: string, ...use: string[]) => {
  const all = ['fmt', ...use].sort().map((u) => `"${u}"`)
  return `package main\n\nimport ${all.length > 1 ? `(\n\t${all.join('\n\t')}\n)` : all[0]}\n\nfunc main() {\n${body}}\n`
}
/** The same program up to where the lines to arrange go. */
const open = (body = '', ...use: string[]) => main(body, ...use).slice(0, -'\n}\n'.length)

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-map-put': prog`
m := map[string]int{}   // @start
for _, key := range keys {
	// key picks a bucket  @hash
	m[key] = value      // @put
}
fmt.Println(len(m))     // @after
`,
    'pl-set-add': prog`
seen := map[int]bool{}  // @start
for _, x := range xs {
	seen[x] = true      // @add
}
fmt.Println(len(seen))  // @after
`,
    'pl-map-count': prog`
count := map[rune]int{} // @start
for _, c := range word {
	count[c]++          // @count
}
// count is ready         @after
`,
    'pl-map-tree': prog`
names := []string{}     // @start
for name := range marks {
	names = append(names, name)
}
slices.Sort(names)      // @sort
for _, name := range names { // @after
	fmt.Println(name)
}
`,
    'pl-map-get': prog`
// key picks a bucket     @start,hash
// then == inside it      @equal,found
if _, ok := m[key]; ok {
	fmt.Println("yes")
} else {
	fmt.Println("no")   // @missing
}
`,
  },
  syntax: {
    maps: [
      'marks := map[',
      ['string', 'the type of the keys'],
      ']',
      ['int', 'the type of the values'],
      '{}\n',
      ['marks["asha"] = 91', 'put, or replace what was there'],
      '\nfmt.Println(',
      ['marks["asha"]', 'get; 0 if it is missing'],
      ')\n',
      ['v, ok', 'the value, and whether the key was there'],
      ' := marks["john"]\nfmt.Println(v, ok)\n',
      ['delete(marks, "asha")', 'take the key out'],
    ],
    sets: [
      'seen := ',
      ['map[int]bool{}', 'Go has no set: a map to true does it'],
      '\n',
      ['seen[3] = true', 'put it in'],
      '\nif ',
      ['seen[3]', 'a missing key reads as false'],
      ' {\n\tfmt.Println(',
      ['len(seen)', 'how many different ones'],
      ')\n}',
    ],
    count: [
      'count := map[rune]int{}\nfor _, c := range "banana" {\n\t',
      ['count[c]++', 'one more; a missing key counts as 0'],
      '\n}\nfor ',
      ['c, n', 'the key and its value'],
      ' := ',
      ['range count', 'all pairs, in a new order every time'],
      ' {\n\tfmt.Println(string(c), n)\n}',
    ],
    ordered: [
      'names := []string{}\nfor name := range marks {\n\t',
      ['names = append(names, name)', 'collect the keys'],
      '\n}\n',
      ['slices.Sort(names)', 'put them in order'],
      '\nfor _, name := range names {\n\tfmt.Println(name, ',
      ['marks[name]', 'look the value up again'],
      ')\n}',
    ],
    keys: [
      'board := map[',
      ['[2]int', 'the key: an array of exactly two numbers'],
      ']string{}\nboard[',
      ['[2]int{0, 1}', 'the pair 0, 1'],
      '] = "X"\nif _, ok := board[',
      ['[2]int{1, 0}', 'another pair, so another key'],
      ']; !ok {\n\tfmt.Println("empty")\n}',
    ],
  },
  bridge: {
    maps: {
      code: 'marks := map[string]int{}\nmarks["asha"] = 91\nfmt.Println(marks["asha"])',
      rows: {
        empty: { code: 'map[string]int{}', look: 'map[]' },
        put: { code: 'm[k] = v', look: 'm[k] = v' },
        get: { code: 'm[k]', look: 'm[k]', means: 'zero' },
        missing: { code: 'm["john"]', look: 'm[k]', means: 'zero', note: '0, without a word. `v, ok := m["john"]` tells you.' },
        has: { code: '_, ok := m[k]', look: 'ok' },
        remove: { code: 'delete(m, k)', look: 'delete(,)' },
      },
    },
    sets: {
      code: 's := map[int]bool{1: true, 2: true, 3: true}\ns[4] = true\nfmt.Println(s[4])',
      rows: {
        make: { code: 'map[int]bool{1: true, 2: true, 3: true}', look: 'map bool', note: 'A map, used as a set.' },
        add: { code: 's[x] = true', look: '= true' },
        has: { code: 's[x]', look: 's[x]' },
        size: { code: 'len(s)', look: 'len' },
        both: { none: true, instead: 'Walk over a and keep what is also in b.' },
      },
    },
    count: {
      code: 'for _, c := range word {\n\tcount[c]++\n}',
      rows: {
        more: { code: 'count[c]++', look: '[c]++' },
        each: { code: 'for c, n := range count', look: 'range' },
        order: { code: 'for c, n := range count', look: 'range', means: 'random', note: 'Mixed on purpose: another order every time.' },
        group: { code: 'groups[k] = append(groups[k], x)', look: 'append' },
      },
    },
    ordered: {
      code: 'slices.Sort(names)\nfor _, name := range names {\n\tfmt.Println(name, marks[name])\n}',
      rows: {
        sorted: { none: true, instead: 'Collect the keys and sort them.' },
        walk: { code: 'slices.Sorted(maps.Keys(m))', look: 'Sorted(Keys)' },
        smallest: { code: 'slices.Min(names)', look: 'slices.Min' },
        plain: { code: 'map[string]int{}', look: 'map[]', means: 'random', note: 'Mixed on purpose.' },
      },
    },
    keys: {
      code: 'seen := map[[2]int]bool{}\nseen[[2]int{1, 2}] = true\nfmt.Println(seen[[2]int{1, 2}])',
      rows: {
        pair: { code: '[2]int{1, 2}', look: '[2]int', note: 'Or a struct with two fields.' },
        list: { none: true, instead: 'A slice can’t be a key; the compiler refuses. An array can.' },
        equal: { code: 'slices.Equal(a, b)', look: 'slices.Equal', note: '`==` does not exist for slices.' },
      },
    },
  },
  labs: {
    marks: {
      code: main(prog`
	marks := map[string]int{}
	marks["asha"] = 91
	marks["ravi"] = 78
	marks["ravi"] = 80
	fmt.Println("keys", len(marks))
	fmt.Println("ravi", marks["ravi"])
	delete(marks, "asha")
	if _, ok := marks["asha"]; ok {
		fmt.Println("asha yes")
	} else {
		fmt.Println("asha no")
	}
`),
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: main(prog`
	xs := []int{3, 1, 3, 2, 1}
	seen := map[int]bool{}
	for _, x := range xs {
		seen[x] = true
	}
	fmt.Println("different", len(seen))
	for _, x := range []int{2, 9} {
		if seen[x] {
			fmt.Println(x, "yes")
		} else {
			fmt.Println(x, "no")
		}
	}
`),
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: main(prog`
	a := map[int]bool{1: true, 2: true, 3: true}
	b := map[int]bool{2: true, 3: true, 4: true}
	both := 0
	any := map[int]bool{}
	for x := range a {
		if b[x] {
			both++
		}
		any[x] = true
	}
	for x := range b {
		any[x] = true
	}
	fmt.Println("both", both)
	fmt.Println("any", len(any))
`),
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: main(prog`
	count := map[rune]int{}
	for _, c := range "mississippi" {
		count[c]++
	}
	for _, c := range "misp" {
		fmt.Println(string(c), count[c])
	}
`),
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: main(prog`
	groups := map[byte][]string{}
	for _, w := range []string{"ant", "bee", "ape", "bat", "cow"} {
		groups[w[0]] = append(groups[w[0]], w)
	}
	fmt.Println(strings.Join(groups['a'], " "))
`, 'strings'),
      out: 'ant ape\n',
    },
    names: {
      code: main(prog`
	marks := map[string]int{"ravi": 2, "asha": 5, "meena": 1}
	names := []string{}
	for name := range marks {
		names = append(names, name)
	}
	slices.Sort(names)
	for _, name := range names {
		fmt.Println(name, marks[name])
	}
`, 'slices'),
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: main(prog`
	board := map[[2]int]string{}
	board[[2]int{0, 1}] = "X"
	for _, at := range [][2]int{{0, 1}, {1, 0}} {
		piece, ok := board[at]
		if !ok {
			piece = "empty"
		}
		fmt.Println(at[0], at[1], piece)
	}
`),
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': { none: true, instead: 'A `map` is a hash table already.' },
  },
  breaks: {
    missing: {
      code: main(prog`
	marks := map[string]int{"asha": 91}
	fmt.Println("john", marks["john"])
`),
      line: 7,
      kind: 'wrong',
      shows: 'john 0\n',
      why: 'A missing key gives 0, without a word. It looks as if John was there and scored nothing.',
      fix: main(prog`
	marks := map[string]int{"asha": 91}
	if mark, ok := marks["john"]; ok {
		fmt.Println("john", mark)
	} else {
		fmt.Println("john is not here")
	}
`),
      out: 'john is not here\n',
    },
    'first-set': {
      code: main(prog`
	var seen map[int]bool
	seen[3] = true
	seen[3] = true
	fmt.Println(len(seen))
`),
      line: 6,
      kind: 'runtime',
      shows: 'panic: assignment to entry in nil map\n\ngoroutine 1 [running]:\nmain.main()\n\tmain.go:7\n',
      match: 'assignment to entry in nil map',
      why: '`var` only makes the name. There is no map behind it yet: it is nil. The `{}` makes one.',
      fix: main(prog`
	seen := map[int]bool{}
	seen[3] = true
	seen[3] = true
	fmt.Println(len(seen))
`),
      out: '1\n',
    },
    'first-time': {
      code: main(prog`
	count := map[rune]int{}
	for c := range "banana" {
		count[c]++
	}
	fmt.Println("a", count['a'])
`),
      line: 7,
      kind: 'compile',
      shows: './main.go:8:9: cannot use c (variable of type int) as rune value in map index\n',
      match: 'cannot use c (variable of type int) as rune value',
      why: 'With one name, `range` gives the **position**. The letter is the second thing it gives.',
      fix: main(prog`
	count := map[rune]int{}
	for _, c := range "banana" {
		count[c]++
	}
	fmt.Println("a", count['a'])
`),
      out: 'a 3\n',
    },
    'ten-nine': {
      code: main(prog`
	floors := []string{"9", "10"}
	slices.Sort(floors)
	for _, f := range floors {
		fmt.Println(f)
	}
`, 'slices'),
      line: 9,
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'The keys are texts, and texts are compared letter by letter. “1” comes before “9”.',
      fix: main(prog`
	floors := []int{9, 10}
	slices.Sort(floors)
	for _, f := range floors {
		fmt.Println(f)
	}
`, 'slices'),
      out: '9\n10\n',
    },
    'same-place': {
      code: main(prog`
	seen := map[[]int]bool{}
	seen[[]int{1, 2}] = true
	seen[[]int{1, 2}] = true
	fmt.Println(len(seen))
`),
      line: 6,
      kind: 'compile',
      shows: './main.go:6:14: invalid map key type []int\n',
      match: 'invalid map key type []int',
      why: 'A slice can grow and change, so Go doesn’t take it as a key. An array `[2]int` has a fixed size and compares by content.',
      fix: main(prog`
	seen := map[[2]int]bool{}
	seen[[2]int{1, 2}] = true
	seen[[2]int{1, 2}] = true
	fmt.Println(len(seen))
`),
      out: '1\n',
    },
  },
  arrange: {
    stock: {
      before: open(),
      lines: ['\tstock := map[string]int{}', '\tstock["apple"] = 5', '\tstock["apple"] = {{stock["apple"] + 3|3}}', '\tfmt.Println(stock["apple"])'],
      after: '}',
      out: '8\n',
    },
    'first-repeat': {
      before: open('\txs := []int{3, 1, 2, 1, 3}\n\tseen := map[int]bool{}\n'),
      lines: ['\tfor _, x := range xs {', '\t\tif {{seen[x]|!seen[x]}} {', '\t\t\tfmt.Println(x)', '\t\t\tbreak', '\t\t}', '\t\tseen[x] = true'],
      after: '\t}\n}',
      out: '1\n',
    },
    most: {
      before: open('\tcount := map[string]int{"b": 1, "a": 3, "n": 2}\n'),
      lines: ['\tbest := "b"', '\tfor _, c := range []string{"b", "a", "n"} {', '\t\tif count[c] {{>|<}} count[best] {', '\t\t\tbest = c'],
      after: '\t\t}\n\t}\n\tfmt.Println(best)\n}',
      out: 'a\n',
    },
    'in-order': {
      before: open('', 'maps', 'slices'),
      lines: ['\tstock := map[string]int{"pear": 3, "apple": 7, "fig": 5}', '\tnames := slices.{{Sorted|Values}}(maps.Keys(stock))', '\tfor _, name := range names {', '\t\tfmt.Println(name)'],
      after: '\t}\n}',
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: open('\txs := []int{1, 2, 1}\n\tys := []int{2, 1, 2}\n'),
      lines: ['\tseen := map[[2]int]bool{}', '\tfor i := range xs {', '\t\tplace := [2]int{xs[i], ys[i]}', '\t\tseen[place] = true', '\t}', '\tfmt.Println({{len(seen)|len(xs)}})'],
      after: '}',
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: '`number, ok := book[name]`: the “comma ok” form is Go’s usual question to a map.', starter: main('\tvar n int\n\tfmt.Scan(&n)\n\n\t// your code here: fmt.Scan(&name, &number) reads one line\n') },
    'no-repeats': { idiom: '`map[int]struct{}` is the other common set. Its values take no space at all.', starter: main('\tvar x int\n\tfor {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\t// your code here\n\t}\n') },
    anagram: { idiom: 'With one map for each word, `maps.Equal` compares them in one call.', starter: main('\tvar a, b string\n\tfmt.Scan(&a, &b)\n\n\t// your code here\n') },
    'word-count': { idiom: '`slices.Sorted(maps.Keys(count))` gives the sorted keys in one line.', starter: main('\tvar w string\n\tfor {\n\t\tif _, err := fmt.Scan(&w); err != nil {\n\t\t\tbreak\n\t\t}\n\t\t// your code here\n\t}\n') },
    walk: { idiom: 'An array like `[2]int` can be a key. A slice can’t.', starter: main('\tvar moves string\n\tfmt.Scan(&moves)\n\n\t// your code here\n') },
  },
  questions: {
    'ms-map-none': { code: 'm["john"]', prompt: 'john is not in `m`, a `map[string]int`. What does this do?', options: ['It stops with a panic', 'It gives 0 and says nothing', 'It gives nil'], answer: 1, miss: ['Only writing into a nil map does that. Reading is always fine.', '', 'The values are numbers, and the zero value of a number is 0.'], explain: 'Is it a real 0 or a missing key? `v, ok := m["john"]` tells you.' },
    'ms-set-ask': { prompt: 'Go has no set. `s` is a `map[int]bool` instead. Which one asks whether 7 is in it?', options: ['s[7]', 's.contains(7)', '7 in s'], answer: 0, miss: ['', 'A map has no such method.', 'Go has no in.'], explain: 'A number that is not there reads as false, so this is already the answer.' },
    'ms-cnt-walk': { prompt: 'A `map[string]int` counts the words of “the cat and the dog”. Then a loop walks over it. In which order do the words come?', explain: 'Go starts each walk at a random place, so that nobody relies on an order.' },
    'ms-cnt-more': { options: ['count[w] = 1', 'count[w]++', 'count.add(w)'], answer: 1, miss: ['That starts again at 1 every time.', '', 'A map has no such method.'], explain: 'A missing key reads as 0, so the first time gives 1.' },
    'ms-ord-way': { options: ['slices.Sort(m)', 'for k := range m', 'slices.Sorted(maps.Keys(m))'], answer: 2, miss: ['Sort wants a slice, not a map.', 'That walks the keys in a random order.', ''], explain: 'Go has no sorted map. Take the keys out and sort them.' },
    'ms-key-twice': { code: 's := map[[2]int]bool{}\ns[[2]int{1, 2}] = true\ns[[2]int{1, 2}] = true\nfmt.Println(len(s))', explain: 'Arrays are compared by what is in them. The two are equal, so there is one key.' },
  },
}
export default pack
