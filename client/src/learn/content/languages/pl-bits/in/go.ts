import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-bit-row': prog`
n := {=n}   // @start,worth,add
fmt.Println(n)   // @print
`,
    'pl-bit-combine': prog`
a := {=a}   // @start
b := {=b}   // @start
fmt.Println(a & b)   // @and
fmt.Println(a | b)   // @or
fmt.Println(a ^ b)   // @xor
`,
    'pl-bit-shift': prog`
n := 5   // @start
n = n << 1   // @left
n = n << 2   // @left2
n = n >> 4   // @right
fmt.Println(n)   // @print
`,
    'pl-bit-masks': prog`
p := 5   // @start
p = p | 2   // @set
p = p &^ 4   // @clear
p = p ^ 1   // @flip
fmt.Println(p & 2)   // @test
`,
    'pl-bit-colour': prog`
color := 0xFF8800   // @start
red := color >> 16   // @red
green := (color >> 8) & 0xFF   // @slide,mask
blue := color & 0xFF   // @blue
fmt.Println(red, green, blue)   // @print
`,
  },
  syntax: {
    binary: [
      ['0b', 'the next digits are bits'],
      ['1101', '8 + 4 + 0 + 1'],
      '   // 13',
    ],
    ops: [
      ['12', '1100'],
      ' ',
      ['&', '1 only where both rows have a 1'],
      ' ',
      ['10', '1010; the answer is 1000'],
    ],
    shift: [
      ['1', 'a single bit'],
      ' ',
      ['<<', 'slide the bits to the left'],
      ' ',
      ['3', 'this many places: gives 8'],
    ],
    mask: [
      ['p', 'the row of switches'],
      ' ',
      ['|', 'keeps every 1 that is already there'],
      ' (',
      ['1 << 3', 'a row with one 1: the switch you want'],
      ')',
    ],
    unpack: [
      '(',
      ['color', 'red, green and blue, 8 bits each'],
      ' ',
      ['>> 8', 'slide green to the right end'],
      ') ',
      ['& 0xFF', 'keep only the last 8 bits'],
    ],
  },
  bridge: {
    writing: {
      code: 'n := 0b1101\nfmt.Printf("%b\\n", n)',
      rows: {
        binary: { code: '0b1101', look: '0b1101' },
        hexa: { code: '0xD', look: '0xD' },
        show: { code: 'fmt.Printf("%b\\n", n)', look: '%b' },
        zero: { code: '010', look: '010', means: '8', note: 'Gives 8: a 0 in front means base 8.' },
      },
    },
    operators: {
      code: 'a & b\na | b\na ^ b\n^a',
      rows: {
        and: { code: 'a & b', look: '&' },
        or: { code: 'a | b', look: '|' },
        xor: { code: 'a ^ b', look: '^' },
        not: { code: '^a', look: '^a' },
        even: { code: 'n & 1 == 0', look: 'n & 1 == 0', means: 'ok', note: 'Works: & goes first.' },
      },
    },
    shifts: {
      code: '1 << 3\n20 >> 2',
      rows: {
        left: { code: '1 << 3', look: '<<' },
        right: { code: '20 >> 2', look: '>>' },
        neg: { code: '-8 >> 1', look: '-8 >> 1', note: 'Gives -4.' },
        plus: { code: '1 << 3 + 1', look: '1 << 3 + 1', means: '9', note: 'Gives 9: << goes first.' },
        far: { code: '1 << 40', look: '1 << 40', means: 'big', note: 'Fine in an int with 64 bits.' },
      },
    },
    masks: {
      code: 'p | 4\np &^ 4\np ^ 4\np & 4',
      rows: {
        on: { code: 'p | 4', look: '|' },
        off: { code: 'p &^ 4', look: '&^', note: 'One operator for "and not".' },
        flip: { code: 'p ^ 4', look: '^' },
        ask: { code: '(p & 4) != 0', look: '(p & 4) != 0' },
      },
    },
    hex: {
      code: '(color >> 8) & 0xFF\nfmt.Printf("%x\\n", n)',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'fmt.Printf("%x\\n", n)', look: '%x' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
package main

import "fmt"

func main() {
	n := 0b1010
	fmt.Println(n)
}
`,
      out: '10\n',
    },
    and: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(6 & 3)
}
`,
      out: '2\n',
    },
    slide: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(3 << 2)
	fmt.Println(20 >> 2)
}
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
package main

import "fmt"

func main() {
	p := 9
	fmt.Println(p & 8)
}
`,
      out: '8\n',
    },
    green: {
      code: prog`
package main

import "fmt"

func main() {
	color := 0x0A1405
	fmt.Println((color >> 8) & 0xFF)
}
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: {
      code: prog`
package main

import "fmt"

func main() {
	seat := 010
	fmt.Println(seat)
}
`,
      line: 6,
      kind: 'wrong',
      shows: '8\n',
      why: 'A 0 in front switches to base 8, where 10 means eight. Leave the 0 out.',
      fix: prog`
package main

import "fmt"

func main() {
	seat := 10
	fmt.Println(seat)
}
`,
      out: '10\n',
    },
    brackets: { none: true, instead: 'Go works out & before ==, so this line is right.' },
    plus: { none: true, instead: 'Go slides before it adds, so this prints 9. In most other languages it prints 16.' },
    twice: {
      code: prog`
package main

import "fmt"

func main() {
	p := 1
	p = p + 2
	p = p + 2
	fmt.Println(p)
}
`,
      line: [7, 8],
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
package main

import "fmt"

func main() {
	p := 1
	p = p | 2
	p = p | 2
	fmt.Println(p)
}
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
package main

import "fmt"

func main() {
	color := 0x0A1405
	fmt.Println(color >> 8)
}
`,
      line: 7,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
package main

import "fmt"

func main() {
	color := 0x0A1405
	fmt.Println((color >> 8) & 0xFF)
}
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tcolor := 0x0A1405',
      lines: [
        '\tcolor = color >> 8',
        '\tgreen := color & {{0xFF|0x0F|8}}',
        '\tfmt.Println(green)',
      ],
      after: '}',
      out: '20\n',
    },
    'on-then-slide': {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tp := 1',
      lines: [
        '\tp = p | {{4|2|8}}',
        '\tp = p << 1',
        '\tfmt.Println(p)',
      ],
      after: '}',
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads today.
	var today int
	fmt.Scan(&today)

	code := 100101
	fmt.Println(code + today)
}
`,
      idiom: 'Long rows get a separator: `0b10_0101`.',
    },
    changed: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads before and after.
	var before, after int
	fmt.Scan(&before, &after)

	fmt.Println(before & after)
}
`,
      idiom: '`^` is the usual way to ask what changed. An answer of 0 means: nothing.',
    },
    power: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(n)
}
`,
      idiom: '`1 << n` is the usual way: Go has no power sign.',
    },
    'switch-off': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads lights.
	var lights int
	fmt.Scan(&lights)

	fmt.Println(lights)
}
`,
      idiom: 'Go has a sign of its own for this: `&^`, "and not".',
    },
    pack: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads r, g and b.
	var r, g, b int
	fmt.Scan(&r, &g, &b)

	fmt.Println(r | g | b)
}
`,
      idiom: 'To see the parts again, print in hex: `%06X` shows FF8800.',
    },
  },
  questions: {
    'pb-comb-trace': { code: 'fmt.Println(9 | 5)' },
    'pb-mask-trace': { code: 'p := 6\np = p ^ 2\nfmt.Println(p)' },
  },
}
export default pack
