import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Testing in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-test-guard': prog`
// version 1                        @start
func cost(w int) int {
	if w <= 500 { return 40 }  // @v1,fix
	if w <= 2000 { return 70 }
	return 100
}

// version 2: one line differs
	if w < 500 { return 40 }   // @change,run,miss

// the tests
check(t, cost(100), 40)
check(t, cost(middle), want)
check(t, cost(3000), 100)
`,
    'pl-test-edges': prog`
// limit is {=limit}                   @start
func upTo(w int) int {              // @start
	if w <= limit { return 40 }
	return 70
}
func below(w int) int {
	if w < limit { return 40 }         // @differ
	return 70
}

for d := -2; d <= 2; d++ {
	w := limit + d
	check(t, below(w), upTo(w))        // @same
}
// keep: limit, and its neighbours     @done
`,
    'pl-test-ring': prog`
// tests                             @start
check(t, plural(3, "pen"),        // @red1
      "3 pens")                   // @red1
check(t, plural(5, "pen"),        // @red2
      "5 pens")                   // @red2
check(t, plural(1, "pen"),        // @red3
      "1 pen")                    // @red3

// round 1
return "3 pens"                   // @green1,tidy1
// round 2
return fmt.Sprintf("%d %ss",      // @green2
  n, word)                        // @green2
// round 3
if n == 1 { return "1 " + word }  // @green3
return fmt.Sprintf("%d %ss",
  n, word)
// tidied
if n != 1 { word += "s" }         // @tidy3
return fmt.Sprintf("%d %s",       // @done
  n, word)                        // @done
`,
    'pl-test-fresh': prog`
var cart []int                // @shared,why

func TestOne(t *testing.T) {
	cart = append(cart, 40, 20)  // @one
	check(t, sum(cart), 60)      // @one-check
}
func TestTwo(t *testing.T) {
	cart = append(cart, 5)       // @two
	check(t, sum(cart), 5)       // @two-check
}
@@ own
func TestOne(t *testing.T) {
	var cart []int               // @own,fresh
	cart = append(cart, 40, 20)  // @one
	check(t, sum(cart), 60)      // @one-check
}
func TestTwo(t *testing.T) {
	var cart []int               // @own,fresh
	cart = append(cart, 5)       // @two
	check(t, sum(cart), 5)       // @two-check
}
`,
    'pl-test-tool': {
      code: prog`
func TestSmall(t *testing.T) {  // @start,find,small
	g := cost(100)
	if g != 40 {
		t.Errorf("%d, not 40", g)
	}
}
func TestEdge(t *testing.T) {   // @edge
	g := cost(500)
	if g != 40 {
		t.Errorf("%d, not 40", g)   // @report
	}
}
func TestLarge(t *testing.T) {  // @large
	g := cost(3000)
	if g != 100 {
		t.Errorf("%d, not 100", g)
	}
}
`,
      words: {
        tool: 'go test',
        tests: 'prices_test.go',
        code: 'prices.go',
        small: 'TestSmall',
        edge: 'TestEdge',
        large: 'TestLarge',
        finds: 'go test opens files ending in _test.go and runs functions Test….',
        report: 'The report: --- FAIL: TestEdge, and your own message: got 70, want 40.',
      },
    },
  },
  syntax: {
    check: [
      'if ',
      ['got := cost(500)', 'what the program gives'],
      '; ',
      ['got != 40', 'true when it is wrong'],
      ' {\n\t',
      ['t.Errorf', 'marks the test as failed, and goes on'],
      '(',
      ['"cost(500) = %d, want 40"', 'your own message'],
      ', got)\n}',
    ],
    sweep: [
      'for ',
      ['n := range 1001', 'every number from 0 to 1000'],
      ' {\n\tif ',
      ['quick(n)', 'the new, clever way'],
      ' != ',
      ['slow(n)', 'the old way you trust'],
      ' {\n\t\t',
      ['t.Fatalf', 'stops this test at the first difference'],
      '("they differ at %d", n)\n\t}\n}',
    ],
    texts: [
      'if got := plural(1, "pen"); got ',
      ['!=', 'compares the texts letter by letter'],
      ' ',
      ['"1 pen"', 'the text you want, written out'],
      ' {\n\tt.Errorf("got ',
      ['%q', 'prints a text in quotes, so spaces show'],
      '", got)\n}',
    ],
    setup: [
      'func ',
      ['newCart', 'a helper that makes what each test needs'],
      '() []int {\n\treturn []int{}\n}\n\nfunc TestTotal(t *testing.T) {\n\t',
      ['cart := newCart()', 'a new, empty one for this test'],
      '\n\t',
      ['cart = append(cart, 40)', 'changes only this test’s cart'],
      '\n}',
    ],
    tool: [
      'func ',
      ['TestEdge', 'begins with Test, so it is found'],
      '(',
      ['t *testing.T', 'the test’s own reporter'],
      ') {\n\tif got := cost(500); got != 40 {\n\t\t',
      ['t.Errorf', 'says what is wrong; the test goes on'],
      '("cost(500) = %d, want 40", got)\n\t}\n}',
    ],
  },
  bridge: {
    check: {
      code: prog`
if got := cost(500); got != 40 {
	t.Errorf("cost(500) = %d, want 40", got)
}
`,
      rows: {
        check: {
          code: 'if x != y { … }',
          look: 'if !=',
          note: 'Go has no assert, on purpose: you write the message yourself.',
        },
        after: { code: 't.Errorf goes on', look: 'Errorf', note: '`t.Fatalf` stops this one test.' },
        off: { code: 'no', look: 'no' },
      },
    },
    sweep: {
      code: prog`
for n := range 1001 {
	if quick(n) != slow(n) {
		t.Fatalf("they differ at %d", n)
	}
}
`,
      rows: {
        loop: { code: 'for n := range 1001', look: 'range' },
        tool: { code: 'go test -fuzz', look: 'fuzz', note: 'Built in. It keeps every input that broke something.' },
      },
    },
    texts: {
      code: prog`
if got := plural(1, "pen"); got != "1 pen" {
	t.Errorf("got %q", got)
}
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'text' },
        sign: { code: 'a == b: same letters?', look: '==?', means: 'text' },
      },
    },
    setup: {
      code: prog`
cart := newCart()
`,
      rows: {
        before: { code: 'a helper you call', look: 'helper' },
        order: { code: 'as written', look: 'written', note: 'Different packages are tested side by side.' },
      },
    },
    tool: {
      code: prog`
package shop

import "testing"

func TestEdge(t *testing.T) {
	if got := cost(500); got != 40 {
		t.Errorf("cost(500) = %d, want 40", got)
	}
}
`,
      rows: {
        comes: { code: 'testing', look: 'testing' },
        often: { code: 'testify', look: 'testify' },
        run: { code: 'go test ./...', look: 'go test' },
        find: { code: 'func Test…', look: 'Test', note: 'In a file whose name ends in `_test.go`.' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
package main

import "fmt"

func cost(weight int) int {
	if weight < 500 {
		return 40
	}
	if weight <= 2000 {
		return 70
	}
	return 100
}

func check(weight, want int) {
	if cost(weight) == want {
		fmt.Println("ok", weight)
	} else {
		fmt.Println("FAIL", weight)
	}
}

func main() {
	check(100, 40)
	check(500, 40)
	check(3000, 100)
}
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
package main

import "fmt"

func cost(weight int) int {
	if weight < 500 {
		return 40
	}
	return 70
}

func main() {
	tests := [][2]int{{1, 40}, {250, 40}, {499, 40}, {501, 70}, {900, 70}}
	failed := 0
	for _, test := range tests {
		if cost(test[0]) != test[1] {
			failed++
		}
	}
	fmt.Println("failed:", failed)
}
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
package main

import "fmt"

func plural(n int, word string) string {
	if n > 1 {
		word += "s"
	}
	return fmt.Sprintf("%d %s", n, word)
}

func main() {
	fmt.Println(plural(3, "pen"))
	fmt.Println(plural(1, "pen"))
	fmt.Println(plural(0, "pen"))
}
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
package main

import "fmt"

var cart []int

func testTotal() {
	cart = append(cart, 40)
	cart = append(cart, 20)
	total := 0
	for _, price := range cart {
		total += price
	}
	fmt.Println("total", total)
}

func main() {
	testTotal()
	testTotal()
}
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
package main

import "fmt"

func cost(weight int) int {
	if weight <= 500 {
		return 40
	}
	if weight < 2000 {
		return 70
	}
	return 100
}

func main() {
	tests := [][2]int{{100, 40}, {2000, 70}, {3000, 100}}
	passed := 0
	for _, test := range tests {
		if cost(test[0]) == test[1] {
			passed++
		} else {
			fmt.Println("FAIL", test[0])
		}
	}
	fmt.Println(passed, "of", len(tests), "passed")
}
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
package main

import "fmt"

func cost(weight int) int {
	if weight <= 500 {
		return 40
	}
	if weight < 2000 {
		return 70
	}
	return 100
}

func main() {
	if got := cost(2000); got != 70 {
		panic(fmt.Sprintf("2000 g is still medium, not %d", got))
	}
	fmt.Println("all fine")
}
`,
      line: 9,
      kind: 'runtime',
      shows: 'panic: 2000 g is still medium, not 100\n\ngoroutine 1 [running]:\nmain.main()\n\tmain.go:17\n',
      match: '2000 g is still medium',
      why: 'The test is right: 2000 belongs to the medium parcels. `<` leaves it out, `<=` takes it in.',
      fix: prog`
package main

import "fmt"

func cost(weight int) int {
	if weight <= 500 {
		return 40
	}
	if weight <= 2000 {
		return 70
	}
	return 100
}

func main() {
	if got := cost(2000); got != 70 {
		panic(fmt.Sprintf("2000 g is still medium, not %d", got))
	}
	fmt.Println("all fine")
}
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
package main

import "fmt"

func show(marks []int) {
	sum := 0
	for _, mark := range marks {
		sum += mark
	}
	fmt.Println("average", sum/len(marks))
}

func main() {
	show([]int{80, 90})
	show([]int{})
}
`,
      line: 10,
      kind: 'runtime',
      shows: 'average 85\npanic: runtime error: integer divide by zero\n\ngoroutine 1 [running]:\nmain.show(...)\n\tmain.go:10\n',
      match: 'integer divide by zero',
      why: 'With no marks it divides by 0. The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
package main

import "fmt"

func show(marks []int) {
	sum := 0
	for _, mark := range marks {
		sum += mark
	}
	if len(marks) == 0 {
		fmt.Println("no marks")
		return
	}
	fmt.Println("average", sum/len(marks))
}

func main() {
	show([]int{80, 90})
	show([]int{})
}
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
package main

import "fmt"

func plural(n int, word string) string {
	return fmt.Sprintf("%d %ss", n, word)
}

func main() {
	got := plural(1, "pen")
	want := plural(1, "pen")
	if got == want {
		fmt.Println("ok")
	} else {
		fmt.Printf("FAIL: %s, not %s\n", got, want)
	}
}
`,
      line: 11,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
package main

import "fmt"

func plural(n int, word string) string {
	return fmt.Sprintf("%d %ss", n, word)
}

func main() {
	got := plural(1, "pen")
	want := "1 pen"
	if got == want {
		fmt.Println("ok")
	} else {
		fmt.Printf("FAIL: %s, not %s\n", got, want)
	}
}
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tlimits := []int{500, 2000}',
      lines: [
        '\tfor _, limit := range limits {',
        '\t\tfor step := {{-1|0}}; step <= 1; step++ {',
        '\t\t\tfmt.Println({{limit + step|limit * step}})',
      ],
      after: '\t\t}\n\t}\n}',
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      before: 'package main\n\nimport "fmt"\n\nfunc sum(list []int) int {\n\ttotal := 0\n\tfor _, x := range list {\n\t\ttotal += x\n\t}\n\treturn total\n}\n\nfunc main() {',
      lines: [
        '\tcart := []int{}',
        '\tcart = append(cart, 40)',
        '\tcart = append(cart, {{20|60}})',
        '\ttotal := {{sum(cart)|len(cart)}}',
        '\tfmt.Println(total == 60)',
      ],
      after: '}',
      out: 'true\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar was, now int\n\tfor {\n\t\tif _, err := fmt.Scan(&was, &now); err != nil {\n\t\t\tbreak\n\t\t}\n\t\t// your code here\n\t}\n}\n',
      idiom: 'Go programmers handle the special case first and `return`, so the usual case needs no `else`.',
    },
    differ: {
      starter: prog`
package main

import "fmt"

func slow(n int) int {
	digits := 1
	for n >= 10 {
		n /= 10
		digits++
	}
	return digits
}

func quick(n int) int {
	switch {
	case n < 10:
		return 1
	case n < 100:
		return 2
	case n <= 1000:
		return 3
	}
	return 4
}

func main() {
	var top int
	fmt.Scan(&top)
	// your code here
	fmt.Println(top)
}
`,
      idiom: 'Since Go 1.22, `for n := range top + 1` counts from 0 to top.',
    },
    ago: {
      starter: 'package main\n\nimport "fmt"\n\nfunc ago(minutes int) string {\n\treturn "just now" // your code here\n}\n\nfunc main() {\n\tvar minutes int\n\tfor {\n\t\tif _, err := fmt.Scan(&minutes); err != nil {\n\t\t\tbreak\n\t\t}\n\t\tfmt.Println(ago(minutes))\n\t}\n}\n',
      idiom: 'In a real program the argument would be a `time.Duration`, which knows its own unit.',
    },
    carts: {
      starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar word string\n\tfor {\n\t\tif _, err := fmt.Scan(&word); err != nil {\n\t\t\tbreak\n\t\t}\n\t\t// your code here: strconv.Atoi(word) makes a number\n\t}\n}\n',
      idiom: 'A `switch` on the word, as here. The error of `Atoi` should be checked, not thrown away with `_`.',
    },
    report: {
      starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar name string\n\tvar got, want int\n\tfor {\n\t\tif _, err := fmt.Scan(&name, &got, &want); err != nil {\n\t\t\tbreak\n\t\t}\n\t\t// your code here\n\t}\n}\n',
      idiom: 'The Go habit is `got` first, then `want`, in the message and in the code.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'prices_test.go', code: prog`
package shop

import "testing"

func TestCost(t *testing.T) {
	tests := []struct {
		name         string
		weight, want int
	}{
		{"small", 100, 40},
		{"edge", 500, 40},
		{"large", 3000, 100},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := cost(tt.weight); got != tt.want {
				t.Errorf("cost(%d) = %d, want %d", tt.weight, got, tt.want)
			}
		})
	}
}
` },
        { name: 'prices.go', code: prog`
package shop

func cost(weight int) int {
	if weight < 500 {
		return 40
	}
	if weight <= 2000 {
		return 70
	}
	return 100
}
` },
        { name: 'go.mod', code: prog`
module shop

go 1.22
` },
      ],
      run: [
        { cmd: 'go test', out: '--- FAIL: TestCost (…s)\n    --- FAIL: TestCost/edge (…s)\n        prices_test.go:17: cost(500) = 70, want 40\nFAIL\nexit status 1\nFAIL\tshop\t…s\n', fails: true },
      ],
    },
  },
}
export default pack
