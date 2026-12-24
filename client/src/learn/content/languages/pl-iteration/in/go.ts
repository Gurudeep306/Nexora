import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* range, iter.Seq and iter.Pull in Go. Outputs and messages are recorded from real runs. */

/** A whole program: its imports (fmt is always there), helpers above main, and the lines of main. */
export const main = (uses: string[], body: string, above = '') => {
  const all = [...new Set([...uses, 'fmt'])].sort()
  const imp = all.length === 1 ? 'import "fmt"' : `import (\n${all.map((u) => `\t"${u}"\n`).join('')})`
  return `package main\n\n${imp}\n\n${above}func main() {\n${body}}\n`
}
/** The same program up to where the lines to arrange go. */
const open = (uses: string[], body = '', above = '') => main(uses, body, above).slice(0, -'\n}\n'.length)
export const NUMS = '\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n'
const FIB = prog`
func fib() iter.Seq[int] {
	return func(yield func(int) bool) {
		a, b := 0, 1
		for {
			if !yield(a) {
				return
			}
			a, b = b, a+b
		}
	}
}

`

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-it-next': prog`
next, stop := iter.Pull(
	slices.Values(xs)) // @start
defer stop()
for {
	x, ok := next() // @next
	if !ok {
		break       // @done
	}
	fmt.Println(x)
}
`,
    'pl-it-zip': prog`
n := min(len(a), len(b)) // @start
pairs := []pair{}
for i := range n {
	pairs = append(pairs,
		pair{a[i], b[i]}) // @pair
}
fmt.Println(n)      // @stop
`,
    'pl-it-ride': prog`
total := 0          // @start
for _, x := range xs {
	if x%2 == 0 {   // @filter
		continue    // @skip
	}
	s := x * x      // @map
	total += s      // @reduce
}
fmt.Println(total)  // @after
`,
    'pl-it-lazy': prog`
for _, n := range nums { // @start,none
	if n%2 == 0 {   // @filter
		continue    // @skip
	}
	s := n * n      // @map
	if s > limit {  // @look
		fmt.Println(s) // @find
		break
	}
}
`,
    'pl-it-gen': prog`
func fib(yield func(int) bool) {
	a, b := 0, 1
	for yield(a) {  // @yield
		a, b = b, a+b // @resume
	}
}

next, stop := iter.Pull(fib) // @start
for range k {
	x, _ := next()
	fmt.Println(x)
}
stop()              // @stop
`,
  },
  syntax: {
    next: [
      'next, stop := ',
      ['iter.Pull(slices.Values(xs))', 'gives you a function that asks'],
      '\n',
      ['defer stop()', 'tidy up at the end'],
      '\nfor {\n\tx, ',
      ['ok', 'false: nothing is left'],
      ' := ',
      ['next()', 'hand out one item and move on'],
      '\n\tif !ok {\n\t\tbreak\n\t}\n\tfmt.Println(x)\n}\n\n',
      ['for _, x := range xs', 'the everyday way: does it all for you'],
      ' {\n\tfmt.Println(x)\n}',
    ],
    pairs: [
      'for ',
      ['i, name', 'range gives the position and the item'],
      ' := range names {\n\tif i >= ',
      ['len(marks)', 'stop at the shorter one'],
      ' {\n\t\tbreak\n\t}\n\tfmt.Println(',
      ['i+1', 'the position, counted from 1'],
      ', name, ',
      ['marks[i]', 'the partner in the other list'],
      ')\n}',
    ],
    chain: [
      'total := 0\nfor _, x := range xs {\n\t',
      ['if x%2 == 0', 'filter: these stop here'],
      ' {\n\t\tcontinue\n\t}\n\ts := ',
      ['x * x', 'map: change it'],
      '\n\t',
      ['total += s', 'reduce: many become one'],
      '\n}',
    ],
    lazy: [
      'answer := 0\nfor n := 1; ',
      [';', 'no test: this loop has no end of its own'],
      ' n++ {\n\tif n%2 == 0 {\n\t\t',
      ['continue', 'not this one: take the next number'],
      '\n\t}\n\tif n*n > 50 {\n\t\tanswer = n * n\n\t\t',
      ['break', 'found: no number after it is touched'],
      '\n\t}\n}',
    ],
    gen: [
      'func fib() ',
      ['iter.Seq[int]', 'something that range can walk over'],
      ' {\n\treturn func(yield func(int) bool) {\n\t\ta, b := 0, 1\n\t\tfor ',
      ['yield(a)', 'hand out a; false when nobody wants more'],
      ' {\n\t\t\ta, b = b, a+b\n\t\t}\n\t}\n}\n\nfor x := range ',
      ['fib()', 'no end inside: break decides'],
      ' {\n\tif x > 1000 {\n\t\t',
      ['break', 'now yield says false'],
      '\n\t}\n}',
    ],
  },
  bridge: {
    next: {
      code: 'next, stop := iter.Pull(slices.Values(xs))\nx, ok := next()\nfmt.Println(x, ok)\nstop()',
      rows: {
        get: { code: 'next, stop := iter.Pull(seq)', look: 'iter.Pull', note: 'Rare. Mostly you just write `range`.' },
        next: { code: 'x, ok := next()', look: 'next()' },
        none: { code: '!ok', look: 'ok', means: 'flag' },
        each: { code: 'for _, x := range xs', look: 'range', note: 'Without the `_`, x is the position.' },
      },
    },
    pairs: {
      code: 'for i, name := range names {\n\tfmt.Println(name, marks[i])\n}',
      rows: {
        index: { code: 'for i, x := range xs', look: 'range' },
        zip: { code: 'a[i], b[i]', look: 'one position', means: 'yours', note: 'If b is shorter, the program stops with a panic.' },
        sort: { code: 'slices.SortFunc(xs, func(a, b int) int { return b - a })', look: 'SortFunc', means: 'in place' },
        back: { code: 'for _, x := range slices.Backward(xs)', look: 'Backward' },
      },
    },
    chain: {
      code: 'total := 0\nfor _, x := range xs {\n\tif x%2 == 1 {\n\t\ttotal += x * x\n\t}\n}\nfmt.Println(total)',
      rows: {
        keep: { code: 'if x%2 == 1 { … }', look: 'if in a loop', note: 'Go has no filter and no map for lists. A loop is the usual way.' },
        change: { code: 'x * x', look: 'in a loop' },
        fold: { code: 'total += x', look: '+=' },
        collect: { code: 'kept = append(kept, x)', look: 'append' },
      },
    },
    lazy: {
      code: 'for n := 1; n <= 3; n++ {\n\tfmt.Println(n)\n}',
      rows: {
        endless: { code: 'for n := 1; ; n++', look: 'for (; ;)' },
        usual: { code: 'one loop', look: 'loop', means: 'lazy', note: 'Each item goes all the way, as in a lazy line.' },
        first: { code: 'slices.IndexFunc(xs, big)', look: 'IndexFunc', note: 'Gives the position, or -1.' },
        take: { code: 'found < 3', look: 'count', note: 'Count them in the test of the loop.' },
      },
    },
    gen: {
      code: 'func fib(yield func(int) bool) {\n\ta, b := 0, 1\n\tfor yield(a) {\n\t\ta, b = b, a+b\n\t}\n}',
      rows: {
        write: { code: 'func(yield func(int) bool)', look: 'func(yield)', note: 'Since Go 1.23.' },
        hand: { code: 'yield(a)', look: 'yield()', means: 'call', note: 'A call. It says false when nobody wants more.' },
        keep: { code: 'a, b := 0, 1', look: 'local', means: 'paused' },
        end: { code: 'return', look: 'return' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: main(['iter', 'slices'], prog`
	xs := []int{10, 20, 30}
	next, stop := iter.Pull(slices.Values(xs))
	defer stop()
	asked := 0
	for {
		asked++
		x, ok := next()
		if !ok {
			break
		}
		fmt.Println(x)
	}
	fmt.Println("asked", asked)
`),
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: main(['slices'], prog`
	rows := []row{{"ravi", 78}, {"asha", 91}, {"meena", 85}}
	slices.SortFunc(rows, func(a, b row) int { return b.mark - a.mark })
	for i, r := range rows {
		fmt.Printf("%d. %s %d\n", i+1, r.name, r.mark)
	}
`, 'type row struct {\n\tname string\n\tmark int\n}\n\n'),
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: main([], prog`
	xs := []int{1, 2, 3, 4, 5}
	total := 0
	for _, x := range xs {
		if x%2 == 0 { // filter
			continue
		}
		s := x * x // map
		fmt.Println(s)
		total += s // reduce
	}
	fmt.Println("total", total)
`),
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: main([], prog`
	looked := 0
	for n := 1; ; n++ {
		looked++
		if n%2 == 0 {
			continue
		}
		if n*n > 50 {
			fmt.Println(n * n)
			break
		}
	}
	fmt.Println("looked at", looked)
`),
      out: '81\nlooked at 9\n',
      ask: { why: '9 × 9 = 81 is the first odd square above 50. Then `break` ends the loop, so the 10 is never made.' },
    },
    fib: {
      code: main(['iter'], prog`
	taken := 0
	for x := range fib() {
		if taken > 0 {
			fmt.Print(" ")
		}
		fmt.Print(x)
		taken++
		if taken == 10 {
			break
		}
	}
	fmt.Println()
	for x := range fib() {
		if x > 1000 {
			fmt.Println("above 1000:", x)
			break
		}
	}
`, FIB),
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
    },
  },
  breaks: {
    'while-walking': {
      code: main(['slices'], prog`
	xs := []int{1, 2, 4, 5}
	for i := range xs {
		if xs[i]%2 == 0 {
			xs = slices.Delete(xs, i, i+1)
		}
	}
	fmt.Println(xs)
`),
      line: [12, 10],
      kind: 'runtime',
      shows: 'panic: runtime error: index out of range [3] with length 3\n\ngoroutine 1 [running]:\nmain.main()\n\tmain.go:11\nexit status 2\n',
      match: 'index out of range [3] with length 3',
      why: '`range` counted four places at the start. After a delete there are only three. And the 4 was skipped, too.',
      fix: main(['slices'], prog`
	xs := []int{1, 2, 4, 5}
	xs = slices.DeleteFunc(xs, func(x int) bool { return x%2 == 0 })
	fmt.Println(xs)
`),
      out: '[1 5]\n',
    },
    'lost-pair': {
      code: main(['slices'], prog`
	names := []string{"ravi", "asha"}
	marks := []int{78, 91}
	slices.SortFunc(marks, func(a, b int) int { return b - a })
	fmt.Println(names[0], marks[0])
`),
      line: 11,
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks moved. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: main(['slices'], prog`
	rows := []row{{"ravi", 78}, {"asha", 91}}
	slices.SortFunc(rows, func(a, b row) int { return b.mark - a.mark })
	fmt.Println(rows[0].name, rows[0].mark)
`, 'type row struct {\n\tname string\n\tmark int\n}\n\n'),
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: main([], prog`
	total := 0
	for x := 1; x <= 5; x++ {
		y := x * 2
		if y%2 == 1 {
			total += y
		}
	}
	fmt.Println(total)
`),
      line: [9, 8],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The `if` asks its question too late.',
      fix: main([], prog`
	total := 0
	for x := 1; x <= 5; x++ {
		if x%2 == 1 {
			total += x * 2
		}
	}
	fmt.Println(total)
`),
      out: '18\n',
    },
    'never-runs': {
      code: main([], prog`
	xs := []int{1, 2, 3}
	shown := func(yield func(int) bool) {
		for _, x := range xs {
			fmt.Println(x)
			if !yield(x) {
				return
			}
		}
	}
	fmt.Println("done")
`),
      line: 7,
      kind: 'compile',
      shows: 'main.go:7:2: declared and not used: shown\n',
      match: 'declared and not used: shown',
      why: 'An iterator is only a function. Nobody ranges over it, so it would never run. Go refuses a variable that nobody uses.',
      fix: main([], prog`
	xs := []int{1, 2, 3}
	for _, x := range xs {
		fmt.Println(x)
	}
	fmt.Println("done")
`),
      out: '1\n2\n3\ndone\n',
    },
    'ask-twice': {
      code: main(['iter'], prog`
	for range 2 {
		for x := range fib() {
			fmt.Println(x)
			break
		}
	}
`, FIB),
      line: [22, 21],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'Each `range fib()` starts a new sequence at the beginning. `iter.Pull` starts one that you can ask twice.',
      fix: main(['iter'], prog`
	next, stop := iter.Pull(fib())
	defer stop()
	for range 2 {
		x, _ := next()
		fmt.Println(x)
	}
`, FIB),
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: open(['iter', 'slices'], '\txs := []int{99, 5, 8}\n\tnext, stop := iter.Pull(slices.Values(xs))\n\tdefer stop()\n'),
      lines: ['\tnext()', '\tfor {', '\t\tx, ok := next()', '\t\tif {{!ok|ok}} {', '\t\t\tbreak'],
      after: '\t\t}\n\t\tfmt.Println(x)\n\t}\n}',
      out: '5\n8\n',
    },
    bill: {
      before: open([], '\tprices := []int{2, 5}\n\tamounts := []int{3, 4}\n'),
      lines: ['\ttotal := 0', '\tfor i, p := range prices {', '\t\ttotal += p * amounts[{{i|0}}]'],
      after: '\t}\n\tfmt.Println(total)\n}',
      out: '26\n',
    },
    letters: {
      before: open([], '\twords := []string{"go", "rust", "c", "java"}\n'),
      lines: ['\ttotal := 0', '\tfor _, w := range words {', '\t\tif len(w) {{> 2|< 2}} {', '\t\t\ttotal += {{len(w)|1}}'],
      after: '\t\t}\n\t}\n\tfmt.Println(total)\n}',
      out: '8\n',
    },
    sevens: {
      before: open([], '\tfound := 0\n'),
      lines: ['\tfor n := 1; found < 3; n++ {', '\t\tif n%7 {{== 0|!= 0}} {', '\t\t\tfmt.Println(n)', '\t\t\tfound++'],
      after: '\t\t}\n\t}\n}',
      free: [[2, 3]],
      out: '7\n14\n21\n',
    },
    down: {
      before: 'package main\n\nimport (\n\t"fmt"\n\t"iter"\n)\n\nfunc down(start int) iter.Seq[int] {\n\treturn func(yield func(int) bool) {',
      lines: ['\t\tfor n := start; n {{> 0|> 1}}; n-- {', '\t\t\tif {{!yield(n)|yield(n)}} {', '\t\t\t\treturn', '\t\t\t}'],
      after: '\t\t}\n\t}\n}\n\nfunc main() {\n\tfor x := range down(3) {\n\t\tfmt.Println(x)\n\t}\n}',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: 'A position and a slice are the usual way. `iter.Pull` is for rare cases.', starter: main([], `${NUMS}\n\t// your code here: one position for both loops\n\tfmt.Println(xs)\n`) },
    winners: { idiom: '`cmp.Compare(b.mark, a.mark)` is the safe way: a minus can overflow.', starter: main([], '\tvar n int\n\tfmt.Scan(&n)\n\trows := make([]row, n)\n\tfor i := range rows {\n\t\tfmt.Scan(&rows[i].name)\n\t}\n\tfor i := range rows {\n\t\tfmt.Scan(&rows[i].mark)\n\t}\n\n\t// your code here: slices.SortStableFunc keeps equal ones in order\n\tfmt.Println(rows)\n', 'type row struct {\n\tname string\n\tmark int\n}\n\n') },
    sale: { idiom: 'Go programmers write the loop. It is longer, and everybody can read it.', starter: main([], `${NUMS}\n\t// your code here\n\tfmt.Println(xs)\n`) },
    mirror: { idiom: '`for x := n + 1; found < k; x++` stops by the count, not by x. Perfectly normal.', starter: main([], '\tvar n, k int\n\tfmt.Scan(&n, &k)\n\n\t// your code here\n\tfmt.Println(n)\n') },
    turns: { idiom: '`iter.Pull` turns a sequence into a function you call. Always `defer` its stop.', starter: main(['iter'], '\tvar a, b int\n\tfmt.Scan(&a, &b)\n\n\t// your code here\n\tfor x := range steps(a) {\n\t\tfmt.Println(x)\n\t}\n', '// Start one sequence at a and one at b.\nfunc steps(x int) iter.Seq[int] {\n\treturn func(yield func(int) bool) {\n\t\tyield(x)\n\t}\n}\n\n') },
  },
  questions: {
    'it-pro-used': { code: 'list := []int{1, 2, 3}\nxs := slices.Values(list)\nnext, stop := iter.Pull(xs)\ndefer stop()\na, b := 0, 0\nx, ok := next()\nfor ok {\n\ta += x\n\tx, ok = next()\n}\nx, ok = next()\nfor ok {\n\tb += x\n\tx, ok = next()\n}\nfmt.Println(a, b)' },
    'it-pro-over': { options: ['x is nil', 'The program panics', 'ok is false'], answer: 2, miss: ['A number is never nil. At the end x is 0, and that could be an item.', 'You may go on asking. The answer stays the same.', ''], explain: '`x, ok := next()` gives the item, and whether there was one.' },
    'it-com-read': { code: 'for x := range 5 {\n\tif x%2 == 0 {\n\t\tcontinue\n\t}\n\tfmt.Print(x*10, " ")\n}', explain: 'range 5 is 0 to 4. 1 and 3 are odd, and ten times that is 10 and 30.' },
    'it-pip-first': { code: 'xs := []int{1, 2, 3, 4}\nfor _, x := range xs {\n\tif x%2 == 0 {\n\t\tcontinue\n\t}\n\tfmt.Println(x * x)\n}', explain: 'A plain loop takes one number all the way before it takes the next. Lazy lines work the same way.' },
    'it-pip-asks': { code: 'xs := []int{1, 2, 3}\ntype give = func(int) bool\nline := func(yield give) {\n\tfor _, x := range xs {\n\t\tfmt.Println(x)\n\t\tif !yield(x) {\n\t\t\treturn\n\t\t}\n\t}\n}\n_ = line', explain: '`line` is only a function here, and nobody calls it. `for range line` would print 1, 2 and 3.' },
    'it-gen-call': { code: 'type give = func(int) bool\ng := func(yield give) {\n\tfmt.Println("hi")\n\tyield(1)\n}\nnext, stop := iter.Pull(g)\ndefer stop()\n_ = next', explain: 'iter.Pull only gets it ready. The first `next()` would print hi.' },
    'it-gen-take': { code: 'type give = func(int) bool\ncount := func(yield give) {\n\tfor n := 1; yield(n); n++ {\n\t}\n}\nfor n := range count {\n\tif n > 3 {\n\t\tbreak\n\t}\n\tfmt.Print(n, " ")\n}', explain: 'The numbers never end. At 4 the loop breaks, and count stops too.' },
  },
}
export default pack
