import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-var-copy': prog`
age := 19   // @make
copy := age   // @copy
age = 30   // @change
fmt.Println(age, copy)   // @print
`,
    'pl-var-swap': prog`
a := 5   // @start
b := 9
temp := a   // @save
a = b   // @move
b = temp   // @back
fmt.Println(a, b)   // @print
`,
    'pl-var-types': prog`
age := 19   // @age
price := 99.5   // @price
name := "Asha"   // @name
passed := true   // @passed
`,
    'pl-var-locked': prog`
const seats = 72   // @make
fmt.Println(seats)   // @read
seats = 80   // @change
fmt.Println(seats)   // @end
`,
    'pl-var-names': prog`
bestScore := 92   // @good
2nd_score := 85   // @digit
best score := 92   // @space
`,
  },
  syntax: {
    make: [
      ['age', 'the name you choose'],
      ' ',
      [':=', 'makes a new variable and stores the value'],
      ' ',
      ['19', 'the value, worked out first'],
    ],
    update: [
      ['total', 'the same name again: its value is replaced'],
      ' ',
      ['=', 'store; it does not ask "are they equal?"'],
      ' ',
      ['total + 5', 'worked out first, with the old value'],
    ],
    typed: [
      ['var', 'makes a variable'],
      ' ',
      ['price', 'the name'],
      ' ',
      ['float64', 'the type: a decimal number, 64 bits wide'],
      ' = ',
      ['99.5', 'the point makes it a decimal number'],
    ],
    constant: [
      ['const', 'fixed when the program is compiled'],
      ' ',
      ['seats', 'the name'],
      ' = ',
      ['72', 'the value it keeps'],
    ],
    name: [
      ['bestScore', 'says what it holds; capitals join the words'],
      ' := ',
      ['92', 'the value'],
    ],
  },
  bridge: {
    idea: {
      code: 'age := 19\nage = 20\nfmt.Println(age)',
      rows: {
        make: { code: 'age := 19', look: 'x := 1', note: ':= only the first time. After that, plain =.' },
        change: { code: 'age = 20', look: 'x = 2' },
        show: { code: 'fmt.Println(age)', look: 'fmt.Println' },
      },
    },
    declare: {
      code: 'total = total + 5\ntotal += 5\ntotal++',
      rows: {
        add: { code: 'total += 5', look: 'x += 5' },
        one: { code: 'total++', look: 'x++', note: 'Only as a line of its own, never inside another statement.' },
        empty: { code: 'var total int', look: 'var x int', means: 'zero', note: 'It starts at 0.' },
      },
    },
    types: {
      code: 'age := 19\nprice := 99.5\nname := "Asha"\npassed := true',
      rows: {
        whole: { code: 'int', look: 'int' },
        decimal: { code: 'float64', look: 'float64' },
        text: { code: 'string', look: 'string' },
        truth: { code: 'true, false', look: 'true' },
        infer: { code: 'age := 19', look: 'x := 1', note: 'Its type is fixed from then on.' },
      },
    },
    constants: {
      code: 'const seats = 72\nfmt.Println(seats)',
      rows: {
        make: { code: 'const seats = 72', look: 'const x' },
        change: { code: 'cannot assign to seats', look: 'cannot assign to seats', note: 'Refused before anything runs.' },
      },
    },
    names: {
      code: 'bestScore := 92\nconst maxScore = 100',
      rows: {
        var: { code: 'bestScore', look: 'bestScore', note: 'A capital first letter means other packages can use it.' },
        const: { code: 'maxScore', look: 'maxScore' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
package main

import "fmt"

func main() {
	a := 5
	b := a
	a = 9
	fmt.Println(a, b)
}
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
package main

import "fmt"

func main() {
	x := 3
	x = x + 4
	x = x * 2
	fmt.Println(x)
}
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(1 + 1)
	fmt.Println("1 + 1")
}
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
package main

import "fmt"

func main() {
	const price = 40
	fmt.Println(price * 2)
	fmt.Println(price * 5)
}
`,
      out: '80\n200\n',
    },
    capitals: {
      code: prog`
package main

import "fmt"

func main() {
	const MAX = 100
	max := 64
	fmt.Println(max)
	fmt.Println(MAX)
}
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
package main

import "fmt"

func main() {
	age := 19
	fmt.Println("age")
}
`,
      kind: 'compile',
      shows: './main.go:6:2: declared and not used: age',
      match: 'declared and not used',
      why: 'In quotes, age is just three letters. Go also notices that the variable is never used, and refuses. Without quotes it means the value.',
      fix: prog`
package main

import "fmt"

func main() {
	age := 19
	fmt.Println(age)
}
`,
      out: '19\n',
    },
    lost: {
      code: prog`
package main

import "fmt"

func main() {
	a := 5
	b := 9
	a = b
	b = a
	fmt.Println(a, b)
}
`,
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
package main

import "fmt"

func main() {
	a := 5
	b := 9
	temp := a
	a = b
	b = temp
	fmt.Println(a, b)
}
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
package main

import "fmt"

func main() {
	var age int = "19"
	fmt.Println(age + 1)
}
`,
      kind: 'compile',
      shows: './main.go:6:16: cannot use "19" (untyped string constant) as int value in variable declaration',
      match: 'cannot use "19"',
      why: '"19" is text, and age holds only whole numbers. Leave the quotes off.',
      fix: prog`
package main

import "fmt"

func main() {
	age := 19
	fmt.Println(age + 1)
}
`,
      out: '20\n',
    },
    change: {
      code: prog`
package main

import "fmt"

func main() {
	const seats = 72
	seats = 80
	fmt.Println(seats)
}
`,
      kind: 'compile',
      shows: './main.go:7:2: cannot assign to seats (neither addressable nor a map index expression)',
      match: 'cannot assign to seats',
      why: 'A constant keeps its first value. The language protects it from you. Remove the line, or make it an ordinary variable.',
      fix: prog`
package main

import "fmt"

func main() {
	const seats = 72
	fmt.Println(seats)
}
`,
      out: '72\n',
    },
    space: {
      code: prog`
package main

import "fmt"

func main() {
	best score := 92
	fmt.Println(best)
}
`,
      kind: 'compile',
      shows: './main.go:6:7: syntax error: unexpected name score at end of statement',
      match: 'syntax error',
      why: 'A space ends a name, so score is an extra word nobody expected. Write bestScore.',
      fix: prog`
package main

import "fmt"

func main() {
	bestScore := 92
	fmt.Println(bestScore)
}
`,
      out: '92\n',
    },
  },
  arrange: {
    buses: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tconst seats = 40',
      lines: [
        '\tbuses := 3',
        '\tbuses = buses + {{1|3|4}}',
        '\tfmt.Println(seats * buses)',
      ],
      after: '}',
      out: '160\n',
    },
    swap: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ta := 5\n\tb := 9',
      lines: [
        '\ttemp := a',
        '\ta = b',
        '\tb = {{temp|a|b}}',
        '\tfmt.Println(a, b)',
      ],
      after: '}',
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
package main

import "fmt"

func main() {
	apples := 7
	fmt.Println(apples)
	// your code here
}
`,
    },
    rotate: {
      starter: prog`
package main

import "fmt"

func main() {
	a := 1
	b := 2
	c := 3
	// your code here
	fmt.Println(a, b, c)
}
`,
    },
    'half-rupee': {
      starter: prog`
package main

import "fmt"

func main() {
	price := 99
	fmt.Println(price)
}
`,
    },
    'bigger-bus': {
      starter: prog`
package main

import "fmt"

func main() {
	const seats = 40
	fmt.Println(seats)
	fmt.Println(seats * 2)
	fmt.Println(seats * 7)
}
`,
    },
    room: {
      starter: prog`
package main

import "fmt"

func main() {
	length := 12
	width := 5
	fmt.Println(length * width)
	// your code here
}
`,
    },
  },
  questions: {
    'pv-idea-copy': { code: 'x := 1\ny := x\nx = 5\nfmt.Println(y)' },
    'pv-idea-order': { code: 'age = age + 1' },
    'pv-dec-trace': { code: 'n := 10\nn = n - 3\nn = n * n\nfmt.Println(n)' },
    'pv-types-static': { answer: 1, explain: 'The variable got its type when it was made, and the compiler holds you to it.' },
  },
}
export default pack
