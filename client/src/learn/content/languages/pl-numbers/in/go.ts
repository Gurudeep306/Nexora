import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-num-limit': prog`
var n int32 = 2147483646   // @start
n = n + 1   // @one
n = n + 1   // @two
fmt.Println(n)   // @print
`,
    'pl-num-share': prog`
sweets := {=sweets}   // @start
bags := sweets / {=bag}   // @group,bags
left := sweets % {=bag}   // @left
fmt.Println(bags, left)   // @print
`,
    'pl-num-stored': prog`
a := 0.1   // @a
b := 0.2   // @b
total := a + b   // @sum
fmt.Println(total == 0.3)   // @want,compare
`,
    'pl-num-order': prog`
fmt.Println(2 + 3 * 4)   // @plain,times,plus
fmt.Println((2 + 3) * 4)   // @brackets,inside,then
`,
    'pl-num-convert': prog`
x := 3.99   // @start
int(x)   // @cut
math.Round(x)   // @round
strconv.Atoi("42")   // @text
`,
  },
  syntax: {
    big: [
      'var ',
      ['views', 'the name'],
      ' ',
      ['int64', 'always 64 bits wide'],
      ' = ',
      ['3000000000', 'too big for int32, fine here'],
    ],
    divide: [
      ['17', 'a whole number'],
      ' ',
      ['/', 'two whole numbers: keeps only the whole part'],
      ' ',
      ['5', 'into groups of this size'],
      '\n',
      ['17 % 5', 'what is left over: 2'],
    ],
    'round-print': [
      'fmt.Printf("%',
      ['.2', 'two digits after the point'],
      ['f', 'a decimal number'],
      '\\n", ',
      ['x', 'the value; it does not change itself'],
      ')',
    ],
    order: [
      ['(', 'brackets first, always'],
      ['40 * 3', 'then * and /'],
      ' + ',
      ['25', 'then + and -'],
      ')',
      ' * ',
      ['2', 'last here, because of the brackets'],
    ],
    cut: [
      ['int', 'makes a whole number'],
      '(',
      ['x', 'a decimal: 3.99 becomes 3'],
      ')',
    ],
  },
  bridge: {
    limits: {
      code: 'seats := 72\nvar views int64 = 3000000000',
      rows: {
        usual: { code: 'int', look: 'int', means: '64', note: '64 bits on today\'s computers: about 9 quintillion.' },
        big: { code: 'int64', look: 'int64' },
        past: { code: 'rolls over', look: 'rolls over', note: 'No message.' },
      },
    },
    division: {
      code: '7 / 2\n7.0 / 2.0\n-7 % 2',
      rows: {
        whole: { code: '7 / 2', look: '7 / 2', means: '3' },
        slash: { code: '7 / 2', look: '7 / 2', means: '3', note: 'Gives 3. Write 7.0 to get 3.5.' },
        minus: { code: '-7 % 2', look: '-7 % 2', means: 'trunc', note: 'Gives -1: the answer takes the sign of the 7.' },
      },
    },
    decimals: {
      code: 'fmt.Printf("%.2f\\n", x)',
      rows: {
        type: { code: 'float64', look: 'float64' },
        two: { code: 'fmt.Printf("%.2f\\n", x)', look: 'Printf' },
        near: { code: 'math.Abs(a-b) < 1e-9', look: 'math.Abs', note: 'Needs import "math".' },
      },
    },
    operators: {
      code: 'math.Pow(5, 2)\nmath.Sqrt(25)',
      rows: {
        power: { code: 'math.Pow(5, 2)', look: 'math.Pow', note: 'Gives a float64. Needs import "math".' },
        root: { code: 'math.Sqrt(25)', look: 'math.Sqrt' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: 'int(x)\nmath.Round(x)\nfloat64(n)\nstrconv.Atoi("42")',
      rows: {
        cut: { code: 'int(x)', look: 'int(x)' },
        round: { code: 'math.Round(x)', look: 'math.Round(x)' },
        back: { code: 'float64(n)', look: 'float64(n)' },
        text: { code: 'strconv.Atoi("42")', look: 'strconv.Atoi("42")', note: 'Gives two things: the number and an error.' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
package main

import "fmt"

func main() {
	var n int32 = 2147483647
	n = n + 1
	fmt.Println(n)
}
`,
      out: '-2147483648\n',
    },
    share: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(23 / 4)
	fmt.Println(23 % 4)
}
`,
      out: '5\n3\n',
    },
    equal: {
      code: prog`
package main

import "fmt"

func main() {
	a := 0.1
	b := 0.2
	fmt.Println(a+b == 0.3)
}
`,
      out: 'false\n',
    },
    'left-to-right': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(10 - 4 - 3)
	fmt.Println(2 + 6*5)
}
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
package main

import "fmt"

func main() {
	x := 3.99
	y := -3.99
	fmt.Println(int(x), int(y))
}
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': {
      code: prog`
package main

import "fmt"

func main() {
	var a int32 = 50000
	fmt.Println(a * a)
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: '-1794967296\n',
      why: 'The answer, 2500000000, doesn\'t fit in an int32, so it rolled over. Use int64.',
      fix: prog`
package main

import "fmt"

func main() {
	var a int64 = 50000
	fmt.Println(a * a)
}
`,
      out: '2500000000\n',
    },
    half: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(7 / 2)
}
`,
      line: 6,
      kind: 'wrong',
      shows: '3\n',
      why: 'Both numbers are whole, so the answer is whole too, and .5 is thrown away. Give the numbers a decimal point.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println(7.0 / 2.0)
}
`,
      out: '3.5\n',
    },
    money: {
      code: prog`
package main

import "fmt"

func main() {
	price := 1.1
	fmt.Println(price * 3)
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
package main

import "fmt"

func main() {
	paise := 110
	fmt.Println(paise * 3)
}
`,
      out: '330\n',
    },
    caret: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(5 ^ 2)
}
`,
      line: 6,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println(5 * 5)
}
`,
      out: '25\n',
    },
    late: {
      code: prog`
package main

import "fmt"

func main() {
	total := 145
	fmt.Println(float64(total / 2))
}
`,
      line: 7,
      kind: 'wrong',
      shows: '72\n',
      why: 'The whole division ran first and had already lost the .5. Convert first, then divide.',
      fix: prog`
package main

import "fmt"

func main() {
	total := 145
	fmt.Println(float64(total) / 2)
}
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ta := 70\n\tb := 85',
      lines: [
        '\ttotal := a + b',
        '\taverage := {{float64|int}}(total) / 2',
        '\tfmt.Println(average)',
      ],
      after: '}',
      out: '77.5\n',
    },
    digits: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tn := 472',
      lines: [
        '\tlast := n % {{10|100|2}}',
        '\trest := n / 10',
        '\tfmt.Println(rest, last)',
      ],
      after: '}',
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    century: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads days.
	var days int32
	fmt.Scan(&days)

	seconds := days * 24 * 60 * 60
	fmt.Println(seconds)
}
`,
      idiom: 'Plain `int` has 64 bits on today\'s computers, so most Go code never meets this limit.',
    },
    hours: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads minutes.
	var minutes int
	fmt.Scan(&minutes)

	fmt.Println(minutes)
}
`,
      idiom: '`/` and `%` for a sum like this; the `time` package when a program is full of times.',
    },
    average: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c float64
	fmt.Scan(&a, &b, &c)

	fmt.Println(a + b + c)
}
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads price and delivery.
	var price, delivery int
	fmt.Scan(&price, &delivery)

	fmt.Println(price*3 + delivery*2)
}
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads right and total.
	var right, total int
	fmt.Scan(&right, &total)

	fmt.Println(right / total)
}
`,
      idiom: 'To print the sign too, type it twice: `Printf("%d%%\\n", p)`.',
    },
  },
  questions: {
    'pn-int-size': { answer: 3, miss: ['int already has 64 bits on today\'s computers.', 'An int has plenty of room for it.', 'One int is enough.', ''], explain: 'A Go int has 64 bits on today\'s computers, enough for 9 quintillion. An int32 would be too small.' },
    'pn-div-clock': { code: 'fmt.Println((9 + 5) % 12)' },
    'pn-op-trace': { code: 'fmt.Println(20 - 2 * (3 + 4))' },
  },
}
export default pack
