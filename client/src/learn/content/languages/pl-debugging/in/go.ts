import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'nil', msg: 'panic: nil pointer' },
      code: prog`
func report(name string) {
	s := find(name)              // @find,back
	fmt.Println(s.mark)          // @stop
}

// in main
report(name)                     // @call,cause`,
    },
    'pl-dbg-shrink': prog`
func largest(xs []int) int {
	best := xs[0]
	last := len(xs) - 1          // @done
	for i := 1; i < last; i++ {
		if xs[i] > best {
			best = xs[i]
		}
	}
	return best
}

fmt.Println(largest(xs))         // @start
fmt.Println(largest(part))       // @cut`,
    'pl-dbg-freeze': prog`
total := 0                       // @start
for _, m := range marks {        // @hand
	total = m                    // @pause,done
}
fmt.Println(total)`,
    'pl-dbg-halves': prog`
lo, hi := 0, 8                   // @start
for hi-lo > 1 {
	mid := (lo + hi) / 2
	if rightAfter(mid) {         // @look
		lo = mid                 // @right
	} else {
		hi = mid                 // @wrong
	}
}
fmt.Println("step", lo+1)        // @done`,
    'pl-dbg-table': prog`
// first version                 // @start
return y%4 == 0                  // @first

// second version
return y%4 == 0 && y%100 != 0    // @second

// third version
return (y%4 == 0 && y%100 != 0) ||
	y%400 == 0                   // @third,done`,
  },
  syntax: {
    message: [
      ['panic:', 'the program stopped itself'],
      ' runtime error: ',
      ['invalid memory address or nil pointer dereference', 'an arrow to nothing was followed'],
      '\n\n',
      ['goroutine 1 [running]:', 'the calls follow, the newest on top'],
      '\n',
      ['main.report', 'the function it stopped in'],
      '(...)\n\t',
      ['/app/main.go:16', 'file and line where it stopped'],
      '\n',
      ['main.main()', 'the call before it'],
      '\n\t/app/main.go:20',
    ],
    repeat: [
      'if got := ',
      ['largest([]int{4, 9})', 'the smallest list that fails'],
      '; got ',
      ['!= 9', 'the answer you worked out yourself'],
      ' {\n\t',
      ['panic', 'stops the program with an error'],
      '(',
      ['fmt.Sprint("got ", got)', 'shown when it fails'],
      ')\n}',
    ],
    look: [
      'fmt.Fprintln(',
      ['os.Stderr', 'the error output, beside the answer'],
      ', ',
      ['"i", i', 'the name, then its value'],
      ', ',
      ['"total", total', 'a second one in the same line'],
      ')',
    ],
    halve: [
      ['mid', 'the step to look at next'],
      ' := (',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') ',
      ['/ 2', 'whole numbers: the half is dropped'],
    ],
    tests: [
      'tests := []struct {\n\t',
      ['year int', 'the input'],
      '\n\t',
      ['want bool', 'the expected answer'],
      '\n}{',
      ['{2024, true}', 'one record for each test'],
      ', {1900, false}}\nfor _, t := range tests {\n\tif got := leap(t.year); ',
      ['got != t.want', 'only failures speak'],
      ' {\n\t\tfmt.Println(',
      ['t.year, got, t.want', 'all you need to repeat it'],
      ')\n\t}\n}',
    ],
  },
  bridge: {
    message: {
      code: prog`
s := find("Zoya")
fmt.Println(s.mark)`,
      rows: {
        says: { code: 'nil pointer dereference', look: 'nil pointer' },
        line: { code: 'below it, main.go:16', look: 'first lines' },
        before: { code: 'no', look: 'no' },
      },
    },
    repeat: {
      code: prog`
if got := largest([]int{4, 9}); got != 9 {
	panic(fmt.Sprint("got ", got))
}`,
      rows: {
        claim: { code: 'if … { panic(…) }', look: 'if and stop', note: 'Go left out `assert` on purpose.' },
        fails: { code: 'panic: got 4', look: 'stops with an error' },
        always: { code: 'yes', look: 'yes' },
      },
    },
    look: {
      code: prog`
for i, m := range marks {
	total = m
	fmt.Fprintln(os.Stderr, i, total)
}`,
      rows: {
        print: { code: 'fmt.Fprintln(os.Stderr, x)', look: 'stderr' },
        pause: { code: 'break main.go:12', look: 'break in the tool' },
        tool: { code: 'dlv', look: 'dlv', note: 'Its full name is Delve. VS Code uses it too.' },
      },
    },
    halve: {
      code: prog`
for hi-lo > 1 {
	mid = (lo + hi) / 2
}`,
      rows: {
        mid: { code: '(lo + hi) / 2', look: '/' },
        loop: { code: 'for hi-lo > 1 {', look: 'for c' },
        early: { code: 'os.Exit(0)', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
tests := []struct {
	year int
	want bool
}{{2024, true}, {1900, false}}
for _, t := range tests {
	if leap(t.year) != t.want {
		fmt.Println(t.year)
	}
}`,
      rows: {
        table: { code: '[]struct{ … }{ … }', look: 'list of records', note: 'So usual in Go that it has a name: table-driven tests.' },
        tool: { code: 'package testing', look: 'testing', note: 'Comes with Go.' },
        run: { code: 'go test ./...', look: 'go test' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

var students = []Student{{"Asha", 82}, {"Ravi", 74}}

func find(name string) *Student {
	for i := range students {
		if students[i].name == name {
			return &students[i]
		}
	}
	return nil
}

func main() {
	for _, name := range []string{"Ravi", "Zoya"} {
		s := find(name)
		if s == nil {
			fmt.Println("no", name)
		} else {
			fmt.Println(s.mark)
		}
	}
}
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
package main

import "fmt"

func largest(xs []int) int {
	best := xs[0]
	for i := 1; i < len(xs)-1; i++ {
		if xs[i] > best {
			best = xs[i]
		}
	}
	return best
}

func main() {
	fmt.Println(largest([]int{9, 4}))
	fmt.Println(largest([]int{4, 9}))
}
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
package main

import "fmt"

func main() {
	marks := []int{70, 80, 60}
	total := 0
	for _, m := range marks {
		total = m
		fmt.Println("mark", m, "total", total)
	}
}
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
package main

import "fmt"

func discount(price int) int { return price + price/10 }
func delivery(price int) int { return price + 40 }
func tax(price int) int      { return price + price/10 }

func main() {
	price := discount(200)
	fmt.Println(price)
	price = delivery(price)
	fmt.Println(price)
	price = tax(price)
	fmt.Println(price)
}
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
package main

import "fmt"

func leap(y int) bool {
	return y%4 == 0 && y%100 != 0
}

func main() {
	tests := []struct {
		year int
		want bool
	}{{2023, false}, {1900, false}, {2000, true}}
	for _, t := range tests {
		if leap(t.year) == t.want {
			fmt.Println(t.year, "ok")
		} else {
			fmt.Println(t.year, "wrong")
		}
	}
}
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

var students = []Student{{"Asha", 82}, {"Ravi", 74}}

func find(name string) *Student {
	for i := range students {
		if students[i].name == name {
			return &students[i]
		}
	}
	return nil
}

func main() {
	for _, name := range []string{"Asha", "Zoya", "Ravi"} {
		s := find(name)
		fmt.Println(s.mark)
	}
}
`,
      kind: 'runtime',
      line: 24,
      shows: '82\npanic: runtime error: invalid memory address or nil pointer dereference',
      match: 'nil pointer dereference',
      why: 'The first report worked. For Zoya, find handed back `nil`, an arrow to nothing. Ravi was never reached.',
      fix: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

var students = []Student{{"Asha", 82}, {"Ravi", 74}}

func find(name string) *Student {
	for i := range students {
		if students[i].name == name {
			return &students[i]
		}
	}
	return nil
}

func main() {
	for _, name := range []string{"Asha", "Zoya", "Ravi"} {
		s := find(name)
		if s == nil {
			fmt.Println("no", name)
			continue
		}
		fmt.Println(s.mark)
	}
}
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
package main

import "fmt"

func evens(xs []int) int {
	count := 0
	for i := 1; i < len(xs); i++ {
		if xs[i]%2 == 0 {
			count++
		}
	}
	return count
}

func main() {
	fmt.Println(evens([]int{4, 7, 8, 10}))
}
`,
      kind: 'wrong',
      line: 7,
      shows: '2\n',
      why: 'There are three. Make the list smaller: {4} gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
package main

import "fmt"

func evens(xs []int) int {
	count := 0
	for i := 0; i < len(xs); i++ {
		if xs[i]%2 == 0 {
			count++
		}
	}
	return count
}

func main() {
	fmt.Println(evens([]int{4, 7, 8, 10}))
}
`,
      out: '3\n',
    },
    look: {
      code: prog`
package main

import "fmt"

func main() {
	marks := []int{70, 30, 90}
	passed := 0
	i := 0
	for i < len(marks) {
		fmt.Println("looking at", marks[i])
		if marks[i] >= 40 {
			passed++
			i++
		}
	}
	fmt.Println(passed, "passed")
}
`,
      kind: 'forever',
      line: [13, 11],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
package main

import "fmt"

func main() {
	marks := []int{70, 30, 90}
	passed := 0
	i := 0
	for i < len(marks) {
		fmt.Println("looking at", marks[i])
		if marks[i] >= 40 {
			passed++
		}
		i++
	}
	fmt.Println(passed, "passed")
}
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
package main

import "fmt"

func main() {
	total := 3725
	hours := total / 3600
	minutes := total / 60
	seconds := total % 60
	fmt.Println(hours, "h", minutes, "min", seconds, "s")
}
`,
      kind: 'wrong',
      line: 8,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
package main

import "fmt"

func main() {
	total := 3725
	hours := total / 3600
	minutes := total % 3600 / 60
	seconds := total % 60
	fmt.Println(hours, "h", minutes, "min", seconds, "s")
}
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
package main

import "fmt"

func area(w, h int) int {
	return w * h
}

func main() {
	tests := []struct{ w, h, want int }{{2, 3, 6}, {3, 4, 12}, {5, 1, 6}}
	for _, t := range tests {
		got := area(t.w, t.h)
		if got == t.want {
			fmt.Println(t.w, t.h, "ok")
		} else {
			fmt.Println(t.w, t.h, "got", got, "want", t.want)
		}
	}
}
`,
      kind: 'wrong',
      line: 10,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
package main

import "fmt"

func area(w, h int) int {
	return w * h
}

func main() {
	tests := []struct{ w, h, want int }{{2, 3, 6}, {3, 4, 12}, {5, 1, 5}}
	for _, t := range tests {
		got := area(t.w, t.h)
		if got == t.want {
			fmt.Println(t.w, t.h, "ok")
		} else {
			fmt.Println(t.w, t.h, "got", got, "want", t.want)
		}
	}
}
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
package main

import "fmt"

func largest(xs []int) int {
	best := xs[0]
	for i := 1; i < len(xs)-1; i++ {
		if xs[i] > best {
			best = xs[i]
		}
	}
	return best
}

func main() {`,
      lines: [
        '\tgot := largest([]int{4, 9})',
        '\twant := {{9|4}}',
        '\tif got {{==|!=}} want {',
        '\t\tfmt.Println("right")',
        '\t} else {',
        '\t\tfmt.Println("got", {{got|want}}, "want", want)',
      ],
      after: prog`
	}
}
`,
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
package main

import "fmt"

type Test struct {
	year int
	want bool
}

func leap(y int) bool {
	return y%4 == 0
}

func main() {
	tests := []Test{{2024, true}, {2023, false}, {1900, false}}`,
      lines: [
        '\tfailed := 0',
        '\tfor _, t := range tests {',
        '\t\tif leap(t.year) {{!=|==}} t.want {',
        '\t\t\tfailed += {{1|failed}}',
        '\t\t}',
      ],
      after: prog`
	}
	fmt.Println(failed, "failed")
}
`,
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: 'Lookups often hand back two values: `s, ok := …`.',
      starter: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

var students = []Student{{"Asha", 82}, {"Ravi", 74}, {"Meena", 91}}

func find(name string) *Student {
	for i := range students {
		if students[i].name == name {
			return &students[i]
		}
	}
	return nil
}

func main() {
	var n int
	var name string
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		fmt.Scan(&name)
		s := find(name)
		fmt.Println(s.mark)
	}
}
`,
    },
    repeat: {
      idiom: '`slices.Min(xs)` is ready. In your own loop, start from `xs[0]`.',
      starter: prog`
package main

import "fmt"

func smallest(xs []int) int {
	best := 0
	for _, x := range xs {
		if x < best {
			best = x
		}
	}
	return best
}

func main() {
	var n int
	fmt.Scan(&n)
	xs := make([]int, n)
	for i := range xs {
		fmt.Scan(&xs[i])
	}
	fmt.Println(smallest(xs))
}
`,
    },
    look: {
      idiom: '`best = max(best, run)` replaces the inner if.',
      starter: prog`
package main

import "fmt"

func streak(marks []int) int {
	run := 0
	best := 0
	for _, m := range marks {
		if m >= 40 {
			run++
			if run > best {
				best = run
			}
		}
	}
	return best
}

func main() {
	var n int
	fmt.Scan(&n)
	marks := make([]int, n)
	for i := range marks {
		fmt.Scan(&marks[i])
	}
	fmt.Println(streak(marks))
}
`,
    },
    halve: {
      idiom: 'Money as whole paise in an `int`. No floats.',
      starter: prog`
package main

import "fmt"

func subtotal(count, price int) int {
	return count * price
}

func discount(amount int) int {
	if amount >= 100 {
		return amount / 10
	}
	return amount
}

func delivery(amount int) int {
	if amount >= 200 {
		return amount
	}
	return amount + 20
}

func main() {
	var count, price int
	fmt.Scan(&count, &price)
	fmt.Println(delivery(discount(subtotal(count, price))))
}
`,
    },
    tests: {
      idiom: 'A table of cases is the usual test in Go: every edge is a row.',
      starter: prog`
package main

import "fmt"

func price(age int) int {
	if age < 5 {
		return 0
	}
	if age < 17 {
		return 50
	}
	if age >= 17 {
		return 100
	}
	return 70
}

func main() {
	var age int
	fmt.Scan(&age)
	fmt.Println(price(age))
}
`,
    },
  },
}
export default pack
