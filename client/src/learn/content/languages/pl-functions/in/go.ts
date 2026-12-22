import { prog } from '../../prog'
import type { InLanguage } from '../draft'

export const go: InLanguage = {
  viz: {
    call: prog`
func square(x int) int {
	return x * x                 // @run
}
y := square(a) + square(b)       // @start,call,ret,add
fmt.Println(y)                   // @done`,
    args: prog`
func divide(total, size int) (int, int) { // @bind
	return total / size, total % size // @work,pack
}
q, r := divide(a, b)             // @start,call,unpack
fmt.Println(q, r)                // @done`,
    stack: prog`
func max2(a, b int) int {
	if a > b { return a }        // @m2
	return b                     // @ret2
}
func max3(a, b, c int) int {
	first := max2(a, b)          // @m3,got1
	return max2(first, c)        // @got2,ret3
}
fmt.Println(max3(a, b, c))       // @start,done`,
    overload: prog`
func area(side int) int {        // @one
	return side * side
}
func area(w, h int) int {        // @two,stop
	return w * h
}`,
    defaults: prog`
func totalWith(price, percent int) int { // @bind
	return price + price*percent/100 // @work
}
func total(price int) int {
	return totalWith(price, 18)  // @fill
}
fmt.Println(total(a))            // @call1,done1
fmt.Println(totalWith(a, b))     // @call2,done2`,
  },
  syntax: {
    define: [['func', 'starts a definition'], [' '], ['square', 'the name you will call'], ['('], ['x int', 'the parameter: its name, then its type'], [') '], ['int', 'the type it hands back'], [' '], ['{', 'the body starts'], ['\n\t'], ['return', 'ends the call and hands a value back'], [' '], ['x * x', 'the value handed back'], ['\n'], ['}', 'the body ends']],
    params: [['q, r', 'two new names, filled in order'], [' := '], ['divide', 'the function to call'], ['('], ['17', 'first argument: goes to total'], [', '], ['5', 'second argument: goes to size'], [')']],
    stack: [['got', 'filled only after b returns'], [' := '], ['b', 'the function to run now'], ['()', 'the call: this function waits here']],
    overloading: [['func '], ['areaSquare', 'one name for one job'], ['(side int) int { ... }\nfunc '], ['areaCircle', 'another job, another name'], ['(r float64) float64 { ... }']],
    defaults: [['func '], ['greet', 'the short name, for everyday calls'], ['(name string) {\n\t'], ['greetWith(name, "Hello")', 'calls the full version with the default'], ['\n}']],
  },
  bridge: {
    define: {
      Start: { text: 'func', means: 'keyword starts it' },
      'Parameter type': { text: 'x int', means: 'type' },
      'Result type': { text: ') int {', means: 'type' },
      Body: { text: '{ … }', means: 'body' },
      'Give a value back': { text: 'return x * x', means: 'hand back' },
      'Nothing to give back': { text: 'no result type', means: 'no value at all' },
    },
    params: {
      'Two results': { text: 'return q, r', means: 'several results', note: 'Two separate values, not one tuple.' },
      'Take them apart': { text: 'q, r := divide(17, 5)', means: 'names in order' },
      'Arguments by name': { text: null, means: 'by name', note: 'Order is all that counts.' },
    },
    overloading: {
      'Two functions named area': { text: 'refused', means: 'the compiler refuses' },
      'What to write': { text: 'areaSquare, areaRect', means: 'a name each' },
    },
    defaults: {
      'A default value': { text: null, means: 'default', note: 'Write a second function that fills it in.' },
      'When it is worked out': { text: 'at each call', means: 'at each call' },
      'Any number of arguments': { text: 'xs ...int', means: 'rest' },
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
	fmt.Println("squaring", x)
}

func main() {
	fmt.Println(square(7))
}
`,
      kind: 'compile',
      shows: 'missing return',
      why: 'The function promises an int but never hands one back.',
      fixed: prog`
package main

import "fmt"

func square(x int) int {
	fmt.Println("squaring", x)
	return x * x
}

func main() {
	fmt.Println(square(7))
}
`,
      out: 'squaring 7\n49\n',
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
      shows: 'not enough arguments in call to quotient',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fixed: prog`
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
      shows: 'area redeclared in this block',
      why: 'In Go a name belongs to one function only.',
      fixed: prog`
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
      shows: 'syntax error: unexpected = in parameter list',
      why: 'Go has no default values. A second function fills the value in.',
      fixed: prog`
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
    before: prog`
package main

import "fmt"

func square(x int) int {
	return x * x
}

`,
    lines: ['func sumSquares(a, b int) int {', '\tleft := square(a)', '\ttotal := left + square(b)', '\treturn total', '}'],
    after: prog`

func main() {
	fmt.Println(sumSquares(3, 4))
}
`,
    blank: { line: 2, answer: 'square(b)', others: ['square(a)', 'b'] },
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
      solution: prog`
package main

import "fmt"

func cube(n int) int {
	return n * n * n
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(cube(n))
}
`,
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
      solution: prog`
package main

import "fmt"

func order(a, b int) (int, int) {
	if a < b {
		return a, b
	}
	return b, a
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	low, high := order(a, b)
	fmt.Println(low, high)
}
`,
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
      solution: prog`
package main

import "fmt"

func totalWith(price, percent int) int {
	return price + price*percent/100
}

func total(price int) int {
	return totalWith(price, 18)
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
    },
  },
}
