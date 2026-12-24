import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Arrays and slices in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-arr-index': prog`
// a: the numbers in the picture   @start
fmt.Println(a[i])              // @where,read
// the next line                  @after
`,
    'pl-arr-bounds': prog`
a := []int{3, 1, 4, 1, 5}      // @start
fmt.Println(a[i])              // @ask,read,stop
`,
    'pl-arr-insert': prog`
// xs: the list in the picture   @start
xs = slices.Insert(xs, at, 15) // @shift,put
fmt.Println(xs)                // @after
`,
    'pl-arr-grow': prog`
xs := make([]int, 0, 4)        // @start
for x := 1; x <= n; x++ {
	// full? a bigger block       @full,bigger,copy,free
	xs = append(xs, x)         // @push
}
fmt.Println(len(xs))           // @after
`,
  },
  syntax: {
    fixed: [
      'a := ',
      ['[5]', 'room for five, for ever: an array'],
      ['int', 'what every item is'],
      ['{3, 1, 4, 1, 5}', 'the values, in order'],
      '\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      '\nfmt.Println(',
      ['len(a)', 'how many items: 5'],
      ', ',
      ['a[len(a)-1]', 'the last item'],
      ')',
    ],
    safe: [
      'if ',
      ['i >= 0', 'not below 0'],
      ' && ',
      ['i < len(a)', 'and not past the last one'],
      ' {\n    ',
      ['fmt.Println(a[i])', 'safe: the position exists'],
      '\n} else {\n    ',
      ['fmt.Println("no item", i)', 'the slice was never asked'],
      '\n}',
    ],
    ops: [
      ['xs := []int{}', 'an empty slice: Go’s list that can grow'],
      '\n',
      ['xs =', 'append may move the list, so keep what it returns'],
      ' ',
      ['append(xs, 20)', 'add at the end'],
      '\nxs = ',
      ['slices.Insert(xs, 1, 15)', 'put 15 at position 1; the rest move right'],
      '\nxs = ',
      ['xs[1:]', 'everything from position 1: the first one is gone'],
      '\nxs = ',
      ['xs[:len(xs)-1]', 'everything but the last one'],
    ],
    reserve: [
      'xs := ',
      ['make(', 'makes a slice'],
      ['[]int', 'of whole numbers'],
      ', ',
      ['0', 'with no items yet'],
      ', ',
      ['1000', 'and room for 1000'],
      ')\n',
      ['xs = append(xs, 7)', 'goes into place 0 and moves nothing'],
      '\n',
      ['cap(xs)', 'how many fit: 1000'],
    ],
  },
  bridge: {
    fixed: {
      code: 'a := [5]int{3, 1, 4, 1, 5}\na[2] = 9\nfmt.Println(len(a))',
      rows: {
        make: { code: '[5]int{3, 1, 4, 1, 5}', look: '[5]int', means: 'fixed', note: 'With empty brackets, `[]int{…}`, it is a slice and can grow.' },
        zeros: { code: 'var a [5]int', look: 'var' },
        length: { code: 'len(a)', look: 'len' },
        last: { code: 'a[len(a)-1]', look: 'n-1' },
        copy: { code: 'b := a', look: '=', means: 'copied', note: 'An array is copied. A **slice** is shared: two names, one row.' },
      },
    },
    safe: {
      code: 'if i >= 0 && i < len(a) {\n    fmt.Println(a[i])\n}',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'panic', note: 'The program stops: a panic.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'refused', note: 'Does not compile. An i that holds −1 panics.' },
        checked: { code: 'if i >= 0 && i < len(a)', look: '&&' },
      },
    },
    ops: {
      code: 'xs := []int{}\nxs = append(xs, 20)\nxs = slices.Insert(xs, 1, 15)\nxs = slices.Delete(xs, 1, 2)\nxs = xs[:len(xs)-1]',
      rows: {
        empty: { code: 'xs := []int{}', look: '[]int{}' },
        add: { code: 'xs = append(xs, 20)', look: 'xs=append' },
        insert: { code: 'xs = slices.Insert(xs, 1, 15)', look: 'slices.Insert' },
        remove: { code: 'xs = slices.Delete(xs, 1, 2)', look: 'slices.Delete', note: 'From position 1, up to and not including 2.' },
        pop: { code: 'xs = xs[:len(xs)-1]', look: '[:n-1]' },
        value: { code: 'slices.DeleteFunc(xs, is7)', look: 'DeleteFunc', means: 'all', note: '`is7` is a small function you write. Every 7 goes.' },
      },
    },
    reserve: {
      code: 'xs := make([]int, 0, 1000)',
      rows: {
        see: { code: 'cap(xs)', look: 'cap' },
        ask: { code: 'make([]int, 0, 1000)', look: 'make', note: 'Without the 0, you get 1000 zeros and append goes after them.' },
        factor: { code: 'twice the room', look: 'double', note: 'Long slices grow more slowly, down to a quarter more.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
package main

import "fmt"

func main() {
	a := [5]int{3, 1, 4, 1, 5}
	a[2] = 9
	fmt.Println(a)
	fmt.Println("length", len(a))
	fmt.Println("last", a[len(a)-1])
}
`,
      out: '[3 1 9 1 5]\nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
package main

import "fmt"

func main() {
	a := []int{3, 1, 4, 1, 5}
	var i int
	fmt.Scan(&i)
	if i >= 0 && i < len(a) {
		fmt.Println(a[i])
	} else {
		fmt.Println("no item", i)
	}
}
`,
      out: 'no item 5\n',
    },
    follow: {
      code: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	xs := []int{10, 20, 30}
	xs = slices.Insert(xs, 1, 15)
	xs = xs[1:]
	xs = append(xs, 40)
	fmt.Println(xs)
}
`,
      out: '[15 20 30 40]\n',
    },
    copies: {
      code: prog`
package main

import "fmt"

func main() {
	xs := make([]int, 0, 1) // room for 1
	copied := 0
	for x := 0; x < 10; x++ {
		if len(xs) == cap(xs) {
			copied += len(xs) // everything moves
			xs = append(xs, x)
			fmt.Println("room for", cap(xs))
		} else {
			xs = append(xs, x)
		}
	}
	fmt.Println("copied", copied)
}
`,
      out: 'room for 2\nroom for 4\nroom for 8\nroom for 16\ncopied 15\n',
    },
  },
  breaks: {
    'from-one': {
      code: prog`
package main

import "fmt"

func main() {
	a := []int{3, 1, 4, 1, 5}
	total := 0
	for i := 1; i < len(a); i++ {
		total += a[i]
	}
	fmt.Println(total)
}
`,
      line: 8,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
package main

import "fmt"

func main() {
	a := []int{3, 1, 4, 1, 5}
	total := 0
	for i := 0; i < len(a); i++ {
		total += a[i]
	}
	fmt.Println(total)
}
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
package main

import "fmt"

func main() {
	a := []int{3, 1, 4, 1, 5}
	for i := 0; i <= len(a); i++ {
		fmt.Println(a[i])
	}
}
`,
      line: 7,
      kind: 'runtime',
      shows: '3\n1\n4\n1\n5\npanic: runtime error: index out of range [5] with length 5\n\ngoroutine 1 [running]:\nmain.main()\n\tmain.go:8\nexit status 2\n',
      match: 'index out of range [5] with length 5',
      why: 'The five items were printed first. Then the loop asked for position 5, and there is none.',
      fix: prog`
package main

import "fmt"

func main() {
	a := []int{3, 1, 4, 1, 5}
	for _, x := range a {
		fmt.Println(x)
	}
}
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
package main

import "fmt"

func main() {
	xs := []int{1, 2, 3}
	append(xs, 4)
	fmt.Println(xs)
}
`,
      line: 7,
      kind: 'compile',
      shows: 'main.go:7:2: append(xs, 4) (value of type []int) is not used\n',
      match: 'append(xs, 4) (value of type []int) is not used',
      why: '`append` hands back the longer list. Nobody kept it, so Go refuses the line.',
      fix: prog`
package main

import "fmt"

func main() {
	xs := []int{1, 2, 3}
	xs = append(xs, 4)
	fmt.Println(xs)
}
`,
      out: '[1 2 3 4]\n',
    },
    'one-more': {
      code: prog`
package main

import "fmt"

func main() {
	length, capacity, copied := 0, 1, 0
	for x := 0; x < 100; x++ {
		if length == capacity {
			copied += length
			capacity += 1
		}
		length++
	}
	fmt.Println("copied", copied)
}
`,
      line: 10,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
package main

import "fmt"

func main() {
	length, capacity, copied := 0, 1, 0
	for x := 0; x < 100; x++ {
		if length == capacity {
			copied += length
			capacity *= 2
		}
		length++
	}
	fmt.Println("copied", copied)
}
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ta := []int{3, 1, 4, 1, 5}',
      lines: ['\tkeep := a[{{0|1}}]', '\ta[0] = a[{{4|1}}]', '\ta[4] = {{keep|a[0]}}'],
      after: '\tfmt.Println(a[0])\n\tfmt.Println(a[4])\n}',
      out: '5\n3\n',
    },
    steps: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ta := []int{5, 9, 2, 8}',
      lines: ['\tfor i := 0; i < {{len(a)-1|len(a)}}; i++ {', '\t\tstep := a[{{i+1|i}}] - a[i]', '\t\tfmt.Println(step)', '\t}'],
      after: '}',
      out: '4\n-7\n6\n',
    },
    pile: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {',
      lines: ['\txs := []int{}', '\txs = append(xs, 4)', '\txs = append(xs, 8)', '\txs = xs[{{:len(xs)-1|1:}}]', '\txs = append(xs, 6)', '\tfmt.Println(xs)'],
      after: '}',
      out: '[4 6]\n',
    },
    rule: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tlength, capacity := 0, 1\n\tfor x := 0; x < 5; x++ {',
      lines: ['\t\tif length {{==|<}} capacity {', '\t\t\tcapacity = capacity {{* 2|+ 2}}', '\t\t}', '\t\tlength++', '\t}', '\tfmt.Println(capacity)'],
      after: '}',
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: '`for _, x := range slices.Backward(xs)` needs no positions.', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n\n\t// your code here\n}\n' },
    lookup: { idiom: 'Go has no shorter way: `if i >= 0 && i < len(xs)`.', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar i int\n\tfmt.Scan(&i)\n\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n\n\t// your code here\n}\n' },
    undo: { idiom: '`kept = kept[:len(kept)-1]` is the usual way: Go has no pop.', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n\n\t// your code here\n}\n' },
    room: { idiom: '`cap(xs)` shows the capacity. `make([]int, 0, n)` gets the room at once.', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar n int\n\tfmt.Scan(&n)\n\n\t// your code here\n}\n' },
  },
  questions: {
    'ar-fix-second': { code: 'a := [3]int{3, 1, 4}\nb := a\nb[0] = 99\nfmt.Println(a[0])', answer: 0, miss: ['', 'b has a row of its own. a does not notice the change.', 'Nothing is wrong with the second line. It is allowed.'], explain: 'An array is copied item by item. Watch out with a slice, `[]int{3, 1, 4}`: there both names share one row.' },
    'ar-bnd-three': { explain: 'Go stops with a panic: index out of range. The positions are 0, 1 and 2.' },
    'ar-lst-add': { options: ['append(xs, 40)', 'xs.append(40)', 'xs = append(xs, 40)'], answer: 2, miss: ['append hands back the longer list. Drop it, and Go refuses to compile.', 'append is a function of its own. A slice has no such method.', ''], explain: '`append` may move the list to a new block, so keep what it hands back.' },
  },
}
export default pack
