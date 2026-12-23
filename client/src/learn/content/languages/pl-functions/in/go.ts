import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-fn-call': prog`
func square(x int) int {
	return x * x                 // @run
}
y := square(a) + square(b)       // @start,call,ret,add
fmt.Println(y)                   // @done`,
    'pl-fn-args': prog`
func divide(total, size int) (   // @bind
	int, int) {
	return total / size,         // @work1,pack
		total % size             // @work2
}
q, r := divide({=a}, {=b})       // @start,call,unpack
fmt.Println(q, r)                // @done`,
    'pl-fn-stack': prog`
func max2(a, b int) int {
	if a > b { return a }        // @m2
	return b                     // @ret2
}
func max3(a, b, c int) int {
	first := max2(a, b)          // @m3,got1
	return max2(first, c)        // @got2
}
fmt.Println(max3(a, b, c))       // @start,done`,
    'pl-fn-overload': prog`
func area(side int) int {        // @one
	return side * side
}
func area(w, h int) int {        // @two,stop
	return w * h
}`,
    'pl-fn-default': prog`
func totalWith(price,            // @bind
	percent int) int {
	return price +               // @work
		price*percent/100
}
func total(price int) int {
	return totalWith(price, 18)  // @fill
}
fmt.Println(total({=a}))         // @call1,done1
fmt.Println(totalWith({=a}, {=b})) // @call2,done2`,
  },
  syntax: {
    define: [
      ['func', 'starts a definition'],
      ' ',
      ['square', 'the name you will call'],
      '(',
      ['x int', 'the parameter: its name, then its type'],
      ') ',
      ['int', 'the type it hands back'],
      ' ',
      ['{', 'the body starts'],
      '\n\t',
      ['return', 'ends the call and hands a value back'],
      ' ',
      ['x * x', 'the value handed back'],
      '\n',
      ['}', 'the body ends'],
    ],
    params: [
      ['q, r', 'two new names, filled in order'],
      ' := ',
      ['divide', 'the function to call'],
      '(',
      ['17', 'first argument: goes to total'],
      ', ',
      ['5', 'second argument: goes to size'],
      ')',
    ],
    stack: [
      ['got', 'filled only after b returns'],
      ' := ',
      ['b', 'the function to run now'],
      ['()', 'the call: this function waits here'],
    ],
    overloading: [
      'func ',
      ['areaSquare', 'one name for one job'],
      '(side int) int { ... }\nfunc ',
      ['areaCircle', 'another job, another name'],
      '(r float64) float64 { ... }',
    ],
    defaults: [
      'func ',
      ['greet', 'the short name, for everyday calls'],
      '(name string) {\n\t',
      ['greetWith(name, "Hello")', 'calls the full version with the default'],
      '\n}',
    ],
  },
  bridge: {
    define: {
      code: prog`
func square(x int) int {
	return x * x
}

func hello() {
	fmt.Println("hello")
}`,
      rows: {
        start: { code: 'func', look: 'func' },
        param: { code: 'x int', look: 'name type' },
        result: { code: ') int {', look: 'type after' },
        give: { code: 'return x * x', look: 'return x * x' },
        nothing: { code: 'func hello() {', look: 'no result type' },
      },
    },
    params: {
      code: prog`
func divide(total, size int) (int, int) {
	return total / size, total % size
}

q, r := divide(17, 5)`,
      rows: {
        two: { code: 'return a, b', look: 'return a, b', means: 'two values', note: 'Two separate values. They cannot be kept as one.' },
        apart: { code: 'q, r := …', look: 'q, r :=' },
        names: { none: true, instead: 'Only the order counts.' },
      },
    },
    overloading: {
      code: prog`
func areaSquare(side int) int {
	return side * side
}

func areaRect(w, h int) int {
	return w * h
}`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'refused', note: 'Refused. The program does not compile.' },
        names: { code: 'areaSquare', look: 'areaSquare' },
      },
    },
    defaults: {
      code: prog`
func greetWith(name, greeting string) {
	fmt.Println(greeting, name)
}

func greet(name string) {
	greetWith(name, "Hello")
}

greet("Asha")`,
      rows: {
        value: { none: true, instead: 'Write a second function that passes the usual value.' },
        list: { none: true, instead: 'Pass nil: a nil slice works as an empty one.' },
        rest: { code: 'xs ...int', look: 'xs ...int' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
package main

import (
	"fmt"
	"strings"
)

func square(x int) int {
	return x * x
}

func rule(width int) { // no result type: gives nothing back
	fmt.Println(strings.Repeat("-", width))
}

func main() {
	fmt.Println(square(3) + square(4))
	fmt.Println(square(square(2)))
	rule(5)
}
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
package main

import "fmt"

func divide(total, size int) (int, int) {
	return total / size, total % size
}

func main() {
	q, r := divide(17, 5)
	fmt.Println(q, r)
	q, r = divide(5, 17) // same values, other order
	fmt.Println(q, r)
}
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
package main

import "fmt"

func b() int {
	x := 3
	return x * 10
}

func a() int {
	x := 2
	got := b() // a waits here
	fmt.Println("a:", x, got)
	return x + got
}

func main() {
	x := 1
	got := a()
	fmt.Println("main:", x, got)
}
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
package main

import (
	"fmt"
	"math"
)

func areaSquare(side int) int {
	return side * side
}

func areaCircle(r float64) float64 {
	return math.Pi * r * r
}

func main() {
	fmt.Println(areaSquare(4))
	fmt.Printf("%.2f\n", areaCircle(4.0))
}
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
package main

import "fmt"

func greetWith(name, greeting string) {
	fmt.Println(greeting, name)
}

func greet(name string) { // fills the default in
	greetWith(name, "Hello")
}

func main() {
	greet("Asha")
	greetWith("Ravi", "Namaste")
}
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
package main

import "fmt"

func square(x int) int {
	x = x * x
}

func main() {
	fmt.Println(square(7))
}
`,
      kind: 'compile',
      line: 6,
      shows: './main.go:7:1: missing return',
      match: 'missing return',
      why: 'The function promises an int but never hands one back.',
      fix: prog`
package main

import "fmt"

func square(x int) int {
	return x * x
}

func main() {
	fmt.Println(square(7))
}
`,
      out: '49\n',
    },
    params: {
      code: prog`
package main

import "fmt"

func quotient(total, size int) int {
	return total / size
}

func main() {
	fmt.Println(quotient(17))
}
`,
      kind: 'compile',
      line: 10,
      shows: './main.go:10:23: not enough arguments in call to quotient',
      match: 'not enough arguments in call',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fix: prog`
package main

import "fmt"

func quotient(total, size int) int {
	return total / size
}

func main() {
	fmt.Println(quotient(17, 5))
}
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
package main

import "fmt"

func area(side int) int {
	return side * side
}

func area(w, h int) int {
	return w * h
}

func main() {
	fmt.Println(area(4))
}
`,
      kind: 'compile',
      line: [5, 9, 14],
      shows: './main.go:9:6: area redeclared in this block',
      match: 'redeclared',
      why: 'In Go a name belongs to one function only.',
      fix: prog`
package main

import "fmt"

func areaSquare(side int) int {
	return side * side
}

func areaRect(w, h int) int {
	return w * h
}

func main() {
	fmt.Println(areaSquare(4))
	fmt.Println(areaRect(3, 5))
}
`,
      out: '16\n15\n',
    },
    defaults: {
      code: prog`
package main

import "fmt"

func greet(name string, greeting string = "Hello") {
	fmt.Println(greeting, name)
}

func main() {
	greet("Asha")
}
`,
      kind: 'compile',
      line: [5, 7],
      shows: './main.go:5:41: syntax error: unexpected = in parameter list',
      match: 'syntax error',
      why: 'Go has no default values. A second function fills the value in.',
      fix: prog`
package main

import "fmt"

func greetWith(name string, greeting string) {
	fmt.Println(greeting, name)
}

func greet(name string) {
	greetWith(name, "Hello")
}

func main() {
	greet("Asha")
}
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
package main

import "fmt"

func square(x int) int {
	return x * x
}
`,
      lines: [
        'func sumSquares(a, b int) int {',
        '\tleft := square(a)',
        '\ttotal := left + {{square(b)|square(a)|b}}',
        '\treturn total',
        '}',
      ],
      after: prog`

func main() {
	fmt.Println(sumSquares(3, 4))
}
`,
      out: '25\n',
    },
    minutes: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'func split(all int) (int, int) {',
        '\tminutes := {{all / 60|all % 60}}',
        '\tseconds := all % 60',
        '\treturn {{minutes, seconds|seconds, minutes}}',
        '}',
      ],
      free: [[1, 2]],
      after: prog`
func main() {
	m, s := split(130)
	fmt.Println(m, s)
}
`,
      out: '2 10\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
package main

import "fmt"

func cube(n int) int {
	// write the body here
	return 0
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(cube(n))
}
`,
      idiom: 'Go has no sign for powers. Multiplying is the usual way.',
    },
    order: {
      starter: prog`
package main

import "fmt"

func order(a, b int) (int, int) {
	// give back the smaller, then the larger
	return a, b
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	low, high := order(a, b)
	fmt.Println(low, high)
}
`,
      idiom: 'Go has `min` and `max` built in: `return min(a, b), max(a, b)`.',
    },
    total: {
      starter: prog`
package main

import "fmt"

func totalWith(price, percent int) int {
	// add percent % to the price
	return price
}

func total(price int) int {
	// the short version: use 18 percent
	return price
}

func main() {
	var price, percent int
	count, _ := fmt.Scan(&price, &percent)
	if count == 2 {
		fmt.Println(totalWith(price, percent))
	} else {
		fmt.Println(total(price))
	}
}
`,
      idiom: 'The short function calls the full one, so the sum stands in one place.',
    },
    four: {
      starter: prog`
package main

import "fmt"

func max2(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func max4(a, b, c, d int) int {
	// only call max2 in here
	return max2(a, b)
}

func main() {
	var a, b, c, d int
	fmt.Scan(&a, &b, &c, &d)
	fmt.Println(max4(a, b, c, d))
}
`,
      idiom: 'The built-in `max(a, b, c, d)` takes as many as you like.',
    },
    area: {
      starter: prog`
package main

import "fmt"

func areaRect(w, h int) int {
	return w * h
}

func areaSquare(side int) int {
	return side
}

func main() {
	var w, h int
	count, _ := fmt.Scan(&w, &h)
	if count == 2 {
		fmt.Println(areaRect(w, h))
	} else {
		fmt.Println(areaSquare(w))
	}
}
`,
      idiom: 'Two clear names, one calling the other: that is the Go way.',
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
func f() int {
	x := 50
	return x
}

func main() {
	x := 1
	y := f()
	fmt.Println(x + y)
}` },
    'fn-dflt-how': { answer: 2, explain: 'There are no default values and no overloads, so the short version gets a name of its own.' },
    'fn-par-two': { options: ['`low := order(9, 4)`', '`(low, high) := order(9, 4)`', '`low, high := order(9, 4)`'], answer: 2, miss: ['Two values do not fit into one name.', 'No brackets on the left in Go.', ''], explain: 'Two values need two names on the left: low is 4, high is 9.' },
  },
}
export default pack
