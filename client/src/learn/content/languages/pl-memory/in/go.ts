import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-mem-stack': prog`
func square(n int) int {         // @squareIn
	s := n * n                   // @squareRun
	return s                     // @squareOut
}
func cube(n int) int {           // @cubeIn
	c := n * n * n               // @cubeRun
	return c                     // @cubeOut
}
// in main
x := square(a)                   // @start
y := cube(a)
fmt.Println(x + y)               // @done`,
    'pl-mem-heap': prog`
func squares(n int) []int {      // @call
	var xs []int                 // @alloc
	for i := 0; i < n; i++ {
		xs = append(xs, i*i)     // @fill
	}
	return xs                    // @ret
}
// in main
s := squares(n)                  // @start
fmt.Println(s[n-1])              // @use
s = nil                          // @free`,
    'pl-mem-copy': prog`
a := []int{1, 2, 3}              // @start
b := a                           // @copy
b[0] = x                         // @change
fmt.Println(a[0], b[0])          // @read`,
    'pl-mem-free': prog`
func work(r int) {
	xs := []int{r, r}            // @make
	use(xs)
}                                // @end
// in main
for r := 1; r <= rounds; r++ {   // @start
	work(r)
}
// the program goes on           // @done`,
    'pl-mem-depth': prog`
func sum(n int) int {            // @call,full
	if n == 0 {
		return 0                 // @base
	}
	return n + sum(n-1)          // @ret
}
// in main
fmt.Println(sum(n))              // @start,done`,
  },
  syntax: {
    stack: [
      'func square(',
      ['n int', 'one slot in this call’s frame'],
      ') int {\n\t',
      ['s', 'one more slot in the frame'],
      ' := n * n\n\t',
      ['return s', 'hands the value back; the frame ends'],
      '\n}',
    ],
    heap: [
      ['xs', 'in the frame: an arrow and two sizes'],
      ' := ',
      ['make', 'ask for the block'],
      '(',
      ['[]int', 'a list of whole numbers'],
      ', ',
      ['n', 'how many, all 0 at first'],
      ')',
    ],
    objects: [
      'b := ',
      ['a', 'the arrow is copied: same numbers'],
      '\nc := ',
      ['slices.Clone(a)', 'a new list with the same numbers'],
    ],
    cleanup: [
      ['xs', 'the name that held the list'],
      ' = ',
      ['nil', 'points nowhere now: one arrow fewer'],
    ],
    depth: [
      'if n == 0 {\n\t',
      ['return 0', 'the stop: no further call'],
      '\n}\nreturn ',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['sum(n-1)', 'one more frame'],
    ],
  },
  bridge: {
    stack: {
      code: prog`
var total int
total = 0
fmt.Println(total)`,
      rows: {
        make: { code: 'var total int', look: 'var name type' },
        read: { code: 'fmt.Println(total)', look: 'read', means: 'zero', note: '0. Every type has a zero value.' },
      },
    },
    heap: {
      code: prog`
n := 3
xs := make([]int, n)
xs[0] = 5
fmt.Println(xs[0])`,
      rows: {
        make: { code: 'make([]int, n)', look: 'make' },
        fresh: { code: '0', look: 'zeros' },
        back: { code: 'nothing to write', look: 'nothing' },
      },
    },
    objects: {
      code: prog`
a := []int{1, 2, 3}
b := a
c := slices.Clone(a)
b[0] = 9`,
      rows: {
        assign: { code: 'b := a', look: 'b = a', means: 'shares', note: 'Two slices, one array under them.' },
        copy: { code: 'slices.Clone(a)', look: 'Clone' },
        same: { code: '&a[0] == &b[0]', look: '&a[0] == &b[0]', note: 'a == b is refused for slices.' },
      },
    },
    cleanup: {
      code: prog`
func work() {
	xs := []int{1, 2, 3}
	fmt.Println(xs[0])
}`,
      rows: {
        who: { code: 'the collector', look: 'the language', means: 'collector' },
        when: { code: 'some time later', look: 'later' },
        early: { code: 'xs = nil', look: 'name = nothing' },
      },
    },
    depth: {
      code: prog`
func sum(n int) int {
	if n == 0 {
		return 0
	}
	return n + sum(n-1)
}`,
      rows: {
        says: { code: 'stack overflow', look: 'fatal error' },
        room: { code: 'up to 1 GB', look: '1 GB', note: 'It starts tiny and grows.' },
        catch: { none: true, instead: 'recover does not stop it. The program is ended.' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
package main

import "fmt"

func half(n int) int {
	fmt.Println("half in")
	r := n / 2
	fmt.Println("half out")
	return r
}

func quarter(n int) int {
	fmt.Println("quarter in")
	r := half(half(n))
	fmt.Println("quarter out")
	return r
}

func main() {
	fmt.Println(quarter(12))
}
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
package main

import "fmt"

func squares(n int) []int {
	xs := make([]int, n)
	for i := range xs {
		xs[i] = i * i
	}
	return xs
}

func main() {
	s := squares(4)
	t := squares(3)
	s[0] = 100
	fmt.Println(s[0], s[1], s[2], s[3])
	fmt.Println(t[0], t[1], t[2])
}
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	a := []int{1, 2, 3}
	b := a
	c := slices.Clone(a)
	b[0] = 9
	c[1] = 7
	fmt.Println(a[0], a[1], a[2])
	fmt.Println(b[0], b[1], b[2])
	fmt.Println(c[0], c[1], c[2])
}
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
    },
    cleanup: {
      code: prog`
package main

import "fmt"

func main() {
	var kept [][]int
	for round := 1; round <= 4; round++ {
		block := make([]int, 1000)
		if round%2 == 0 {
			kept = append(kept, block) // another arrow: this one stays
		}
	}
	fmt.Println(len(kept))
}
`,
      out: '2\n',
    },
    depth: {
      code: prog`
package main

import "fmt"

func steps(n int) int {
	if n == 1 {
		return 1
	}
	return 1 + steps(n/2)
}

func main() {
	fmt.Println(steps(1000000))
}
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
package main

import "fmt"

func smallest(numbers []int) int {
	var best int
	for _, n := range numbers {
		if n < best {
			best = n
		}
	}
	return best
}

func main() {
	fmt.Println(smallest([]int{7, 3, 9}))
}
`,
      kind: 'wrong',
      line: 6,
      shows: '0\n',
      why: 'An unfilled int is 0 in Go. Nothing in the list is smaller than 0, so best never changes.',
      fix: prog`
package main

import "fmt"

func smallest(numbers []int) int {
	best := numbers[0]
	for _, n := range numbers {
		if n < best {
			best = n
		}
	}
	return best
}

func main() {
	fmt.Println(smallest([]int{7, 3, 9}))
}
`,
      out: '3\n',
    },
    heap: {
      code: prog`
package main

import "fmt"

func main() {
	var xs []int
	xs[0] = 5
	fmt.Println(xs[0])
}
`,
      kind: 'runtime',
      line: [6, 7],
      shows: 'panic: runtime error: index out of range [0] with length 0',
      match: 'index out of range [0] with length 0',
      why: 'xs is nil: a list with no block and no places. There is no place 0 to write to.',
      fix: prog`
package main

import "fmt"

func main() {
	xs := make([]int, 3)
	xs[0] = 5
	fmt.Println(xs[0])
}
`,
      out: '5\n',
    },
    objects: {
      code: prog`
package main

import "fmt"

func main() {
	empty := []int{0, 0}
	grid := [][]int{empty, empty}
	grid[0][0] = 1
	for _, row := range grid {
		fmt.Println(row[0], row[1])
	}
}
`,
      kind: 'wrong',
      line: [7, 6],
      shows: '1 0\n1 0\n',
      why: 'Both rows of grid lead to the one list called empty, so both show the 1.',
      fix: prog`
package main

import "fmt"

func main() {
	grid := [][]int{{0, 0}, {0, 0}} // two lists of their own
	grid[0][0] = 1
	for _, row := range grid {
		fmt.Println(row[0], row[1])
	}
}
`,
      out: '1 0\n0 0\n',
    },
    cleanup: {
      code: prog`
package main

import "fmt"

var history [][]int

func handle() {
	page := make([]int, 1000) // we only need the newest
	history = append(history, page)
}

func main() {
	for request := 0; request < 500; request++ {
		handle()
	}
	fmt.Println("pages held:", len(history))
}
`,
      kind: 'wrong',
      line: 9,
      shows: 'pages held: 500\n',
      why: 'history still leads to every page, so none can be freed. With enough requests the memory runs out.',
      fix: prog`
package main

import "fmt"

var history [][]int

func handle() {
	page := make([]int, 1000)
	history = [][]int{page} // the older page has no arrow any more
}

func main() {
	for request := 0; request < 500; request++ {
		handle()
	}
	fmt.Println("pages held:", len(history))
}
`,
      out: 'pages held: 1\n',
    },
    depth: {
      code: prog`
package main

import (
	"fmt"
	"runtime/debug"
)

func countdown(n int) string {
	if n == 0 {
		return "go"
	}
	return fmt.Sprint(n, " ") + countdown(n-2)
}

func main() {
	debug.SetMaxStack(8 << 20) // 8 MB, instead of 1 GB
	fmt.Println(countdown(5))
}
`,
      kind: 'runtime',
      line: [9, 12],
      shows: 'runtime: goroutine stack exceeds 8388608-byte limit\nfatal error: stack overflow',
      match: 'fatal error: stack overflow',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
package main

import "fmt"

func countdown(n int) string {
	if n <= 0 {
		return "go"
	}
	return fmt.Sprint(n, " ") + countdown(n-2)
}

func main() {
	fmt.Println(countdown(5))
}
`,
      out: '5 3 1 go\n',
    },
  },
  arrange: {
    own: {
      before: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {`,
      lines: [
        '\ta := []int{1, 2, 3}',
        '\tb := {{slices.Clone(a)|a}}',
        '\tb[0] = 9',
        '\tfmt.Println(a)',
        '\tfmt.Println(b)',
      ],
      after: prog`
}
`,
      free: [[2, 3]],
      out: '[1 2 3]\n[9 2 3]\n',
    },
    doubles: {
      before: prog`
package main

import "fmt"

func doubles(n int) []int {`,
      lines: [
        '\tvar xs []int',
        '\tfor i := 1; i {{<=|<}} n; i++ {',
        '\t\txs = append(xs, {{i*2|i|n}})',
        '\t}',
        '\treturn {{xs|nil}}',
        '}',
      ],
      after: prog`

func main() {
	fmt.Println(doubles(3))
}
`,
      out: '[2 4 6]\n',
    },
  },
  makes: {
    digits: {
      idiom: '`for n > 0` is Go’s while loop.',
      starter: prog`
package main

import "fmt"

func digitSum(n int) int {
	// add the digits of n
	return n
}

func main() {
	var count, n int
	fmt.Scan(&count)
	for i := 0; i < count; i++ {
		fmt.Scan(&n)
		fmt.Println(digitSum(n))
	}
}
`,
    },
    remember: {
      idiom: '`held[0] = nil` first: otherwise the array below still leads to the old page.',
      starter: prog`
package main

import "fmt"

var held [][]int

func remember(number int) {
	page := make([]int, 1000)
	page[0] = number
	held = append(held, page)
	// more than three? let the oldest go
}

func main() {
	var n, number int
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		fmt.Scan(&number)
		remember(number)
	}
	for _, page := range held {
		fmt.Print(page[0], " ")
	}
	fmt.Println()
}
`,
    },
    countdown: {
      idiom: '`make([]int, n)` when you know the length, `append` when you do not.',
      starter: prog`
package main

import "fmt"

func countdown(n int) []int {
	xs := make([]int, n)
	// fill xs with n, n - 1, ..., 1
	return xs
}

func main() {
	var n int
	fmt.Scan(&n)
	for _, x := range countdown(n) {
		fmt.Print(x, " ")
	}
	fmt.Println()
}
`,
    },
    raised: {
      idiom: 'A slice parameter shares its array, so write into one you made.',
      starter: prog`
package main

import "fmt"

func raised(marks []int) []int {
	// this changes the old list; make a new one instead
	for i := range marks {
		marks[i] += 10
	}
	return marks
}

func show(xs []int) {
	for _, x := range xs {
		fmt.Print(x, " ")
	}
	fmt.Println()
}

func main() {
	var n int
	fmt.Scan(&n)
	marks := make([]int, n)
	for i := range marks {
		fmt.Scan(&marks[i])
	}
	fresh := raised(marks)
	show(marks)
	show(fresh)
}
`,
    },
    fits: {
      idiom: '`/` between two ints drops the rest, and that is just what you need here.',
      starter: prog`
package main

import "fmt"

func main() {
	var stack, frame, calls int
	fmt.Scan(&stack, &frame, &calls)
	fit := 0  // how many frames fit?
	fmt.Println(fit)
	fmt.Println("fits")  // or too deep?
}
`,
    },
  },
  questions: {
    'mem-dep-catch': { answer: 2, miss: ['recover doesn’t help here. This one can’t be caught.', 'No call is ever skipped quietly.', ''], explain: 'The program is ended on the spot. So the depth has to be right from the start, or you write a loop.' },
    'mem-obj-which': { prompt: 'a is a slice of three numbers. What does `b := a` copy?', options: ['Every number in the slice', 'Only the slice itself: the arrow, the length and the capacity', 'Nothing. b is empty', 'Only the first number'], miss: ['For that there is slices.Clone or copy.', '', 'b shows the same three numbers.', 'The arrow leads to the whole row, not to one number.'], explain: 'After it, two slices lead to one row of numbers. A change through b is seen through a.' },
    'mem-stk-local': { code: prog`
func tick() int {
	n := 10
	n++
	return n
}

// in main
fmt.Println(tick(), tick(), tick())` },
    'mem-obj-out': { code: prog`
a := []int{1, 2, 3}
b := a
b[0] = 8
fmt.Println(a[0])` },
    'mem-obj-copy': { miss: ['A second slice over the same numbers.', 'Another slice, still over the same numbers.', ''], options: ['`b := a`', '`b := a[:]`', '`b := slices.Clone(a)`'], answer: 2, explain: 'Clone makes a new list. `a[:]` is another slice over the same numbers.' },
  },
}
export default pack
