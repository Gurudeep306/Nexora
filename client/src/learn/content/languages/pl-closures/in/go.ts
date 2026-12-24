import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-fn-value': prog`
func addStep(n int) int {
	return n + {=step}
}
func twice(f func(int) int,      // @call
	x int) int {
	once := f(x)                 // @run1
	return f(once)               // @run2
}
// in main
y := twice(addStep, x)           // @start
fmt.Println(y)                   // @done`,
    'pl-fn-lambda': prog`
func countIf(xs []int,
	test func(int) bool) int {
	count := 0
	for _, x := range xs {
		if test(x) {             // @test
			count++
		}
	}
	return count
}
// in main
odd := countIf(xs,               // @start
	func(k int) bool {
		return k%2 != 0
	})
fmt.Println(odd)                 // @done`,
    'pl-fn-closure': prog`
func makeCounter(                // @make
	count int) func() int {
	return func() int {          // @back
		count++
		return count
	}
}
// in main
a := makeCounter({=start})
fmt.Println(a())                 // @call1
fmt.Println(a())                 // @call2
b := makeCounter({=start})       // @second
fmt.Println(b())                 // @call3,done`,
    'pl-fn-binding': prog`
n := {=n}                        // @start
show := func() int {             // @make
	return n                     // @call
}
n = {=m}                         // @change
fmt.Println(show())              // @done`,
    'pl-fn-pipeline': prog`
total := 0                       // @start
for _, x := range xs {
	if x%2 != 0 {                // @filter
		continue
	}
	square := x * x              // @map
	total += square              // @reduce
}
fmt.Println(total)               // @done`,
  },
  syntax: {
    values: [
      'func twice(f ',
      ['func(int) int', 'a function that takes and gives an int'],
      ', x int) int {\n\treturn ',
      ['f(f(x))', 'brackets: now it is called'],
      '\n}\n\ntwice(',
      ['addThree', 'no brackets: the function itself'],
      ', 4)',
    ],
    lambdas: [
      ['func', 'no name behind it'],
      '(',
      ['k int', 'what it gets'],
      ') ',
      ['bool', 'the type it hands back'],
      ' {\n\treturn ',
      ['k%2 != 0', 'what it hands back'],
      '\n}',
    ],
    capture: [
      'func makeCounter() func() int {\n\t',
      ['count := 0', 'belongs to makeCounter'],
      '\n\treturn func() int {\n\t\t',
      ['count++', 'uses the one outside'],
      '\n\t\treturn count\n\t}\n}',
    ],
    binding: [
      'a := func() int { return ',
      ['n', 'looked up when a is called'],
      ' }\n',
      ['kept := n', 'a new variable with the value of right now'],
      '\nb := func() int { return kept }',
    ],
    higher: [
      'for _, x := range xs {\n\tif ',
      ['x%2 == 0', 'filter: who may pass'],
      ' {\n\t\t',
      ['total +=', 'reduce: many become one'],
      ' ',
      ['x * x', 'map: what each one becomes'],
      '\n\t}\n}',
    ],
  },
  bridge: {
    values: {
      code: prog`
func twice(f func(int) int, x int) int {
	return f(f(x))
}

twice(addThree, 4)`,
      rows: {
        type: { code: 'f func(int) int', look: 'func(int) int' },
        hand: { code: 'twice(addThree, 4)', look: 'add_three' },
        run: { code: 'f(x)', look: 'f(x)' },
      },
    },
    lambdas: {
      code: prog`
countIf(xs, func(k int) bool {
	return k%2 != 0
})`,
      rows: {
        short: { none: true, instead: 'There is only the long form.' },
        long: { code: 'func(k int) bool { return … }', look: 'func(…) bool { … }' },
      },
    },
    capture: {
      code: prog`
func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}`,
      rows: {
        carry: { code: 'func() int { return count }', look: 'by name', note: 'Any variable around it.' },
        change: { code: 'count++', look: '++count' },
      },
    },
    binding: {
      code: prog`
show := func() int { return n }
n = 20
fmt.Println(show())`,
      rows: {
        what: { code: 'func() int { return n }', look: 'func()', means: 'shares', note: 'The number of the moment it is called.' },
        other: { code: 'kept := n', look: 'kept := n', note: 'Use kept in the function.' },
      },
    },
    higher: {
      code: prog`
total := 0
for _, x := range xs {
	if x%2 == 0 {
		total += x * x
	}
}`,
      rows: {
        keep: { none: true, instead: 'An if in the loop.' },
        turn: { none: true, instead: 'Work it out in the loop.' },
        fold: { code: 'total += …', look: 'total +=' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
package main

import "fmt"

func doubled(n int) int { return n * 2 }
func squared(n int) int { return n * n }

func main() {
	todo := []func(int) int{doubled, squared}
	for _, f := range todo {
		fmt.Println(f(5))
	}
}
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	words := []string{"pear", "fig", "banana"}
	slices.SortFunc(words, func(a, b string) int {
		return len(a) - len(b)
	})
	fmt.Println(words[0], words[1], words[2])
}
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	a := makeCounter()
	b := makeCounter()
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(b())
}
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
package main

import "fmt"

func main() {
	shows := []func() int{}
	for k := 0; k < 3; k++ {
		shows = append(shows, func() int { return k })
	}
	for _, show := range shows {
		fmt.Println(show())
	}
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
package main

import "fmt"

func main() {
	total := 0
	for _, x := range []int{1, 2, 3, 4} {
		if x%2 == 0 {
			total += x * x
		}
	}
	fmt.Println(total)
}
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
package main

import "fmt"

func addThree(n int) int { return n + 3 }

func twice(f func(int) int, x int) int { return f(f(x)) }

func main() {
	fmt.Println(twice(addThree(4), 4))
}
`,
      kind: 'compile',
      line: 10,
      shows: 'cannot use addThree(4) (value of type int) as func(int) int value in argument to twice',
      match: 'as func(int) int value in argument',
      why: 'The brackets call the function on the spot. What goes over is the number 7, and a number cannot be called.',
      fix: prog`
package main

import "fmt"

func addThree(n int) int { return n + 3 }

func twice(f func(int) int, x int) int { return f(f(x)) }

func main() {
	fmt.Println(twice(addThree, 4))
}
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
package main

import "fmt"

func main() {
	twice := func(k int) { return k * 2 }
	fmt.Println(twice(4))
}
`,
      kind: 'compile',
      line: 6,
      shows: 'too many return values',
      match: 'too many return values',
      why: 'A function that hands something back must say its type, also when it has no name.',
      fix: prog`
package main

import "fmt"

func main() {
	twice := func(k int) int { return k * 2 }
	fmt.Println(twice(4))
}
`,
      out: '8\n',
    },
    capture: {
      code: prog`
package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	fmt.Println(makeCounter()())
	fmt.Println(makeCounter()())
}
`,
      kind: 'wrong',
      line: [14, 15],
      shows: '1\n1\n',
      why: 'makeCounter() makes a new counter, with a new count, every time. Make one, and call that.',
      fix: prog`
package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	a := makeCounter()
	fmt.Println(a())
	fmt.Println(a())
}
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
package main

import "fmt"

func main() {
	shows := []func() int{}
	var k int
	for k = 0; k < 3; k++ {
		shows = append(shows, func() int { return k })
	}
	for _, show := range shows {
		fmt.Println(show())
	}
}
`,
      kind: 'wrong',
      line: [7, 8],
      shows: '3\n3\n3\n',
      why: 'This k lives outside the loop, so all three share it. Declared in the for line, each round has its own.',
      fix: prog`
package main

import "fmt"

func main() {
	shows := []func() int{}
	for k := 0; k < 3; k++ {
		shows = append(shows, func() int { return k })
	}
	for _, show := range shows {
		fmt.Println(show())
	}
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
package main

import "fmt"

func main() {
	total := 0
	for x := range []int{1, 3} {
		total += x
	}
	fmt.Println(total)
}
`,
      kind: 'wrong',
      line: 7,
      shows: '1\n',
      why: 'range hands out the position first, then the item. This adds the positions.',
      fix: prog`
package main

import "fmt"

func main() {
	total := 0
	for _, x := range []int{1, 3} {
		total += x
	}
	fmt.Println(total)
}
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'func makeAdder(n int) func(int) int {',
        '\treturn func(x int) int { return {{x + n|n|x}} }',
        '}',
        'func main() {',
        '\tadd5 := makeAdder(5)',
        '\tfmt.Println(add5(10))',
        '}',
      ],
      out: '15\n',
    },
    pipe: {
      before: prog`
package main

import "fmt"

func main() {
`,
      lines: ['\tfor _, x := range []int{1, 2, 3, 4} {', '\t\tif {{x%2 != 0|x%2 == 0|x > 2}} {', '\t\t\tfmt.Println(x * 10)', '\t\t}', '\t}'],
      after: '}',
      out: '10\n30\n',
      free: [[3, 4]],
    },
  },
  makes: {
    times: {
      starter: prog`
package main

import "fmt"

func addThree(n int) int { return n + 3 }

func applyTimes(f func(int) int, n, x int) int {
	if n > 0 {
		x = f(x)
	}
	return x
}

func main() {
	var n, x int
	fmt.Scan(&n, &x)
	fmt.Println(applyTimes(addThree, n, x))
}
`,
      idiom: 'A name for the type helps when it comes up often: `type step func(int) int`.',
    },
    big: {
      starter: prog`
package main

import "fmt"

func countIf(xs []int, test func(int) bool) int {
	count := 0
	for _, x := range xs {
		if test(x) {
			count++
		}
	}
	return count
}

func main() {
	xs := []int{}
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	fmt.Println(countIf(xs, func(k int) bool { return k > 0 }))
}
`,
      idiom: 'A plain loop with an `if` is what most Go programmers would write here.',
    },
    running: {
      starter: prog`
package main

import "fmt"

func makeTotal() func(int) int {
	sum := 0
	return func(x int) int {
		return sum + x
	}
}

func main() {
	add := makeTotal()
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		fmt.Println(add(x))
	}
}
`,
      idiom: 'Such functions are often called generators: `func makeTotal() func(int) int`.',
    },
    table: {
      starter: prog`
package main

import "fmt"

func main() {
	var x, k int
	fmt.Scan(&x)
	all := []func(int) int{}
	for k = 1; k <= 3; k++ {
		all = append(all, func(n int) int { return n * k })
	}
	for _, times := range all {
		fmt.Println(times(x))
	}
}
`,
      idiom: 'From Go 1.22 on, declaring k in the `for` line is all it takes.',
    },
    evens: {
      starter: prog`
package main

import "fmt"

func main() {
	total, x := 0, 0
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		total += x * x
	}
	fmt.Println(total)
}
`,
      idiom: 'One loop. Go programmers rarely chain functions over a slice.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
func doubled(n int) int {
	return n * 2
}

func apply(
	f func(int) int, x int,
) int {
	return f(x) + 1
}

fmt.Println(apply(doubled, 6))` },
    'cl-cap-out': { code: prog`
func makeAdder(
	n int,
) func(int) int {
	return func(x int) int {
		return x + n
	}
}

a := makeAdder(7)
b := makeAdder(1)
fmt.Println(a(10) + b(10))` },
    'cl-lam-js': { answer: 1, explain: 'Go functions always need return, with or without a name.' },
    'cl-bind-js': { answer: 1 },
    'cl-hof-lazy': { answer: 1, explain: 'A plain loop runs where it stands.' },
    'cl-val-type': { options: ['`func apply(f func(int) int, x int) int`', '`func apply(f int, x int) int`', '`func apply(func f, x int) int`'], answer: 0, miss: ['', 'Then f is a number, and a number cannot be called.', 'The name comes first, then the type. And the type says what goes in and out.'], explain: 'The name comes first, then the type: a func that takes an int and gives an int.' },
    'cl-lam-syntax': { options: ['`func(k int) int { return k * 2 }`', '`func(k int) { return k * 2 }`', '`func(k int) int { k * 2 }`'], answer: 0, miss: ['', 'It hands back a number, but its type does not say so.', 'return is missing. Go refuses it.'], explain: 'It looks like any other function. Only the name behind func is missing.' },
    'cl-lam-fill': { prompt: '`xs` holds 3, 8, 5 and 10. `countIf` counts the numbers that get a yes from the small function. What comes back?', code: prog`
countIf(xs, func(k int) bool {
	return k > 4
})` },
    'cl-cap-nonlocal': { code: prog`
func makeCounter() func() int {
	return func() int {
		count := 0
		count++
		return count
	}
}` },
    'cl-bind-py': { explain: 'Since Go 1.22 every round has a k of its own, and its function keeps that one.', code: prog`
fs := []func() int{}
for k := 0; k < 4; k++ {
	fs = append(fs, func() int {
		return k
	})
}
fmt.Println(fs[0](), fs[3]())` },
    'cl-bind-cpp': { code: prog`
n := 10
a := func() int { return n }
n = 20
b := func() int { return n }
fmt.Println(a(), b())` },
  },
}
export default pack
