import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch, in Go. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-if-gate': prog`
if marks >= 40 { // @start,ask
    fmt.Println("pass") // @yes,!no
} else { // @!yes
    fmt.Println("fail") // @no,!yes
}
fmt.Println("done") // @after
`,
    'pl-if-ladder': prog`
if marks >= 90 { // @start,t0
    fmt.Println("A") // @y0
} else if marks >= 75 { // @t1,!y0
    fmt.Println("B") // @y1,!y0
} else if marks >= 60 { // @t2,!y0,!y1
    fmt.Println("C") // @y2,!y0,!y1
} else if marks >= 40 { // @t3,!y0,!y1,!y2
    fmt.Println("D") // @y3,!y0,!y1,!y2
} else { // @!y0,!y1,!y2,!y3
    fmt.Println("F") // @y4,!y0,!y1,!y2,!y3
}
`,
    'pl-if-nested': prog`
if ticket == 1 { // @start,q1
    if age >= 18 { // @q2,!buy
        fmt.Println("come in") // @in,!young,!buy
    } else { // @!in,!buy
        fmt.Println("too young") // @young,!in,!buy
    }
} else { // @!in,!young
    fmt.Println("buy a ticket") // @buy,!in,!young
}
`,
    'pl-if-jump': prog`
switch place {                    // @start
case 1: fmt.Println("gold")       // @c0,l0
case 2: fmt.Println("silver")     // @c1,l1
case 3: fmt.Println("bronze")     // @c2,l2
default: fmt.Println("thanks") // @c3,l3
}                                 // @end
`,
    'pl-if-choose': prog`
bigger := b                       // @start
if a > b {                        // @fill,answer,leave
    bigger = a                    // @take,!leave
}
fmt.Println(bigger)               // @pick
`,
  },
  syntax: {
    if: [['if', 'what follows runs only on a yes'], ' ', ['marks >= 40', 'the question; it needs no ( )'], ' ', ['{ … }', 'the yes block'], ' ', ['else', 'otherwise, on a no'], ' ', ['{ … }', 'the no block']],
    chain: [['}', 'ends the block before'], ' ', ['else if', 'asked only when every answer above was no'], ' ', ['marks >= 40', 'the next question'], ' ', ['{', 'its block starts']],
    case: [['case', 'one of the choices'], ' ', ['6, 7', 'the values it is for'], [':', 'its lines follow; it ends by itself']],
    choose: { none: true, instead: 'Go has no way to choose a value inside one line. Start with one value, then change it in an if: word := "items", then if count == 1 { word = "item" }.' },
    both: ['if ', ['ticket == 1', 'the outer question'], ' ', ['&&', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ' {'],
  },
  bridge: {
    if: {
      code: prog`
if marks >= 40 {
    fmt.Println("pass")
} else {
    fmt.Println("fail")
}`,
      rows: {
        question: { code: 'if marks >= 40 {', look: 'if c {', note: 'No ( ) around the question.' },
        block: { code: '{ … }', look: '{}', means: 'required', note: 'Always required.' },
        what: { none: true, instead: 'A number is refused. Only true or false.' },
      },
    },
    chain: {
      code: prog`
if marks >= 75 {
    fmt.Println("B")
} else if marks >= 40 {
    fmt.Println("D")
} else {
    fmt.Println("F")
}`,
      rows: {
        next: { code: 'else if', look: 'else if' },
        last: { code: 'else', look: 'else' },
      },
    },
    switch: {
      code: prog`
switch day {
case 6, 7:
    fmt.Println("weekend")
default:
    fmt.Println("weekday")
}`,
      rows: {
        word: { code: 'switch day', look: 'switch x' },
        many: { code: 'case 6, 7:', look: 'case a, b:' },
        end: { code: 'case 1: …', look: 'case 1: …', means: 'stops', note: 'Stops by itself. No break needed.' },
        other: { code: 'default:', look: 'default:' },
      },
    },
    choose: {
      code: prog`
word := "items"
if count == 1 {
    word = "item"
}`,
      rows: {
        pick: { none: true, instead: 'Set one value, then change it in an if.' },
      },
    },
    nested: {
      code: prog`
if ticket == 1 {
    if age >= 18 {
        fmt.Println("come in")
    }
}`,
      rows: {
        flat: { code: 'ticket == 1 && age >= 18', look: '&&', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: '} else {', look: '} else {', note: 'Belongs to the block it closes.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
package main

import "fmt"

func main() {
	marks := 35
	if marks >= 40 {
		fmt.Println("pass")
	} else {
		fmt.Println("fail")
		fmt.Printf("needs %d more\n", 40-marks)
	}
	fmt.Println("done")
}
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
package main

import "fmt"

func main() {
	marks := 82
	if marks >= 40 {
		fmt.Println("D")
	} else if marks >= 60 {
		fmt.Println("C")
	} else if marks >= 75 {
		fmt.Println("B")
	} else {
		fmt.Println("F")
	}
}
`,
      out: 'D\n',
    },
    days: {
      code: prog`
package main

import "fmt"

func main() {
	day := 6
	switch day {
	case 6, 7:
		fmt.Println("weekend")
	default:
		fmt.Println("weekday")
	}
}
`,
      out: 'weekend\n',
    },
    plural: {
      code: prog`
package main

import "fmt"

func main() {
	count := 0
	word := "items"
	if count == 1 {
		word = "item"
	}
	fmt.Printf("%d %s\n", count, word)
}
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
package main

import "fmt"

func main() {
	ticket := 1
	age := 12
	if ticket == 1 {
		if age >= 18 {
			fmt.Println("come in")
		} else {
			fmt.Println("too young")
		}
	} else {
		fmt.Println("buy a ticket")
	}
}
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'compile',
      line: 7,
      code: prog`
package main

import "fmt"

func main() {
	marks := 72
	if marks < 40
		fmt.Println("fail")
		fmt.Println("try again")
	fmt.Println("done")
}
`,
      shows: 'main.go:8:22: syntax error: unexpected newline, expected { after if clause',
      match: 'syntax error',
      why: 'Go wants the opening { on the line of the if. Without it the program is refused.',
      fix: prog`
package main

import "fmt"

func main() {
	marks := 72
	if marks < 40 {
		fmt.Println("fail")
		fmt.Println("try again")
	}
	fmt.Println("done")
}
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [10, 13],
      code: prog`
package main

import "fmt"

func main() {
	marks := 82
	if marks >= 75 {
		fmt.Println("B")
	}
	if marks >= 60 {
		fmt.Println("C")
	}
	if marks >= 40 {
		fmt.Println("D")
	}
}
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. else if asks only after a no.',
      fix: prog`
package main

import "fmt"

func main() {
	marks := 82
	if marks >= 75 {
		fmt.Println("B")
	} else if marks >= 60 {
		fmt.Println("C")
	} else if marks >= 40 {
		fmt.Println("D")
	}
}
`,
      out: 'B\n',
    },
    stop: {
      kind: 'wrong',
      line: [8, 9],
      code: prog`
package main

import "fmt"

func main() {
	day := 6
	switch day {
	case 6:
	case 7:
		fmt.Println("weekend")
	default:
		fmt.Println("weekday")
	}
	fmt.Println("done")
}
`,
      shows: 'done\n',
      why: 'Each case ends by itself, so case 6 is empty and prints nothing. Put both values in one case.',
      fix: prog`
package main

import "fmt"

func main() {
	day := 6
	switch day {
	case 6, 7:
		fmt.Println("weekend")
	default:
		fmt.Println("weekday")
	}
	fmt.Println("done")
}
`,
      out: 'weekend\ndone\n',
    },
    half: {
      kind: 'compile',
      line: 7,
      code: prog`
package main

import "fmt"

func main() {
	count := 1
	word := count == 1 ? "item" : "items"
	fmt.Printf("%d %s\n", count, word)
}
`,
      shows: prog`
main.go:7:21: invalid character U+003F '?'
main.go:7:23: syntax error: unexpected literal "item" at end of statement`,
      match: 'invalid character U+003F',
      why: 'Go has no ? operator. Start with one value and change it in an if.',
      fix: prog`
package main

import "fmt"

func main() {
	count := 1
	word := "items"
	if count == 1 {
		word = "item"
	}
	fmt.Printf("%d %s\n", count, word)
}
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [11, 12],
      code: prog`
package main

import "fmt"

func main() {
	ticket := 1
	age := 12
	if ticket == 1 {
		if age >= 18 {
			fmt.Println("come in")
		} else {
			fmt.Println("buy a ticket")
		}
	}
	fmt.Println("done")
}
`,
      shows: 'buy a ticket\ndone\n',
      why: 'The braces decide which if an else belongs to. This one belongs to the inner if.',
      fix: prog`
package main

import "fmt"

func main() {
	ticket := 1
	age := 12
	if ticket == 1 {
		if age >= 18 {
			fmt.Println("come in")
		}
	} else {
		fmt.Println("buy a ticket")
	}
	fmt.Println("done")
}
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)`,
      lines: [
        '\tif marks >= 75 {',
        '\t\tfmt.Println("B")',
        '\t} else if marks {{>=|>}} 40 {',
        '\t\tfmt.Println("D")',
        '\t} else {',
        '\t\tfmt.Println("F")',
      ],
      after: prog`
	}
}
`,
      out: 'D\n',
    },
    price: {
      before: prog`
package main

import "fmt"

func main() {
	var age int
	fmt.Scan(&age)`,
      lines: [
        '\tprice := 20',
        '\tif age {{<|<=}} 5 {',
        '\t\tprice = 0',
        '\t}',
        '\tfmt.Println(price)',
      ],
      after: prog`
}
`,
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	// add the other half
	if marks >= 40 {
		fmt.Println("pass")
	}
}
`,
      idiom: 'Give the 40 a name: `const passMark = 40`.',
    },
    fare: {
      starter: prog`
package main

import "fmt"

func main() {
	var age int
	fmt.Scan(&age)
	if age < 5 {
		fmt.Println("0")
	} else {
		fmt.Println("20")
	}
}
`,
      idiom: 'Go programmers like a `switch` with no value for this: `switch { case age < 5: … case age < 18: … }`.',
    },
    days: {
      starter: prog`
package main

import "fmt"

func main() {
	var day int
	fmt.Scan(&day)
	switch day {
	case 7:
		fmt.Println("weekend")
	default:
		fmt.Println("weekday")
	}
}
`,
      idiom: 'Go programmers reach for `switch` early. Commas do the grouping: `case 1, 2, 3, 4, 5:`.',
    },
    bigger: {
      starter: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	bigger := a // not always
	fmt.Println(bigger)
}
`,
      idiom: 'It is built in since Go 1.21: `max(a, b)`.',
    },
    door: {
      starter: prog`
package main

import "fmt"

func main() {
	var ticket, age int
	fmt.Scan(&ticket, &age)
	if ticket == 1 && age >= 18 {
		fmt.Println("come in")
	} else {
		fmt.Println("buy a ticket")
	}
}
`,
      idiom: 'Go style deals with the special cases first and keeps the normal case on the left, not indented.',
    },
  },
}
export default pack
