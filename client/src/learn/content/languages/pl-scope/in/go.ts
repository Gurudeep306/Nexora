import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-scope-blocks': prog`
total := 0                       // @start
for i := 1; i <= {=n}; i++ {     // @loop
	square := i * i              // @square
	total += square              // @add
}                                // @close
fmt.Println(total)               // @done`,
    'pl-scope-global': prog`
var till = 0                     // @start
func sell(price int) {           // @call
	till += price                // @add
}
// in main
sell({=a})                       // @sale1
sell({=b})                       // @sale2
fmt.Println(till)                // @done`,
    'pl-scope-shadow': prog`
x := {=outer}                    // @outer
{
	x := {=inner}                // @inner
	fmt.Println(x)               // @use
}                                // @leave
fmt.Println(x)                   // @after`,
    'pl-scope-life': prog`
var kept = 0                     // @start
func tick() {
	fresh := 0                   // @call
	fresh++
	kept++                       // @inc
	fmt.Println(fresh, kept)
}                                // @ret
// in main
for range {=calls} {
	tick()                       // @done
}`,
    'pl-scope-lookup': prog`
var x, total = 1, 7              // @room2
func main() {
	x, w := 2, 5                 // @room1
	{
		y := 3                   // @room0
		fmt.Println({=name})     // @start,found,error
	}
}`,
  },
  syntax: {
    blocks: [
      'for ',
      ['i', 'made for the loop, gone after it'],
      ' := 1; i <= 3; i++ ',
      ['{', 'a new room opens'],
      '\n\t',
      ['square :=', 'made again in every round'],
      ' i * i\n',
      ['}', 'the room closes: square is gone'],
    ],
    globals: [
      ['var till = 0', 'outside every function: shared by all'],
      '\n\nfunc sell(',
      ['price int', 'local: one for each call'],
      ') {\n\t',
      ['till += price', 'changes the shared one'],
      '\n}',
    ],
    shadowing: [
      'best := 0\n{\n\tbest ',
      [':=', 'with the colon: a new variable'],
      ' 9\n}\n{\n\tbest ',
      ['=', 'without it: the one that exists'],
      ' 9\n}',
    ],
    lifetime: [
      'var kept = ',
      ['0', 'outside the function: set once'],
      '\n\nfunc tick() {\n\tfresh := ',
      ['0', 'inside: set again at every call'],
      '\n}',
    ],
    lookup: [
      ['total', 'found in the file'],
      ' + ',
      ['w', 'found in the function'],
      ' + ',
      ['y', 'found in this block'],
    ],
  },
  bridge: {
    blocks: {
      code: prog`
total := 0
for i := 1; i <= 3; i++ {
	square := i * i
	total += square
}`,
      rows: {
        end: { code: 'square', look: 'square', means: 'gone', note: 'Gone after the closing brace.' },
        counter: { code: 'i', look: 'i', means: 'gone', note: 'Gone, when it is made inside the for.' },
        bare: { code: '{ … }', look: '{}' },
      },
    },
    globals: {
      code: prog`
var till = 0

func sell(price int) {
	till += price
}`,
      rows: {
        make: { code: 'var till = 0', look: 'var' },
        change: { code: 'till += price', look: 'name += value' },
        fixed: { code: 'const Max = 9', look: 'const' },
      },
    },
    shadowing: {
      code: prog`
x := 10
{
	x := 20
}`,
      rows: {
        inner: { code: 'x := 20', look: 'x :=', means: 'hides', note: 'Allowed. It hides the outer x.' },
        same: { code: 'x := 1 … x := 2', look: 'x := twice', means: 'refused', note: 'Refused: no new variables.' },
        fresh: { code: ':=', look: ':=' },
      },
    },
    lifetime: {
      code: prog`
var kept = 0

func tick() {
	fresh := 0
	fresh++
	kept++
}`,
      rows: {
        kept: { code: 'var kept = 0', look: 'var outside', note: 'Written outside the function.' },
        who: { code: 'whole package', look: 'whole package' },
        freed: { code: 'garbage collector', look: 'garbage collector' },
      },
    },
    lookup: {
      code: prog`
var n = 1

func main() {
	fmt.Println(n)
	n := 2
}`,
      rows: {
        last: { code: 'built-in names', look: 'built-in names' },
        early: { code: 'n', look: 'n', means: 'outer', note: 'Still the outer n.' },
        nobody: { code: 'undefined: z', look: 'undefined', note: 'Refused by the compiler.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
package main

import "fmt"

func main() {
	total := 0
	for i := 1; i <= 3; i++ {
		square := i * i
		total += square
	}
	for i := 10; i <= 11; i++ { // another i
		total += i
	}
	fmt.Println(total)
}
`,
      out: '35\n',
    },
    globals: {
      code: prog`
package main

import "fmt"

var till = 0

func sell(price int) {
	till += price
}

func refund(price int) {
	till -= price
}

func main() {
	sell(30)
	sell(50)
	refund(30)
	fmt.Println(till)
}
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
package main

import "fmt"

func main() {
	x := 1
	{
		x = 5 // no colon: the outer x
		fmt.Println(x)
	}
	{
		x := 9 // with a colon: a new x
		fmt.Println(x)
	}
	fmt.Println(x)
}
`,
      out: '5\n9\n5\n',
    },
    lifetime: {
      code: prog`
package main

import "fmt"

var kept = 0

func tick() {
	fresh := 0
	fresh++
	kept++
	fmt.Println(fresh, kept)
}

func main() {
	tick()
	tick()
	tick()
}
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
package main

import "fmt"

var x = 1

func f() int {
	return x
}

func g() {
	x := 2
	fmt.Println(f(), x)
}

func main() {
	g()
}
`,
      out: '1 2\n',
    },
  },
  breaks: {
    blocks: {
      code: prog`
package main

import "fmt"

func main() {
	for i := 1; i <= 3; i++ {
		square := i * i
		fmt.Println(square)
	}
	fmt.Println("last:", square)
}
`,
      kind: 'compile',
      line: [7, 10],
      shows: 'undefined: square',
      match: 'undefined: square',
      why: 'square ended at the closing brace. The last line asks for a name that no longer exists.',
      fix: prog`
package main

import "fmt"

func main() {
	square := 0
	for i := 1; i <= 3; i++ {
		square = i * i
		fmt.Println(square)
	}
	fmt.Println("last:", square)
}
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    globals: {
      code: prog`
package main

import "fmt"

var i int

func row() {
	for i = 0; i < 3; i++ {
		fmt.Print("*")
	}
	fmt.Println()
}

func main() {
	for i = 0; i < 3; i++ {
		row()
	}
}
`,
      kind: 'wrong',
      line: [5, 8, 15],
      shows: '***\n',
      why: 'Both loops count with the same shared i, so row leaves it at 3 and main stops.',
      fix: prog`
package main

import "fmt"

func row() {
	for i := 0; i < 3; i++ {
		fmt.Print("*")
	}
	fmt.Println()
}

func main() {
	for i := 0; i < 3; i++ {
		row()
	}
}
`,
      out: '***\n***\n***\n',
    },
    shadowing: {
      code: prog`
package main

import "fmt"

func main() {
	best, score := 0, 9
	if score > best {
		best := score
		fmt.Println("new best", best)
	}
	fmt.Println("best", best)
}
`,
      kind: 'wrong',
      line: 8,
      shows: 'new best 9\nbest 0\n',
      why: 'The := makes a second best. It gets the 9 and is gone at the brace.',
      fix: prog`
package main

import "fmt"

func main() {
	best, score := 0, 9
	if score > best {
		best = score
		fmt.Println("new best", best)
	}
	fmt.Println("best", best)
}
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
package main

import "fmt"

func nextTicket() int {
	last := 0
	last++
	return last
}

func main() {
	fmt.Println(nextTicket())
	fmt.Println(nextTicket())
}
`,
      kind: 'wrong',
      line: 6,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
package main

import "fmt"

var last = 0

func nextTicket() int {
	last++
	return last
}

func main() {
	fmt.Println(nextTicket())
	fmt.Println(nextTicket())
}
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(price)
	price := 40
	fmt.Println(price)
}
`,
      kind: 'compile',
      line: [6, 7, 8],
      shows: 'undefined: price',
      match: 'undefined: price',
      why: 'A name begins at the line that makes it. One line higher it is unknown.',
      fix: prog`
package main

import "fmt"

func main() {
	price := 40
	fmt.Println(price)
}
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      before: prog`
package main

import "fmt"

func main() {`,
      lines: [
        '\ttotal := 0',
        '\tfor i := 1; i <= 2; i++ {',
        '\t\trow := 0',
        '\t\tfor j := 1; j <= 3; j++ {',
        '\t\t\trow += {{i * j|total|i}}',
        '\t\t}',
        '\t\ttotal += {{row|j|i}}',
        '\t}',
        '\tfmt.Println(total)',
      ],
      after: prog`
}
`,
      out: '18\n',
    },
    tickets: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'var last = {{0|1}}',
        'func nextTicket() int {',
        '\t{{last++|last = 1}}',
        '\treturn last',
        '}',
      ],
      after: prog`
func main() {
	for range 3 {
		fmt.Println(nextTicket())
	}
}
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
package main

import "fmt"

var total = 0

func add(n int) {
	// make the shared total grow by n
	total = n
}

func main() {
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		add(n)
	}
	fmt.Println(total)
}
`,
      idiom: 'Most Go code keeps the total in `main` and passes it on.',
    },
    best: {
      starter: prog`
package main

import "fmt"

func main() {
	best := 0
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		best := 0
		if n > best {
			best = n
		}
	}
	fmt.Println(best)
}
`,
      idiom: '`best = max(best, n)` works since Go 1.21. Watch every `:=` inside a block.',
    },
    highest: {
      starter: prog`
package main

import "fmt"

func highest(n int) int {
	// hand back the largest n of all calls so far
	return n
}

func main() {
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		fmt.Println(highest(n))
	}
}
`,
      idiom: 'Real Go code would put `top` in a struct, with a method.',
    },
    marks: {
      starter: prog`
package main

import "fmt"

func main() {
	var pupils int
	fmt.Scan(&pupils)
	sum := 0
	for p := 0; p < pupils; p++ {
		for k := 0; k < 3; k++ {
			var mark int
			fmt.Scan(&mark)
			sum += mark
		}
		fmt.Println(sum)
	}
}
`,
      idiom: 'The smallest scope wins in Go too. A short name such as `s` is fine there.',
    },
    limit: {
      starter: prog`
package main

import "fmt"

var limit = 50

func above(speed, allowed int) int {
	return max(speed-allowed, 0)
}

func main() {
	var speed, school int
	fmt.Scan(&speed, &school)
	if school == 1 {
		// in this room the limit is 30
		fmt.Println(above(speed, limit))
	} else {
		fmt.Println(above(speed, limit))
	}
	fmt.Println(limit)
}
`,
      idiom: 'It works, but `schoolLimit` would be clearer than a second `limit`.',
    },
  },
  questions: {
    'sc-sh-out': { code: prog`
x := 1
{
	x := 2
	x += 10
}
fmt.Println(x)` },
    'sc-sh-rust': { options: ['`best = 9`', '`best := 9`', '`var best = 9`'], answer: 0, miss: ['', 'The colon makes a new best, which hides the outer one.', 'var makes a new best, which hides the outer one.'], explain: 'No colon and no var, so it is the variable that already exists.' },
    'sc-look-lexical': { code: prog`
var x = 1

func f() int { return x }
func g() int {
	x := 2
	x++
	return f()
}

func main() {
	fmt.Println(g())
}` },
  },
}
export default pack
