import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-run-pipeline': prog`
edit main.go   # @write
go build -o hello main.go   # @compile,emit
./hello   # @load,run,output
`,
    'pl-line-by-line': prog`
package main

import "fmt"

func main() { // @start
	fmt.Println("Train 12") // @s1
	fmt.Println("Pune")     // @s2
	fmt.Println("Goa")      // @s3
} // @end
`,
    'pl-print-cursor': prog`
package main

import "fmt"

func main() { // @start
	fmt.Print("Go")    // @a
	fmt.Println("al")  // @b,nl
	fmt.Println("2-1") // @c,end
}
`,
    'pl-skip-comments': prog`
fmt.Println("Pune")   // @start,s1
// fmt.Println("Agra") @s2
fmt.Println("Goa")  // end @s3,note
`,
    'pl-three-gates': prog`
fmt.Println("Hello)   // @quote
fmt.Println(6 / n)   // @crash
fmt.Println(6 + 7)   // @sum
`,
  },
  syntax: {
    command: [
      ['go build', 'the Go compiler'],
      ' ',
      ['-o hello', 'name the finished program hello'],
      ' ',
      ['main.go', 'the file you wrote'],
      ' ',
      ['&&', 'then, only if that worked'],
      ' ',
      ['./hello', 'run the finished program'],
    ],
    program: [
      ['package main', 'this file builds a program you can run'],
      '\n\n',
      ['import "fmt"', 'brings in the printing package'],
      '\n\n',
      ['func main()', 'the program starts here'],
      ' ',
      ['{', 'opens the body; must stay on this line'],
      '\n\t',
      ['fmt.Println', 'prints text, then moves to a new line'],
      '(',
      ['"Hello, world!"', 'the text to print; the quotes mark its ends'],
      ')\n',
      ['}', 'closes the body'],
    ],
    value: [
      ['fmt.Println', 'prints, then moves to a new line'],
      '(',
      ['"Total:"', 'printed exactly as written'],
      [',', 'next value; prints one space between'],
      ' ',
      ['92+85', 'no quotes: worked out, prints 177'],
      ')',
    ],
    comment: [
      ['fmt.Println("Pune")', 'the statement: the computer runs this'],
      '  ',
      ['//', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      ['./main.go', 'the file'],
      ':',
      ['7', 'the line'],
      ':',
      ['14', 'how far along the line'],
      ': ',
      ['undefined', 'what is wrong: no such name'],
      ': ',
      ['totl', 'which name'],
    ],
  },
  bridge: {
    command: {
      code: 'go build -o hello main.go\n./hello',
      rows: {
        translate: { code: 'go build -o hello main.go', look: 'go build', note: 'go run main.go does both steps at once.' },
        run: { code: './hello', look: './hello' },
      },
    },
    program: {
      code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, world!")\n}',
      rows: {
        start: { code: 'func main() {', look: 'func main', note: 'The { must stay on this line.' },
        tools: { code: 'import "fmt"', look: 'import', note: 'Importing something you never use is an error.' },
        print: { code: 'fmt.Println("Hello, world!")', look: 'fmt.Println' },
      },
    },
    printing: {
      code: 'fmt.Print("Hi")\nfmt.Println("Total:", 92+85)',
      rows: {
        stay: { code: 'fmt.Print("Hi")', look: 'fmt.Print' },
        next: { code: 'Println', look: 'println' },
        value: { code: 'fmt.Println("Total:", 177)', look: 'comma', note: 'The comma prints a space for you.' },
      },
    },
    layout: {
      code: 'fmt.Println("Pune")  // first stop',
      rows: {
        comment: { code: '// first stop', look: '//' },
        end: { code: 'end of the line', look: 'line end' },
        block: { code: '{ }', look: '{ }' },
      },
    },
    message: {
      code: './main.go:7:14: undefined: totl',
      rows: {
        where: { code: './main.go:7:14', look: 'file:line:column' },
        what: { code: 'undefined', look: 'undefined' },
        when: { code: 'before it runs', look: 'check', note: 'Nothing has run yet.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("Hello, world!")
}
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("To: Mumbai")
	fmt.Println("From: Pune")
	fmt.Println("NexoraGuru Express")
}
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Print("Loading")
	fmt.Print("...")
	fmt.Println("done")
}
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("Pune")
	// fmt.Println("Lonavala")
	fmt.Println("Mumbai") // last stop
}
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("Change:", 100-30+20)
}
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("start")
	fmt.Prinltn("end")
}
`,
      line: 7,
      kind: 'compile',
      shows: './main.go:7:6: undefined: fmt.Prinltn',
      match: 'undefined: fmt.Prinltn',
      why: 'Every name is checked before the program starts, so even "start" is not printed. Spell it Println.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println("start")
	fmt.Println("end")
}
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("From: Pune)
}
`,
      line: 6,
      kind: 'compile',
      shows: './main.go:6:26: newline in string\n./main.go:6:26: syntax error: unexpected newline in argument list; possibly missing comma or )',
      match: 'newline in string',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println("From: Pune")
}
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("She said "go"")
}
`,
      line: 6,
      kind: 'compile',
      shows: './main.go:6:25: syntax error: unexpected keyword go in argument list; possibly missing comma or )',
      match: 'syntax error',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println("She said \"go\"")
}
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
package main

import "fmt"

func main()
{
	fmt.Println("Pune")
	fmt.Println("Mumbai")
}
`,
      line: [5, 6],
      kind: 'compile',
      shows: './main.go:6:1: syntax error: unexpected semicolon or newline before {',
      match: 'syntax error',
      why: 'Go ends the line for you after main(), so the { is left alone. Keep the { on the same line as func main().',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println("Pune")
	fmt.Println("Mumbai")
}
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
package main

import "fmt"

func main() {
	total := 70 + 90
	fmt.Println(totl)
}
`,
      line: 7,
      kind: 'compile',
      shows: './main.go:6:2: declared and not used: total\n./main.go:7:14: undefined: totl',
      match: 'undefined: totl',
      why: 'No name totl exists. The message gives the line, and often the name you meant. The name is total.',
      fix: prog`
package main

import "fmt"

func main() {
	total := 70 + 90
	fmt.Println(total)
}
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {',
      lines: [
        '\tfmt.Print("{{Total: |Total:\\n|Total:\\t}}")',
        '\tfmt.Println(92 + 85)',
        '\tfmt.Println("\\"pass\\"")',
      ],
      after: '}',
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      before: 'package main\n\nimport "fmt"\n',
      lines: [
        'func main() {',
        '\tfmt.Println("NexoraGuru Express")',
        '\tfmt.{{Println|println|Print}}("From: Pune")',
        '\tfmt.Println("To: Mumbai")',
        '}',
      ],
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("I can code")
	// your code here
}
`,
      idiom: 'One `fmt.Println` for each line of output.',
    },
    board: {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println() // your code here
}
`,
      idiom: 'For several lines at once, a text in back quotes keeps them as you typed them.',
    },
    'marks-table': {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("Name Marks")
	// your code here
}
`,
      idiom: 'A text in back quotes needs no backslash: write the quotes as they are.',
    },
    quiet: {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("Marks saved")
	fmt.Println("debug: step 2")
	fmt.Println("Goodbye")
}
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads paid, first and second.
	var paid, first, second int
	fmt.Scan(&paid, &first, &second)

	fmt.Println("Change:", paid-first+second)
}
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 0, explain: 'Every name is checked before the program starts, whether or not its line would run.' },
    'pf-anat-main': { answer: 0, explain: 'The program starts at main, wherever main is in the file.' },
    'pf-print-end': { code: 'fmt.Print("A")\nfmt.Println("B")\nfmt.Println("C")' },
    'pf-layout-inside': { code: 'fmt.Println("5 // 2")', options: ['5 // 2', '5', '2', 'Nothing: it is an error'], answer: 0, miss: ['', 'Nothing is cut off: the mark is inside the quotes.', 'Nothing is worked out: it is a text.', 'Any character may stand between quotes, this mark too.'], explain: 'Inside quotes, // is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: './main.go:17:9: syntax error' },
  },
}
export default pack
