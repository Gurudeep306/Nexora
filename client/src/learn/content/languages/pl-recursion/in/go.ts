import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-rec-fact': prog`
func fact(n int) int {
	if n <= 1 {
		return 1                 // @base
	}
	rest := fact(n - 1)          // @call,ret
	return n * rest              // @give
}
// in main
fmt.Println(fact({=n}))          // @start,done`,
    'pl-rec-sum': prog`
func total(xs []int) int {
	if len(xs) == 0 {
		return 0                 // @base
	}
	rest := total(xs[1:])        // @call,ret
	return xs[0] + rest          // @give
}
// in main
fmt.Println(total(xs))           // @start,done`,
    'pl-rec-order': prog`
func steps(n int) {
	if n == 0 {
		return                   // @base
	}
	fmt.Println("down", n)       // @before
	steps(n - 1)
	fmt.Println("up", n)         // @after
}
// in main
steps({=n})                      // @start,done`,
    'pl-rec-fib': prog`
func fib(n int) int {
	if n < 2 {
		return n                 // @base
	}
	return fib(n-1) +            // @call
		fib(n-2)                 // @ret
}
// in main
fmt.Println(fib({=n}))           // @start,done`,
    'pl-rec-depth': prog`
func upTo(n int) int {
	if n == 0 {
		return 0                 // @base
	}
	return n + upTo(n-1)         // @call,full
}

total := 0                       // @loop
for k := 1; k <= {=n}; k++ {
	total += k                   // @add
}
fmt.Println(total)               // @done`,
  },
  syntax: {
    basics: [
      'func fact(n int) int {\n\t',
      ['if n <= 1 {\n\t\treturn 1\n\t}', 'the smallest problem, answered at once'],
      '\n\treturn ',
      ['n *', 'this call\'s own small part'],
      ' ',
      ['fact(n-1)', 'the same question, one step smaller'],
      '\n}',
    ],
    thinking: [
      'return ',
      ['xs[0]', 'the first number'],
      ' + total(',
      ['xs[1:]', 'everything but the first, not copied'],
      ')',
    ],
    order: [
      ['fmt.Println("down", n)', 'runs on the way down'],
      '\n',
      ['steps(n - 1)', 'everything smaller happens here'],
      '\n',
      ['fmt.Println("up", n)', 'runs on the way back up'],
    ],
    tree: [
      'if ',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ' {\n\treturn n\n}\nreturn ',
      ['fib(n-1)', 'runs to its very end first'],
      ' + ',
      ['fib(n-2)', 'starts only after that'],
    ],
    limits: [
      ['total := 0', 'one box, instead of one per call'],
      '\nfor k := 1; ',
      ['k <= n', 'the end takes the base case\'s place'],
      '; k++ {\n\t',
      ['total += k', 'the waiting work, done at once'],
      '\n}',
    ],
  },
  bridge: {
    basics: {
      code: prog`
func fact(n int) int {
	if n <= 1 {
		return 1
	}
	return n * fact(n-1)
}`,
      rows: {
        stop: { code: 'if n <= 1 { return 1 }', look: 'if … { return }' },
        call: { code: 'fact(n - 1)', look: 'fact(n - 1)' },
        types: { code: 'func fact(n int) int', look: 'fact(n int) int' },
      },
    },
    thinking: {
      code: prog`
func total(xs []int) int {
	if len(xs) == 0 {
		return 0
	}
	return xs[0] + total(xs[1:])
}`,
      rows: {
        empty: { code: 'len(xs) == 0', look: 'len(xs) == 0' },
        rest: { code: 'xs[1:]', look: 'xs[1:]', means: 'shares', note: 'The same numbers, seen from the second one.' },
      },
    },
    order: {
      code: prog`
func steps(n int) {
	if n == 0 {
		return
	}
	fmt.Print(n, " ")
	steps(n - 1)
	fmt.Print(n, " ")
}`,
      rows: {
        early: { code: 'return', look: 'return' },
        line: { code: 'fmt.Print(n, " ")', look: 'fmt.Print', note: 'Print, not Println.' },
      },
    },
    tree: {
      code: prog`
var memo [91]int

func fib(n int) int {
	if n < 2 {
		return n
	}
	if memo[n] != 0 {
		return memo[n]
	}
	memo[n] = fib(n-1) + fib(n-2)
	return memo[n]
}`,
      rows: {
        keep: { code: 'var memo [91]int', look: 'list', note: 'It starts full of zeros.' },
        seen: { code: 'if memo[n] != 0', look: 'memo[n]' },
      },
    },
    limits: {
      code: prog`
total := 0
for k := 1; k <= n; k++ {
	total += k
}`,
      rows: {
        full: { code: 'fatal error: stack overflow', look: 'fatal error', means: 'stopped', note: 'The stack grows to 1 GB first, so millions of calls fit.' },
        loop: { code: 'for k := 1; k <= n; k++', look: 'for k := 1; …' },
      },
    },
  },
  labs: {
    basics: {
      code: prog`
package main

import "fmt"

func upTo(n int) int {
	if n == 0 {
		return 0
	}
	return n + upTo(n-1)
}

func main() {
	fmt.Println(upTo(4))
}
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
package main

import "fmt"

func digitSum(n int) int {
	if n < 10 {
		return n
	}
	return n%10 + digitSum(n/10)
}

func main() {
	fmt.Println(digitSum(508))
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
package main

import "fmt"

func show(n int) {
	if n == 0 {
		return
	}
	show(n - 1)
	fmt.Println(n)
}

func main() {
	show(3)
}
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
package main

import "fmt"

func calls(n int) int {
	if n < 2 {
		return 1
	}
	return 1 + calls(n-1) + calls(n-2)
}

func main() {
	fmt.Println(calls(5))
}
`,
      out: '15\n',
    },
    limits: {
      code: prog`
package main

import "fmt"

func halvings(n int) int {
	if n <= 1 {
		return 0
	}
	return 1 + halvings(n/2)
}

func main() {
	fmt.Println(halvings(1_000_000))
}
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
package main

import "fmt"

func fact(n int) int {
	if n == 0 {
		return 0
	}
	return n * fact(n-1)
}

func main() {
	fmt.Println(fact(4))
}
`,
      kind: 'wrong',
      line: 7,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
package main

import "fmt"

func fact(n int) int {
	if n == 0 {
		return 1
	}
	return n * fact(n-1)
}

func main() {
	fmt.Println(fact(4))
}
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
package main

import "fmt"

func digitSum(n int) int {
	if n < 10 {
		return n
	}
	digitSum(n / 10)
	return n % 10
}

func main() {
	fmt.Println(digitSum(508))
}
`,
      kind: 'wrong',
      line: [9, 10],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
package main

import "fmt"

func digitSum(n int) int {
	if n < 10 {
		return n
	}
	return n%10 + digitSum(n/10)
}

func main() {
	fmt.Println(digitSum(508))
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
package main

import "fmt"

func countdown(n int) {
	if n == 0 {
		return
	}
	countdown(n - 1)
	fmt.Println(n)
}

func main() {
	countdown(3)
}
`,
      kind: 'wrong',
      line: [9, 10],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
package main

import "fmt"

func countdown(n int) {
	if n == 0 {
		return
	}
	fmt.Println(n)
	countdown(n - 1)
}

func main() {
	countdown(3)
}
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
package main

import "fmt"

var calls = 0

func fib(n int) int {
	memo := [21]int{}
	calls++
	if n < 2 {
		return n
	}
	if memo[n] != 0 {
		return memo[n]
	}
	memo[n] = fib(n-1) + fib(n-2)
	return memo[n]
}

func main() {
	fmt.Println(fib(20))
	fmt.Println(calls, "calls")
}
`,
      kind: 'wrong',
      line: 8,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
package main

import "fmt"

var calls = 0
var memo [21]int

func fib(n int) int {
	calls++
	if n < 2 {
		return n
	}
	if memo[n] != 0 {
		return memo[n]
	}
	memo[n] = fib(n-1) + fib(n-2)
	return memo[n]
}

func main() {
	fmt.Println(fib(20))
	fmt.Println(calls, "calls")
}
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
package main

import "fmt"

func pairs(n int) int {
	if n == 0 {
		return 0
	}
	return 1 + pairs(n-2)
}

func main() {
	fmt.Println(pairs(7))
}
`,
      kind: 'runtime',
      line: 6,
      shows: 'runtime: goroutine stack exceeds 1000000000-byte limit\nfatal error: stack overflow',
      match: 'stack overflow',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
package main

import "fmt"

func pairs(n int) int {
	if n < 2 {
		return 0
	}
	return 1 + pairs(n-2)
}

func main() {
	fmt.Println(pairs(7))
}
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'func gcd(a, b int) int {',
        '\tif b == 0 {',
        '\t\treturn a',
        '\t}',
        '\treturn gcd({{b, a%b|b%a, a|a, a%b}})',
        '}',
      ],
      after: prog`
func main() {
	fmt.Println(gcd(12, 18))
}
`,
      out: '6\n',
    },
    binary: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'func binary(n int) {',
        '\tif n >= 2 {',
        '\t\tbinary({{n / 2|n - 1|n % 2}})',
        '\t}',
        '\tfmt.Print(n % 2)',
        '}',
      ],
      after: prog`
func main() {
	binary(6)
	fmt.Println()
}
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
package main

import "fmt"

func power(b, e int) int {
	if e == 0 {
		return 1
	}
	return b
}

func main() {
	var b, e int
	fmt.Scan(&b, &e)
	fmt.Println(power(b, e))
}
`,
      idiom: '`math.Pow` works in `float64`. For ints, a small function like this is normal.',
    },
    digits: {
      starter: prog`
package main

import "fmt"

func digits(n int) int {
	if n < 10 {
		return 1
	}
	return digits(n / 10)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(digits(n))
}
`,
      idiom: '`len(strconv.Itoa(n))` is the short way.',
    },
    there: {
      starter: prog`
package main

import "fmt"

func thereAndBack(n int) {
	fmt.Println(n)
	if n == 1 {
		return
	}
	thereAndBack(n - 1)
}

func main() {
	var n int
	fmt.Scan(&n)
	thereAndBack(n)
}
`,
      idiom: 'Go people would write two loops. For trees they do it just like this.',
    },
    climb: {
      starter: prog`
package main

import "fmt"

func climb(n int) int {
	if n <= 1 {
		return 1
	}
	return climb(n - 1)
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(climb(n))
}
`,
      idiom: '`a, b = b, a+b` in a loop answers at once, even for large n.',
    },
    loop: {
      starter: prog`
package main

import "fmt"

// if n is 0: 0, else n + upTo(n-1)
func upTo(n int) int {
	total := 0
	total += n
	return total
}

func main() {
	var n int
	fmt.Scan(&n)
	fmt.Println(upTo(n))
}
`,
      idiom: '`n * (n + 1) / 2` needs no loop at all.',
    },
  },
  questions: {
    'rc-ord-out': { code: prog`
func p(n int) {
	if n == 0 {
		return
	}
	p(n - 1)
	fmt.Print(n, " ")
}

p(4)` },
    'rc-bas-out': { code: prog`
func f(n int) int {
	if n == 0 {
		return 0
	}
	return 2 + f(n-1)
}` },
    'rc-lim-python': { answer: 0, explain: 'Go lets the stack grow to 1 GB, then stops the program. That cannot be caught.' },
    'rc-lim-match': { code: prog`
runtime: goroutine stack exceeds
1000000000-byte limit
fatal error: stack overflow` },
  },
}
export default pack
