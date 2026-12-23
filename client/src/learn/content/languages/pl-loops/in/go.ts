import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Loops in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-loop-ring': {
      code: prog`
n := {=n}                  // @start
for n > 0 {             // @test,stop
	fmt.Println(n)      // @body
	n--                 // @step
}
fmt.Println("go!")  // @after
`,
      words: { before: 'n := {n}', test: 'n > 0', body: 'Println(n)', step: 'n--', after: 'Println("go!")' },
    },
    'pl-loop-do': {
      code: prog`
count := 0              // @start
for {
	count++             // @body
	n /= 10          // @step
	if n == 0 {         // @test
		break
	}
}
fmt.Println(count)      // @after
`,
      words: { before: 'count := 0', body: 'count++', step: 'n /= 10', test: 'n == 0', after: 'Println(count)' },
    },
    'pl-loop-for': {
      code: prog`
for i := 0; i < n; i++ {   // @start,test,step,exit
	fmt.Println(i)         // @body
}
// the next line              @after
`,
      words: { before: 'i := 0', test: 'i < {n}', body: 'Println(i)', step: 'i++', after: 'the next line' },
    },
    'pl-loop-each': prog`
total := 0                  // @start
for _, m := range marks {   // @next
	total += m              // @add
}
fmt.Println(total)          // @after
`,
    'pl-loop-jump': {
      code: prog`
total := 0                   // @start
for _, v := range values {   // @next
	if v == 0 {              // @look
		continue             // @skip
	}
	if v < 0 {
		break                // @stop
	}
	total += v               // @add
}
fmt.Println(total)           // @after
`,
      words: { before: 'total := 0', next: 'range values', look: 'if v …', add: 'total += v', after: 'Println(total)' },
    },
    'pl-loop-grid': prog`
for r := 0; r < 3; r++ {       // @start,row
	for c := 0; c < 3; c++ {   // @look
		if grid[r][c] == x {
			fmt.Println(r)     // @hit
			break
		}
	}
}                              // @after
`,
    'pl-loop-max': prog`
best := a[0]            // @start
for _, x := range a {
	if x > best {       // @cmp,hold
		best = x        // @new
	}
}
fmt.Println(best)       // @done
`,
  },
  syntax: {
    while: [
      ['for', 'Go’s only loop word; with one test it is a while'],
      ' ',
      ['n > 0', 'the test: asked before every pass'],
      ' ',
      ['{', 'the body starts'],
      '\n    ',
      ['fmt.Println(n)', 'the body: what repeats'],
      '\n    ',
      ['n--', 'the update: one less'],
      '\n',
      ['}', 'the body ends: back to the test'],
    ],
    for: [
      ['for', 'three parts, with a semicolon between them'],
      ' ',
      ['i := 0', 'the start: runs once, before everything'],
      '; ',
      ['i < 5', 'the test: asked before every pass'],
      '; ',
      ['i++', 'the step: runs after every pass'],
      ' {\n    ',
      ['fmt.Println(i)', 'the body: runs five times, for 0 to 4'],
      '\n}',
    ],
    list: [
      ['marks := []int{72, 35, 90}', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['len(marks)', 'how many there are: 3'],
    ],
    each: [
      ['for', 'once for every item'],
      ' ',
      ['_', 'the position comes first; _ throws it away'],
      ', ',
      ['m', 'the item of this pass: a copy'],
      ' := ',
      ['range', 'hands out position and item together'],
      ' ',
      ['marks', 'the slice to walk'],
      ' {\n    ',
      ['total += m', 'the body uses the item'],
      '\n}',
    ],
    jumps: [
      'for _, v := range values {\n    if v == 0 {\n        ',
      ['continue', 'skip the rest of this pass; take the next item'],
      '\n    }\n    if v < 0 {\n        ',
      ['break', 'leave the loop now'],
      '\n    }\n    ',
      ['total += v', 'reached only when neither happened'],
      '\n}',
    ],
    largest: [
      ['best := a[0]', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for _, x := range a {', 'look at one more item each pass'],
      '\n    ',
      ['if x > best {', 'would the sentence be false now?'],
      '\n        ',
      ['best = x', 'make it true again'],
      '\n    }\n',
      ['}', 'every item was looked at, so it is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'for n > 0 {\n    fmt.Println(n)\n    n--\n}',
      rows: {
        test: { code: 'for n > 0', look: 'for', note: 'Go has no `while`: `for` does every kind of loop.' },
        block: { code: '{ … }', look: 'braces' },
        step: { code: 'n--', look: '--' },
        tenth: { code: 'n / 10', look: '/', means: 'whole' },
        forever: { code: 'for { … }', look: 'for{}' },
      },
    },
    for: {
      code: 'for i := 0; i < 5; i++ {\n    fmt.Println(i)\n}',
      rows: {
        up: { code: 'i := 0; i < 5; i++', look: ';:=', note: 'Newer Go also has `for i := range 5`.' },
        both: { code: 'i := 1; i <= 5; i++', look: ';:=' },
        down: { code: 'i := 5; i > 0; i--', look: ';:=' },
        twos: { code: 'i := 0; i < 10; i += 2', look: ';:=' },
        inside: { code: 'i += 2', look: '+=', means: 'jumps', note: 'It works, and it jumps ahead. It also hides how the loop counts.' },
      },
    },
    each: {
      code: 'for _, m := range marks {\n    total += m\n}',
      rows: {
        item: { code: 'for _, m := range marks', look: 'range', note: 'With one name, `for m := range marks`, you get the positions.' },
        index: { code: 'for i, m := range marks', look: 'range,' },
        letters: { code: 'for _, ch := range word', look: 'range' },
        change: { code: 'm = 0', look: 'assign', means: 'copy', note: 'm is a copy, so the slice stays as it was. Write `marks[i] = 0`.' },
      },
    },
    jumps: {
      code: 'for _, v := range values {\n    if v == 0 {\n        continue\n    }\n    if v < 0 {\n        break\n    }\n    total += v\n}',
      rows: {
        break: { code: 'break', look: 'break' },
        continue: { code: 'continue', look: 'continue' },
        label: { code: 'break rows', look: 'label', note: 'Name the outer loop first: `rows:` on the line above it.' },
        else: { none: true, instead: 'Set a flag before `break` and test it after the loop.' },
        value: { none: true, instead: 'Keep the value in a variable, then `break`.' },
      },
    },
    largest: {
      code: 'best := a[0]\nfor _, x := range a {\n    if x > best {\n        best = x\n    }\n}',
      rows: {
        built: { code: 'slices.Max(a)', look: 'slices.Max' },
        lowest: { code: 'math.MinInt', look: 'MinInt' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	digits := 0
	for n > 0 {
		digits++
		n /= 10
	}
	fmt.Println("digits:", digits)
}
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	digits := 0
	for {
		digits++
		n /= 10
		if n == 0 {
			break
		}
	}
	fmt.Println("digits:", digits)
}
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
package main

import "fmt"

func main() {
	for i := 0; i < 10; i += 2 {
		fmt.Println(i)
	}
}
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
package main

import "fmt"

func main() {
	marks := []int{72, 35, 90, 58}
	passed := 0
	for _, m := range marks {
		if m >= 40 {
			passed++
		}
	}
	fmt.Println("passed", passed, "of", len(marks))
}
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
package main

import "fmt"

func main() {
	values := []int{4, 0, 7, -2, 5}
	sum := 0
	for _, v := range values {
		if v == 0 {
			continue
		}
		if v < 0 {
			break
		}
		sum += v
	}
	fmt.Println("sum", sum)
}
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
package main

import "fmt"

func main() {
	grid := [3][3]int{{1, 2, 3}, {4, 8, 6}, {7, 8, 9}}
rows: // a name for the outer loop
	for r := 0; r < 3; r++ {
		for c := 0; c < 3; c++ {
			if grid[r][c] == 8 {
				fmt.Printf("row %d, column %d\n", r, c)
				break rows // leaves both loops
			}
		}
	}
}
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
package main

import "fmt"

func main() {
	a := []int{5, 9, 2, 9}
	first, last := 0, 0
	for i := range a {
		if a[i] > a[first] {
			first = i
		}
		if a[i] >= a[last] {
			last = i
		}
	}
	fmt.Println("first", first)
	fmt.Println("last", last)
}
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	passes := 0
	for n != 1 {
		if n%2 == 0 {
			n = n / 2
		} else {
			n = 3*n + 1
		}
		passes++
	}
	fmt.Println("passes:", passes)
}
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
package main

import "fmt"

func main() {
	n := 3
	for n > 0 {
		fmt.Println(n)
	}
	fmt.Println("go!")
}
`,
      line: 8,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
package main

import "fmt"

func main() {
	n := 3
	for n > 0 {
		fmt.Println(n)
		n--
	}
	fmt.Println("go!")
}
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
package main

import "fmt"

func main() {
	total := 0
	for i := 1; i < 5; i++ {
		total += i
	}
	fmt.Println(total)
}
`,
      line: 7,
      kind: 'wrong',
      shows: '10\n',
      why: 'i < 5 is false when i is 5, so the 5 was never added.',
      fix: prog`
package main

import "fmt"

func main() {
	total := 0
	for i := 1; i <= 5; i++ {
		total += i
	}
	fmt.Println(total)
}
`,
      out: '15\n',
    },
    position: {
      code: prog`
package main

import "fmt"

func main() {
	marks := []int{72, 35, 90}
	for m := range marks {
		fmt.Println(m)
	}
}
`,
      line: 7,
      kind: 'wrong',
      shows: '0\n1\n2\n',
      why: 'With one name, range gives the position. The item is the second name.',
      fix: prog`
package main

import "fmt"

func main() {
	marks := []int{72, 35, 90}
	for _, m := range marks {
		fmt.Println(m)
	}
}
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
package main

import "fmt"

func main() {
	i := 0
	for i < 5 {
		if i == 2 {
			continue
		}
		fmt.Println(i)
		i++
	}
}
`,
      line: [9, 12],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over `i++` too. i stays 2, and the loop goes round in silence.',
      fix: prog`
package main

import "fmt"

func main() {
	for i := 0; i < 5; i++ {
		if i == 2 {
			continue
		}
		fmt.Println(i)
	}
}
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
package main

import "fmt"

func main() {
	a := []int{-8, -3, -5}
	best := 0
	for _, x := range a {
		if x > best {
			best = x
		}
	}
	fmt.Println(best)
}
`,
      line: 7,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the list. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
package main

import "fmt"

func main() {
	a := []int{-8, -3, -5}
	best := a[0]
	for _, x := range a {
		if x > best {
			best = x
		}
	}
	fmt.Println(best)
}
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {',
      lines: ['\tn := 100', '\tfor {{n > 0|n < 0}} {', '\t\tfmt.Println(n)', '\t\tn = {{n / 2|n - 2}}', '\t}'],
      after: '}',
      out: '100\n50\n25\n12\n6\n3\n1\n',
    },
    countdown: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {',
      lines: ['\tfor i := {{5|1}}; {{i > 0|i > 1}}; i-- {', '\t\tfmt.Println(i)', '\t}', '\tfmt.Println("go!")'],
      after: '}',
      out: '5\n4\n3\n2\n1\ngo!\n',
    },
    total: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tmarks := []int{72, 35, 90, 58}',
      lines: ['\ttotal := {{0|1}}', '\tfor _, m := range marks {', '\t\ttotal {{+=|=}} m', '\t}', '\tfmt.Println(total)'],
      after: '}',
      out: '255\n',
    },
    search: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {',
      lines: ['\tfor _, v := range []int{3, 8, 5, 9} {', '\t\tif v {{>|<}} 5 {', '\t\t\tfmt.Println(v)', '\t\t\t{{break|continue}}', '\t\t}'],
      after: '\t}\n}',
      out: '8\n',
    },
    smallest: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ta := []int{31, 12, 74, 55}',
      lines: ['\tbest := {{a[0]|0}}', '\tfor _, x := range a {', '\t\tif x {{<|>}} best {', '\t\t\tbest = x', '\t\t}'],
      after: '\t}\n\tfmt.Println(best)\n}',
      out: '12\n',
    },
  },
  makes: {
    doubling: { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar goal int\n\tfmt.Scan(&goal)\n\n\t// your code here\n}\n', idiom: '`for money < goal`: Go has no `while`, only `for`.' },
    table: { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar n int\n\tfmt.Scan(&n)\n\n\t// your code here\n}\n', idiom: '`i <= 5` when the end counts. From 0, `for i := range 5` is shorter.' },
    above: { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ttemps := []int{}\n\tfor t := 0; ; {\n\t\tif _, err := fmt.Scan(&t); err != nil {\n\t\t\tbreak\n\t\t}\n\t\ttemps = append(temps, t)\n\t}\n\n\t// your code here\n}\n', idiom: '`for _, t := range temps`: the `_` says you don’t need the position.' },
    'first-negative': { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n\n\t// your code here\n}\n', idiom: '`for i, x := range xs` gives both; nobody counts `i` by hand.' },
    streak: { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tdays := []int{}\n\tfor d := 0; ; {\n\t\tif _, err := fmt.Scan(&d); err != nil {\n\t\t\tbreak\n\t\t}\n\t\tdays = append(days, d)\n\t}\n\n\t// your code here\n}\n', idiom: '`best = max(best, now)`: `max` is built into Go.' },
  },
  questions: {
    'lp-while-count': { code: 'n := 50\nfor n > 1 {\n    n = n / 2\n}' },
    'lp-while-forever': { code: 'i := 1\nfor i != 10 {\n    i += 2\n}' },
    'lp-for-range': { code: 'for i := 2; i < 10; i += 3 {\n    fmt.Println(i)\n}' },
    'lp-each-index': { options: ['for i, m := range marks', 'for _, m := range marks', 'for m := range marks'], miss: ['', 'The _ throws the position away.', 'With one name, range gives only the position.'], explain: 'range gives the position first and the item second. The _ throws the position away.' },
    'lp-each-js': { code: 'for x := range []int{10, 20} {\n    fmt.Println(x)\n}', accept: ['0'], explain: 'With one name, range gives the positions: 0, then 1. For the items, write `for _, x := range`.' },
    'lp-brk-trace': { code: 's := 0\nfor _, v := range []int{3, -1, 4, 0, 6, 2} {\n    if v < 0 {\n        continue\n    }\n    if v == 0 {\n        break\n    }\n    s += v\n}\nfmt.Println(s)' },
    'lp-brk-inner': { code: 'for r := 0; r < 3; r++ {\n    for c := 0; c < 3; c++ {\n        if c == 1 {\n            break\n        }\n        fmt.Println(r, c)\n    }\n}' },
  },
}
export default pack
