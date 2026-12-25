import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-pass-copy': prog`
func grow(n int) int {
	n += {=add}                  // @change
	return n                     // @give
}
// in main
x := {=x}                        // @start
grow(x)                          // @call1,ret1
x = grow(x)                      // @call2,ret2
fmt.Println(x)                   // @done`,
    'pl-pass-swap': prog`
func swap(p, q *int) {           // @call
	old := *p                    // @keep
	*p = *q                      // @first
	*q = old                     // @second
}
// in main
swap(&a, &b)                     // @start
fmt.Println(a, b)                // @done`,
    'pl-pass-share': prog`
func change(xs []int) {          // @call
	xs[0] = 9                    // @put
	xs = append(xs, 4)           // @point
}
// in main
change(nums)                     // @start
fmt.Println(nums)                // @done`,
    'pl-pass-lend': prog`
func total(xs []int) int {       // @call
	sum := 0
	for _, x := range xs {
		sum += x                 // @add
	}
	return sum                   // @give
}
// in main
fmt.Println(total(nums))         // @start,done`,
    'pl-pass-string': prog`
func shout(s string) {           // @call
	s = s + "!"                  // @add
}
// in main
shout(word)                      // @start
fmt.Println(word)                // @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s box: gets the new value'],
      ' = ',
      ['grow', 'works on its own copy'],
      '(',
      ['x', 'read here, and copied in'],
      ')',
    ],
    references: [
      'func swap(p, q ',
      ['*int', 'p and q hold addresses of ints'],
      ')\n\nold := ',
      ['*p', 'the number p leads to'],
      '\nswap(',
      ['&a', 'the address of a, not its value'],
      ', &b)',
    ],
    sharing: [
      'func change(xs []int) {\n\t',
      ['xs[0] = 9', 'writes into the caller\'s items'],
      '\n\txs = ',
      ['append(xs, 4)', 'may build a new, longer list'],
      '\n}',
    ],
    readonly: [
      'own := ',
      ['slices.Clone(xs)', 'a copy to do with as you like'],
      '\n',
      ['slices.Sort', 'sorts the slice it is given'],
      '(',
      ['own', 'the copy, so xs stays'],
      ')',
    ],
    strings: [
      'func shout(s string) string {\n\treturn ',
      ['s + "!"', 'builds a new text'],
      '\n}\n\n',
      ['word', 'now holds the new text'],
      ' = shout(word)',
    ],
  },
  bridge: {
    values: {
      code: prog`
func grow(n int) int {
	n += 10
	return n
}

x = grow(x)`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'x is copied.' },
        change: { code: 'n += 10', look: 'n += 10' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
func swap(p, q *int) {
	old := *p
	*p = *q
	*q = old
}

swap(&a, &b)`,
      rows: {
        takes: { code: 'p *int', look: 'p *int' },
        call: { code: 'swap(&a, &b)', look: 'swap(&a, &b)' },
        touch: { code: '*p = …', look: '*p' },
      },
    },
    sharing: {
      code: prog`
func change(xs []int) {
	xs[0] = 9
}

change(nums)`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'shares', note: 'A slice shares its items. An array, [3]int, is copied.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'seen', note: 'The caller sees it.' },
        copy: { code: 'slices.Clone(nums)', look: 'slices.Clone' },
      },
    },
    readonly: {
      code: prog`
func total(xs []int) int {
	sum := 0
	for _, x := range xs {
		sum += x
	}
	return sum
}`,
      rows: {
        promise: { none: true, instead: 'Say it in the comment, or pass a copy.' },
        fixed: { none: true, instead: 'Pass an array, [3]int. The function gets a copy.' },
      },
    },
    strings: {
      code: prog`
func shout(s string) string {
	return s + "!"
}

word = shout(word)`,
      rows: {
        inplace: { none: true, instead: 'Build a new text: "H" + s[1:]' },
        join: { code: 's + "!"', look: 's + "!"' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
package main

import "fmt"

func grow(n int) int {
	n += 10
	return n
}

func main() {
	x := 5
	grow(x)
	fmt.Println(x)
	x = grow(x)
	fmt.Println(x)
}
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
package main

import "fmt"

func addTo(total *int, n int) {
	*total += n
}

func main() {
	total := 5
	addTo(&total, 3)
	addTo(&total, 4)
	fmt.Println(total)
}
`,
      out: '12\n',
    },
    sharing: {
      code: prog`
package main

import "fmt"

func change(xs []int) {
	xs[0] = 9
	xs = []int{0}
	fmt.Println("inside:", xs[0])
}

func main() {
	nums := []int{1, 2, 3}
	change(nums)
	fmt.Println(nums[0], nums[1], nums[2])
}
`,
      out: 'inside: 0\n9 2 3\n',
    },
    readonly: {
      code: prog`
package main

import (
	"fmt"
	"slices"
)

func smallest(xs []int) int {
	own := slices.Clone(xs) // a copy to sort
	slices.Sort(own)
	return own[0]
}

func main() {
	nums := []int{3, 1, 2}
	fmt.Println("smallest", smallest(nums))
	fmt.Println(nums[0], nums[1], nums[2])
}
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
package main

import "fmt"

func shout(s string) {
	s = s + "!"
	fmt.Println(s)
}

func main() {
	word := "hi"
	shout(word)
	fmt.Println(word)
}
`,
      out: 'hi!\nhi\n',
    },
  },
  breaks: {
    values: {
      code: prog`
package main

import "fmt"

func halfOff(price int) {
	price = price / 2
	fmt.Println("sale:", price)
}

func main() {
	price := 80
	halfOff(price)
	fmt.Println("to pay:", price)
}
`,
      kind: 'wrong',
      line: [6, 12],
      shows: 'sale: 40\nto pay: 80\n',
      why: 'halfOff changed its own price. The two only share a name.',
      fix: prog`
package main

import "fmt"

func halfOff(price int) int {
	return price / 2
}

func main() {
	price := 80
	price = halfOff(price)
	fmt.Println("to pay:", price)
}
`,
      out: 'to pay: 40\n',
    },
    references: {
      code: prog`
package main

import "fmt"

func swap(a, b int) {
	a, b = b, a
	fmt.Println("inside:", a, b)
}

func main() {
	a, b := 1, 2
	swap(a, b)
	fmt.Println("outside:", a, b)
}
`,
      kind: 'wrong',
      line: [5, 12],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'swap got two copies and swapped those.',
      fix: prog`
package main

import "fmt"

func swap(a, b *int) {
	*a, *b = *b, *a
}

func main() {
	a, b := 1, 2
	swap(&a, &b)
	fmt.Println("outside:", a, b)
}
`,
      out: 'outside: 2 1\n',
    },
    guest: {
      code: prog`
package main

import "fmt"

func addGuest(guests []int) {
	guests = append(guests, 4)
	fmt.Println("inside:", len(guests))
}

func main() {
	guests := []int{1, 2, 3}
	addGuest(guests)
	fmt.Println("outside:", len(guests))
}
`,
      kind: 'wrong',
      line: [6, 12],
      shows: 'inside: 4\noutside: 3\n',
      why: 'append hands back a longer slice. Only the name inside the function got it.',
      fix: prog`
package main

import "fmt"

func addGuest(guests []int) []int {
	return append(guests, 4)
}

func main() {
	guests := []int{1, 2, 3}
	guests = addGuest(guests)
	fmt.Println("outside:", len(guests))
}
`,
      out: 'outside: 4\n',
    },
    fresh: {
      code: prog`
package main

import "fmt"

func clear(xs [3]int) {
	xs[0] = 0
	fmt.Println("inside:", xs[0])
}

func main() {
	nums := [3]int{3, 1, 2}
	clear(nums)
	fmt.Println("outside:", nums[0])
}
`,
      kind: 'wrong',
      line: [5, 11],
      shows: 'inside: 0\noutside: 3\n',
      why: 'With a number in the brackets it is an array, and arrays are copied. The caller\'s numbers are safe, wanted or not.',
      fix: prog`
package main

import "fmt"

func clear(xs []int) {
	xs[0] = 0
	fmt.Println("inside:", xs[0])
}

func main() {
	nums := []int{3, 1, 2}
	clear(nums)
	fmt.Println("outside:", nums[0])
}
`,
      out: 'inside: 0\noutside: 0\n',
    },
    upper: {
      code: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	word := "hi"
	strings.ToUpper(word)
	fmt.Println(word)
}
`,
      kind: 'wrong',
      line: 10,
      shows: 'hi\n',
      why: 'ToUpper makes a new text and hands it back. Nobody stored it.',
      fix: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	word := "hi"
	word = strings.ToUpper(word)
	fmt.Println(word)
}
`,
      out: 'HI\n',
    },
  },
  arrange: {
    twice: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'func shout(s string) string {',
        '\treturn {{s + "!"|s|"!"}}',
        '}',
        'func main() {',
        '\tword := "hi"',
        '\tword = shout(word)',
        '\tword = shout(word)',
        '\tfmt.Println(word)',
        '}',
      ],
      out: 'hi!!\n',
    },
    swap: {
      before: prog`
package main

import "fmt"
`,
      lines: [
        'func swap(p, q *int) {',
        '\told := *p',
        '\t*p = {{*q|q|&q}}',
        '\t*q = old',
        '}',
      ],
      after: prog`
func main() {
	a, b := 1, 2
	swap(&a, &b)
	fmt.Println(a, b)
}
`,
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
package main

import "fmt"

func grow(n int) int {
	return n + 10
}

func main() {
	var x int
	fmt.Scan(&x)
	grow(x)
	grow(x)
	grow(x)
	fmt.Println(x)
}
`,
      idiom: 'A loop does it: `for range 3 { x = grow(x) }`.',
    },
    swap: {
      starter: prog`
package main

import "fmt"

func swap(p, q *int) {
	*p = *q
	*q = *p
}

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	swap(&a, &b)
	fmt.Println(a, b)
}
`,
      idiom: '`*p, *q = *q, *p` swaps in one line.',
    },
    raise: {
      starter: prog`
package main

import "fmt"

func raiseAll(xs []int, k int) {
	for _, x := range xs {
		x += k
		_ = x // Go wants x to be used
	}
}

func main() {
	var k, x int
	fmt.Scan(&k)
	xs := []int{}
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}
	raiseAll(xs, k)
	for i, x := range xs {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(x)
	}
	fmt.Println()
}
`,
      idiom: '`for i := range xs { xs[i] += k }` is how everyone writes it.',
    },
    middle: {
      starter: prog`
package main

import (
	"fmt"
	"slices"
	"strings"
)

func middle(xs []int) int {
	slices.Sort(xs)
	return xs[len(xs)/2]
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
	fmt.Println(middle(xs))
	fmt.Println(strings.Trim(fmt.Sprint(xs), "[]"))
}
`,
      idiom: '`slices.Sorted(slices.Values(xs))` makes a sorted copy.',
    },
    cheer: {
      starter: prog`
package main

import "fmt"

func shout(s string) string {
	return s + "!"
}

func main() {
	var word string
	var n int
	fmt.Scan(&word, &n)
	for range n {
		shout(word)
	}
	fmt.Println(word)
}
`,
      idiom: '`word + strings.Repeat("!", n)` adds them all at once.',
    },
  },
  questions: {
    'pa-val-out': { code: prog`
func twice(n int) {
	n = n * 2
}

func main() {
	x := 7
	twice(x)
	fmt.Println(x)
}` },
    'pa-ref-swap': { answer: 0, explain: '`swap(&a, &b)` hands over two addresses, and the function writes there.' },
    'pa-sh-after': { code: prog`
func change(xs []int) {
	xs[0] = 9
}

func main() {
	nums := []int{1, 2, 3}
	change(nums)
	fmt.Println(nums[0])
}` },
    'pa-sh-rebind': { code: prog`
func change(xs []int) {
	xs = slices.Clone(xs)
	xs[0] = 9
}

func main() {
	nums := []int{1, 2, 3}
	change(nums)
	fmt.Println(nums[0])
}` },
    'pa-str-out': { code: prog`
func loud(s string) {
	s = s + "!"
}

func main() {
	word := "ok"
	loud(word)
	fmt.Println(word)
}` },
  },
}
export default pack
