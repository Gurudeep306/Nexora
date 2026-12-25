import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-err-parse': prog`
total := 0                       // @start
for _, word := range words {
	n, err := strconv.Atoi(word) // @try
	if err != nil {
		fmt.Println("skip", word) // @fail
		continue
	}
	total += n                   // @add
}
fmt.Println(total)               // @done`,
    'pl-err-way': prog`
// in bill                       // @bill
p, err := price(item)            // @price,fail
if err != nil {
	return 0, err                // @pass
}
return p + 5, nil                // @add

// in main                       // @start
b, err := bill("{=item}")
if err != nil {
	fmt.Println("no bill")       // @catch
} else {
	fmt.Println(b)               // @show
}`,
    'pl-err-refuse': prog`
func take(n int) error {         // @start
	if n > balance {
		return errTooMuch        // @refuse
	}
	balance -= n                 // @take
	return nil
}

fmt.Println(balance, "left")     // @done`,
    'pl-err-hide': prog`
for _, word := range words {     // @start
	n, err := strconv.Atoi(word)
	if err != nil {
		skipped++                // @bad
		continue
	}
	total += n                   // @read
	count++
}
// hide it
fmt.Println(total / len(words))  // @hide
// say it
fmt.Println(total/count, skipped) // @say`,
  },
  syntax: {
    catch: [
      ['n, err', 'two values come back'],
      ' := strconv.Atoi(word)\nif ',
      ['err != nil', 'there is an error: it failed'],
      ' {\n\tfmt.Println("skip", word)\n\t',
      ['continue', 'on to the next word'],
      '\n}\n',
      ['total += n', 'only here is n a real number'],
    ],
    way: [
      'func bill(item string) ',
      ['(int, error)', 'a result and an error come back'],
      ' {\n\tp, err := price(item)\n\tif err != nil {\n\t\t',
      ['return 0, err', 'hand the error to the caller'],
      '\n\t}\n\treturn p + 5, ',
      ['nil', 'no error'],
      '\n}',
    ],
    refuse: [
      'func take(n int) ',
      ['error', 'the only thing it reports'],
      ' {\n\t',
      ['if n > balance', 'check before anything changes'],
      ' {\n\t\treturn ',
      ['errors.New("not enough")', 'an error with a reason'],
      '\n\t}\n\tbalance -= n\n\treturn ',
      ['nil', 'it was done'],
      '\n}',
    ],
    quiet: [
      'func average(marks []int) ',
      ['(int, bool)', 'a number, and whether there is one'],
      ' {\n\tif len(marks) == 0 {\n\t\treturn 0, ',
      ['false', 'says: there is no answer'],
      '\n\t}\n\treturn sum(marks) / len(marks), true\n}\n\nif ',
      ['a, ok', 'take both'],
      ' := average(nil); ',
      ['!ok', 'the caller has to look'],
      ' {\n\tfmt.Println("no marks")\n}',
    ],
  },
  bridge: {
    catch: {
      code: prog`
n, err := strconv.Atoi(word)
if err != nil {
	n = 0
}
fmt.Println(n)`,
      rows: {
        try: { code: 'n, err := strconv.Atoi(word)', look: 'value, err', means: 'hands back' },
        fail: { code: 'if err != nil {', look: 'if' },
        quiet: { code: 'it goes on with n = 0', look: 'goes on', note: 'An err you name but never use is refused. `n, _ :=` hides it.' },
      },
    },
    way: {
      code: prog`
func bill(item string) (int, error) {
	p, err := price(item)
	if err != nil {
		return 0, err
	}
	return p + 5, nil
}`,
      rows: {
        on: { code: 'if err != nil { return 0, err }', look: 'if, return', means: 'by hand' },
        see: { code: '(int, error)', look: 'in the result type' },
        nobody: { code: 'it goes on with a zero', look: 'goes on' },
      },
    },
    refuse: {
      code: prog`
if n > balance {
	return errors.New("not enough")
}
balance -= n`,
      rows: {
        refuse: { code: 'return errors.New("…")', look: 'return an error' },
        type: { code: 'error', look: 'error' },
        text: { code: 'err.Error()', look: 'Error()', note: '`fmt.Println(err)` prints it too.' },
      },
    },
    quiet: {
      code: prog`
func average(marks []int) (int, bool) {
	if len(marks) == 0 {
		return 0, false
	}
	return sum(marks) / len(marks), true
}`,
      rows: {
        only: { code: 'errors.Is(err, ErrTooMuch)', look: 'compare the value' },
        none: { code: 'return 0, false', look: 'value, ok' },
        bug: { code: 'panic("…")', look: 'panic' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	for _, word := range []string{"7", "x", "5"} {
		n, err := strconv.Atoi(word)
		if err != nil {
			fmt.Println(word, "is not a number")
			continue
		}
		fmt.Println("read", n)
	}
}
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
package main

import (
	"errors"
	"fmt"
)

var menu = map[string]int{"tea": 20, "milk": 30}

func price(item string) (int, error) {
	p, ok := menu[item]
	if !ok {
		return 0, errors.New("not on the menu")
	}
	return p, nil
}

func bill(item string) (int, error) {
	p, err := price(item)
	if err != nil {
		return 0, err // hand the error on
	}
	fmt.Println("bill ready")
	return p + 5, nil
}

func main() {
	for _, item := range []string{"tea", "cake"} {
		b, err := bill(item)
		if err != nil {
			fmt.Println("no bill")
		} else {
			fmt.Println(b)
		}
	}
}
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
package main

import "fmt"

var balance = 100

func take(n int) error {
	if n > balance {
		return fmt.Errorf("can't take %d, only %d left", n, balance)
	}
	balance -= n
	return nil
}

func main() {
	for _, n := range []int{30, 90} {
		if err := take(n); err != nil {
			fmt.Println(err)
		}
		fmt.Println(balance, "left")
	}
}
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
package main

import "fmt"

func average(marks []int) (int, bool) {
	if len(marks) == 0 {
		return 0, false
	}
	total := 0
	for _, m := range marks {
		total += m
	}
	return total / len(marks), true
}

func main() {
	for _, marks := range [][]int{{80, 90}, {}} {
		if a, ok := average(marks); ok {
			fmt.Println(a)
		} else {
			fmt.Println("no marks")
		}
	}
}
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	total, count := 0, 0
	for _, word := range []string{"7", "x", "5"} {
		n, _ := strconv.Atoi(word)
		total += n
		count++
	}
	fmt.Println(total, "from", count, "numbers")
}
`,
      kind: 'wrong',
      line: 11,
      shows: '12 from 3 numbers\n',
      why: '`_` throws the error away. For x, n is simply 0, and it is counted as a third number.',
      fix: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	total, count := 0, 0
	for _, word := range []string{"7", "x", "5"} {
		n, err := strconv.Atoi(word)
		if err != nil {
			continue // not a number: leave it out
		}
		total += n
		count++
	}
	fmt.Println(total, "from", count, "numbers")
}
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
package main

import (
	"errors"
	"fmt"
)

func price(item string) (int, error) {
	if item == "tea" {
		return 20, nil
	}
	return 0, errors.New("not on the menu")
}

func bill(item string) (int, error) {
	p, _ := price(item)
	return p + 5, nil
}

func main() {
	b, err := bill("cake")
	if err != nil {
		fmt.Println("no bill")
	} else {
		fmt.Println(b)
	}
	fmt.Println("bye")
}
`,
      kind: 'wrong',
      line: [16, 17],
      shows: '5\nbye\n',
      why: 'price reported an error, and bill threw it away with `_`. Then it told main that all is well, with `nil`.',
      fix: prog`
package main

import (
	"errors"
	"fmt"
)

func price(item string) (int, error) {
	if item == "tea" {
		return 20, nil
	}
	return 0, errors.New("not on the menu")
}

func bill(item string) (int, error) {
	p, err := price(item)
	if err != nil {
		return 0, err
	}
	return p + 5, nil
}

func main() {
	b, err := bill("cake")
	if err != nil {
		fmt.Println("no bill")
	} else {
		fmt.Println(b)
	}
	fmt.Println("bye")
}
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
package main

import (
	"errors"
	"fmt"
)

var balance = 100

func take(n int) error {
	balance -= n
	if balance < 0 {
		return errors.New("refused")
	}
	return nil
}

func main() {
	if err := take(120); err != nil {
		fmt.Println(err)
	}
	fmt.Println(balance, "left")
}
`,
      kind: 'wrong',
      line: [11, 12],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Handing back an error does not undo the lines before it.',
      fix: prog`
package main

import (
	"errors"
	"fmt"
)

var balance = 100

func take(n int) error {
	if n > balance {
		return errors.New("refused")
	}
	balance -= n
	return nil
}

func main() {
	if err := take(120); err != nil {
		fmt.Println(err)
	}
	fmt.Println(balance, "left")
}
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
package main

import (
	"errors"
	"fmt"
)

var marks = []int{80, 90}

func mark(i int) (int, error) {
	if i < 0 || i >= len(marks) {
		return 0, errors.New("no such mark")
	}
	return marks[i], nil
}

func main() {
	total := 0
	for i := 1; i <= 2; i++ {
		m, _ := mark(i)
		total += m
	}
	fmt.Println(total / 2)
}
`,
      kind: 'wrong',
      line: [19, 20],
      shows: '45\n',
      why: 'The loop starts at 1 and runs past the end. mark reported that, and `m, _` threw the report away.',
      fix: prog`
package main

import (
	"errors"
	"fmt"
)

var marks = []int{80, 90}

func mark(i int) (int, error) {
	if i < 0 || i >= len(marks) {
		return 0, errors.New("no such mark")
	}
	return marks[i], nil
}

func main() {
	total := 0
	for i := 0; i < 2; i++ {
		m, err := mark(i)
		if err != nil {
			panic(err) // a bug: stop and show it
		}
		total += m
	}
	fmt.Println(total / 2)
}
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	for _, word := range []string{"7", "x"} {`,
      lines: [
        '\t\tn, err := {{strconv.Atoi(word)|strconv.Itoa(word)}}',
        '\t\tif err {{!= nil|== nil}} {',
        '\t\t\tn = -1',
        '\t\t}',
        '\t\tfmt.Println(n)',
      ],
      after: '\t}\n}\n',
      out: '7\n-1\n',
    },
    take: {
      before: prog`
package main

import (
	"errors"
	"fmt"
)

var balance = 100

func take(n int) error {`,
      lines: [
        '\tif {{n > balance|n >= balance|balance > n}} {',
        '\t\treturn {{errors.New("refused")|nil}}',
        '\t}',
        '\tbalance -= n',
        '\treturn nil',
      ],
      after: prog`
}

func main() {
	for _, n := range []int{100, 1} {
		if err := take(n); err != nil {
			fmt.Println(err)
		} else {
			fmt.Println(balance, "left")
		}
	}
}
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: 'Deal with the error first, then `continue`; the good path stays on the left.',
      starter: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	var count int
	fmt.Scan(&count)
	total, bad := 0, 0
	for i := 0; i < count; i++ {
		var word string
		fmt.Scan(&word)
		n, _ := strconv.Atoi(word)
		// a number goes into total, anything else is counted in bad
		total -= n
	}
	fmt.Println(total, bad)
}
`,
    },
    order: {
      idiom: '`if err != nil { return 0, err }` after each call that can fail.',
      starter: prog`
package main

import (
	"errors"
	"fmt"
)

var menu = map[string]int{"tea": 20, "milk": 30}

func price(item string) (int, error) {
	p, ok := menu[item]
	if !ok {
		return 0, errors.New("not on the menu")
	}
	return p, nil
}

func total(items []string) (int, error) {
	result := 0
	for _, item := range items {
		p, _ := price(item)
		result += p
	}
	return result, nil
}

func main() {
	var count int
	fmt.Scan(&count)
	items := make([]string, count)
	for i := range items {
		fmt.Scan(&items[i])
	}
	// what if an item is not on the menu?
	t, _ := total(items)
	fmt.Println(t)
}
`,
    },
    withdraw: {
      idiom: 'Give the error a name, `ErrRefused`, and callers can ask for it.',
      starter: prog`
package main

import "fmt"

var balance = 100

func take(n int) error {
	// refuse first: return fmt.Errorf("refused")
	balance -= n
	return nil
}

func main() {
	var count, n int
	fmt.Scan(&count)
	for i := 0; i < count; i++ {
		fmt.Scan(&n)
		if err := take(n); err != nil {
			fmt.Println(err)
		} else {
			fmt.Println(balance)
		}
	}
}
`,
    },
    average: {
      idiom: 'A function for this would hand back `(int, bool)`.',
      starter: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	var words int
	fmt.Scan(&words)
	total, count, skipped := 0, 0, 0
	for i := 0; i < words; i++ {
		var word string
		fmt.Scan(&word)
		n, _ := strconv.Atoi(word)
		// which words count, and which are skipped?
		total -= n
	}
	fmt.Println(total+count, skipped)
}
`,
    },
  },
  questions: {
    'err-value': { title: 'An error as a value', prompt: 'a calls b. b fails and hands an error back to a. What happens to that error if a does nothing about it?', options: ['It jumps to main by itself', 'It goes no further than a', 'The program always ends', 'b runs again'], miss: ['This is an ordinary value. It jumps nowhere.', '', 'Only if a says so, for example with panic.', 'A returned call is over.'], explain: 'A value stays where it is handed. So a must look at it, and hand it on if it can’t help.' },
    'err-says': { options: ['It panics', 'It hands back an error beside the number', 'It hands back a box: either the number or an error', 'It hands back something that looks like an answer, without a word'], answer: 1, miss: ['A panic is for mistakes in the program, not for a wrong text.', '', 'Go hands back two values side by side, not one box.', 'It tells you, in the second value.'], explain: '`strconv.Atoi` hands back two values, the number and err. Look at err first.' },
    'err-try': {
      prompt: 'A function makes four calls. After each one it checks for an error, and hands it back at once. The second call fails. Which calls were made?',
      miss: ['The function is left at the check after the failure.', '', 'What was done before the failure has happened, and stays.', 'It never comes back to finish the rest.'],
      explain: 'Call 1 worked, call 2 failed. The function returns there, so 3 and 4 are never made.',
    },
  },
}
export default pack
