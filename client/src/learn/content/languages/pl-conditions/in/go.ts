import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions, in Go. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-cond-question': prog`
fmt.Scan(&marks)                // @start
passed := marks >= 40           // @ask,answer,store
`,
    'pl-cond-range': prog`
ok := 3 <= x &&                 // @start,low,out
	x <= 7                      // @high,both,!out
`,
    'pl-cond-leap': prog`
leap := (y%4 == 0 &&            // @start,d4,skip100
	y%100 != 0) ||              // @d100,and,skip400,!skip100
	y%400 == 0                  // @d400,done,!skip400
`,
    'pl-cond-short': prog`
big := x != 0 &&                // @start,left,skip,off,done
	10/x >= 2                   // @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
left1 := !(a && b)              // @start1,row1
right1 := !a || !b              // @row1,same1
left2 := !(a || b)              // @start2,row2
right2 := !a && !b              // @row2,same2
`,
    'pl-cond-truthy': prog`
var truth bool = value          // @start,test,done
`,
  },
  syntax: {
    store: [['passed', 'a new name; Go works out its type, bool'], ' ', [':=', 'makes the name and stores the answer'], ' ', ['marks >= 40', 'a question; its answer is true or false']],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['==', 'equal'], '   ', ['!=', 'not equal']],
    range: [['3 <= x', 'first question: is x at least 3?'], ' ', ['&&', 'and: both answers must be true'], ' ', ['x <= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat || sun', 'or: true when at least one is'], ') ', ['&&', 'and: true when both sides are'], ' ', ['!exam', 'not: turns true into false, false into true']],
    guard: [['x != 0', 'the guard, always checked first'], ' ', ['&&', 'stops here when the guard is false'], ' ', ['10/x >= 2', 'runs only when dividing is safe']],
    empty: ['typed := ', ['name', 'the text to test'], ' ', ['!=', 'is different from'], ' ', ['""', 'text with nothing in it']],
  },
  bridge: {
    store: {
      code: prog`
passed := marks >= 40
fmt.Println(passed)`,
      rows: {
        name: { code: 'passed := …', look: 'x :=', note: ':= makes the variable; Go works out its type.' },
        prints: { code: 'true', look: 'true' },
      },
    },
    range: {
      code: 'ok := 3 <= x && x <= 7',
      rows: {
        both: { code: '3 <= x && x <= 7', look: '&&' },
        chain: { none: true, instead: 'Does not compile. Write both questions, joined with &&.' },
        equal: { code: 'x == 9', look: '==' },
      },
    },
    logic: {
      code: 'free := (sat || sun) && !exam',
      rows: {
        and: { code: 'sat && sun', look: '&&' },
        or: { code: 'sat || sun', look: '||' },
        not: { code: '!exam', look: '!' },
      },
    },
    guard: {
      code: 'big := x != 0 && 10/x >= 2',
      rows: {
        stop: { code: 'a && b', look: '&&' },
        fallback: { none: true, instead: 'Text can\'t stand beside ||. Use cmp.Or(name, "guest").' },
      },
    },
    empty: {
      code: 'typed := name != ""',
      rows: {
        number: { none: true, instead: 'Does not compile: only a real true or false can be a condition. Write count != 0.' },
        text: { code: 'name != ""', look: '!= ""' },
        list: { none: true, instead: "A slice can't be a condition. Ask len(cart) > 0." },
      },
    },
  },
  labs: {
    store: {
      code: prog`
package main

import "fmt"

func main() {
	marks := 72
	passed := marks >= 40
	topper := marks > 90
	fmt.Println(passed)
	fmt.Println(topper)
}
`,
      out: 'true\nfalse\n',
      ask: { why: '72 is at least 40 but not above 90. Go prints the words, never 1 and 0.' },
    },
    edges: {
      code: prog`
package main

import "fmt"

func main() {
	x := 10
	fmt.Println(x < 10)
	fmt.Println(x <= 10)
	fmt.Println(x != 10)
}
`,
      out: 'false\ntrue\nfalse\n',
    },
    not: {
      code: prog`
package main

import "fmt"

func main() {
	rain := false
	cold := false
	fmt.Println(!rain && cold)
	fmt.Println(!(rain && cold))
}
`,
      out: 'false\ntrue\n',
    },
    guard: {
      code: prog`
package main

import "fmt"

func main() {
	x := 0
	fmt.Println(x != 0 && 10/x >= 2)
	fmt.Println("still running")
}
`,
      out: 'false\nstill running\n',
    },
    truthy: {
      code: prog`
package main

import "fmt"

func main() {
	count := -1
	name := ""
	fmt.Println(count != 0)
	fmt.Println(name != "")
}
`,
      out: 'true\nfalse\n',
    },
  },
  breaks: {
    spelling: {
      kind: 'compile',
      line: 6,
      code: prog`
package main

import "fmt"

func main() {
	passed := True
	fmt.Println(passed)
}
`,
      shows: 'main.go:6:12: undefined: True',
      match: 'undefined: True',
      why: 'Go spells them true and false, all small letters.',
      fix: prog`
package main

import "fmt"

func main() {
	passed := true
	fmt.Println(passed)
}
`,
      out: 'true\n',
    },
    assign: {
      kind: 'compile',
      line: 7,
      code: prog`
package main

import "fmt"

func main() {
	x := 3
	same := (x = 5)
	fmt.Println(same)
	fmt.Println("x is", x)
}
`,
      shows: 'main.go:7:13: syntax error: unexpected =, expected )',
      match: 'syntax error',
      why: 'One = stores, and in Go storing gives no value back. Two == ask.',
      fix: prog`
package main

import "fmt"

func main() {
	x := 3
	same := (x == 5)
	fmt.Println(same)
	fmt.Println("x is", x)
}
`,
      out: 'false\nx is 3\n',
    },
    either: {
      kind: 'compile',
      line: 7,
      code: prog`
package main

import "fmt"

func main() {
	day := 2
	weekend := day == 6 || 7
	fmt.Println(weekend)
}
`,
      shows: 'main.go:7:13: invalid operation: day == 6 || 7 (mismatched types untyped bool and untyped int)',
      match: 'mismatched types untyped bool and untyped int',
      why: 'The right side is just 7, not a question. Ask the full question twice.',
      fix: prog`
package main

import "fmt"

func main() {
	day := 2
	weekend := day == 6 || day == 7
	fmt.Println(weekend)
}
`,
      out: 'false\n',
    },
    order: {
      kind: 'runtime',
      line: 8,
      code: prog`
package main

import "fmt"

func main() {
	var x int
	fmt.Scan(&x)
	fmt.Println(10/x >= 2 && x != 0)
}
`,
      shows: 'panic: runtime error: integer divide by zero',
      match: 'panic: runtime error: integer divide by zero',
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
package main

import "fmt"

func main() {
	var x int
	fmt.Scan(&x)
	fmt.Println(x != 0 && 10/x >= 2)
}
`,
      out: 'false\n',
    },
    truthy: {
      kind: 'compile',
      line: 7,
      code: prog`
package main

import "fmt"

func main() {
	count := 3
	var any bool = count
	fmt.Println(any)
}
`,
      shows: 'main.go:7:17: cannot use count (variable of type int) as bool value in variable declaration',
      match: 'cannot use count (variable of type int) as bool value in variable declaration',
      why: 'A number is never true or false in Go. Say what you mean: count != 0.',
      fix: prog`
package main

import "fmt"

func main() {
	count := 3
	var any bool = count != 0
	fmt.Println(any)
}
`,
      out: 'true\n',
    },
  },
  arrange: {
    range: {
      before: prog`
package main

import "fmt"

func main() {
	var youngest, oldest int
	fmt.Scan(&youngest, &oldest)`,
      lines: [
        '\tabove := youngest {{>=|>}} 13',
        '\tbelow := oldest {{<=|<}} 19',
        '\tteens := above && below',
      ],
      after: prog`
	if teens {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)`,
      lines: [
        '\tmarks = marks + 5',
        '\tpassed := marks {{>=|>}} 40',
        '\tif passed {',
      ],
      after: prog`
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	passed := false // change this
	if passed {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'Go likes short names. A yes-or-no answer is very often called `ok`.',
    },
    leap: {
      starter: prog`
package main

import "fmt"

func main() {
	var year int
	fmt.Scan(&year)
	leap := year%4 == 0 // not the whole rule yet
	if leap {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'The Go library keeps its own test to itself, so programs write a small `isLeap(year)`.',
    },
    average: {
      starter: prog`
package main

import "fmt"

func main() {
	var total, count int
	fmt.Scan(&total, &count)
	good := total/count >= 40 // unsafe when count is 0
	if good {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'Check first, then use: this order is everywhere in Go, as in `i < len(a) && a[i] > 0`.',
    },
    digits: {
      starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	two := n >= 10
	if two {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'Many write it along the number line: `10 <= n && n <= 99`.',
    },
    left: {
      starter: prog`
package main

import "fmt"

func main() {
	var left int
	fmt.Scan(&left)
	some := left != 0
	if some {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'For a list the usual question is `len(tickets) > 0`.',
    },
  },
}
export default pack
