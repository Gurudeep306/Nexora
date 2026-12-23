import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Reading input and printing output in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-io-streams': prog`
in := bufio.NewScanner(os.Stdin)   // @start
in.Scan()   // @read
name := in.Text()   // @read
fmt.Printf("Hello, %s!\n", name)   // @write
`,
    'pl-io-lines': prog`
in := bufio.NewScanner(os.Stdin)   // @start
in.Scan()   // @first
a := in.Text()   // @first
in.Scan()   // @second
b := in.Text()   // @second
fmt.Printf("%s %s\n", b, a)   // @print
`,
    'pl-io-numbers': prog`
var a, b int   // @start
fmt.Scan(&a)   // @a
fmt.Scan(&b)   // @b
fmt.Println(a + b)   // @print
`,
    'pl-io-width': prog`
fmt.Printf("%4d\n", 7)   // @start,one
fmt.Printf("%4d\n", 42)   // @two
fmt.Printf("%4d\n", 365)   // @three,done
`,
    'pl-io-buffer': prog`
fmt.Println(1)   // @slow1
fmt.Println(2)   // @slow2
fmt.Println(3)   // @slow3
fmt.Fprintln(out, 1)   // @fill1
fmt.Fprintln(out, 2)   // @fill2
fmt.Fprintln(out, 3)   // @fill3
out.Flush()   // @flush
`,
  },
  syntax: {
    'read-two': [
      'fmt.',
      ['Scan', 'reads as many as you name'],
      '(',
      ['&a', 'the first number goes into a'],
      ', ',
      ['&b', 'the next one goes into b'],
      ')',
    ],
    'read-line': [
      ['bufio.NewScanner', 'a helper that reads line by line'],
      '(',
      ['os.Stdin', 'from the input'],
      ')\n',
      ['in.Scan()', 'reads the next line'],
      '\n',
      ['in.Text()', 'gives it to you'],
    ],
    trim: [
      'strings.',
      ['TrimSpace', 'spaces and line ends at both ends go away'],
      '(',
      ['s', 'the text itself stays as it is'],
      ')',
    ],
    'read-int': [
      'fmt.',
      ['Scan', 'skips spaces, then reads'],
      '(',
      ['&n', '& says where n lives, so Scan can fill it'],
      ')',
    ],
    width: [
      'fmt.Printf("',
      ['%', 'a gap'],
      ['4', 'at least 4 places wide'],
      ['d', 'for a whole number'],
      '\\n", ',
      ['n', 'pushed to the right end'],
      ')',
    ],
    fast: [
      'out := ',
      ['bufio.NewWriter', 'collects what you print'],
      '(os.Stdout)\nfmt.',
      ['Fprintln', 'prints into out'],
      '(out, n)\n',
      ['out.Flush()', 'hands it all over at the end'],
    ],
  },
  bridge: {
    streams: {
      code: 'in.Scan(); in.Text()\nfmt.Println("hi")\nfmt.Fprintln(os.Stderr, "note")',
      rows: {
        line: { code: 'in.Scan(); in.Text()', look: 'in.Scan', note: 'in is a bufio.Scanner.' },
        out: { code: 'fmt.Println("hi")', look: 'fmt.Println' },
        err: { code: 'fmt.Fprintln(os.Stderr, "note")', look: 'os.Stderr' },
      },
    },
    lines: {
      code: 'in.Scan(); in.Text()',
      rows: {
        kept: { code: 'in.Text()', look: 'in.Text()', means: 'gone', note: 'The line end is gone.' },
        trim: { code: 'strings.TrimSpace(s)', look: 'TrimSpace' },
        end: { code: 'in.Scan()', look: 'in.Scan()', note: 'Gives false when no line is left.' },
      },
    },
    numbers: {
      code: 'fmt.Scan(&a, &b)',
      rows: {
        one: { code: 'fmt.Scan(&n)', look: 'fmt.Scan' },
        two: { code: 'fmt.Scan(&a, &b)', look: 'fmt.Scan' },
        bad: { code: 'err', look: 'err', note: 'Scan also returns an error.' },
        then: { none: true, instead: 'No trap if you read whole lines with one Scanner.' },
      },
    },
    printing: {
      code: 'fmt.Print(n)\nfmt.Println(a, b)\nfmt.Printf("%4d\\n", n)',
      rows: {
        stay: { code: 'fmt.Print(n)', look: 'fmt.Print' },
        between: { code: 'fmt.Println(a, b)', look: 'fmt.Println(a, b)', means: 'auto', note: 'The space comes by itself.' },
        width: { code: 'fmt.Printf("%4d\\n", n)', look: '%4d' },
      },
    },
    fast: {
      code: 'fmt.Fprintln(out, 1)\nout.Flush()',
      rows: {
        read: { code: 'bufio.NewReader(os.Stdin)', look: 'bufio.NewReader', note: 'Then fmt.Fscan reads from it.' },
        write: { code: 'bufio.NewWriter(os.Stdout)', look: 'bufio.NewWriter' },
        now: { code: 'out.Flush()', look: 'Flush' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()
	fmt.Printf("Hello, %s!\n", name)
}
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	a := in.Text()
	in.Scan()
	b := in.Text()
	fmt.Printf("%s %s\n", b, a)
}
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	fmt.Println(a + b)
}
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Printf("[%4d]\n", 42)
}
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout)
	var a, b int64
	fmt.Fscan(in, &a, &b)
	fmt.Fprintln(out, a*b)
	out.Flush()
}
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	fmt.Println("Your name?")
	in.Scan()
	name := in.Text()
	fmt.Printf("Hello, %s!\n", name)
}
`,
      line: 11,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()
	fmt.Printf("Hello, %s!\n", name)
}
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
package main

import "fmt"

func main() {
	var name string
	fmt.Scan(&name)
	fmt.Printf("Hello, %s!\n", name)
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: 'Hello, Asha!\n',
      why: 'Scan reads one word and stops at the space. A Scanner from bufio reads the whole line.',
      fix: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()
	fmt.Printf("Hello, %s!\n", name)
}
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
package main

import "fmt"

func main() {
	var a, b string
	fmt.Scan(&a, &b)
	fmt.Println(a + b)
}
`,
      line: 6,
      kind: 'wrong',
      shows: '45\n',
      why: 'a and b are texts, so + puts them side by side. Make them int, and Scan reads numbers.',
      fix: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	fmt.Println(a + b)
}
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
package main

import "fmt"

func main() {
	a := 3
	b := 4
	fmt.Println(a, " ", b)
}
`,
      line: 8,
      kind: 'wrong',
      shows: '3   4\n',
      why: 'A comma already prints a space, and you sent one more in between. That makes three.',
      fix: prog`
package main

import "fmt"

func main() {
	a := 3
	b := 4
	fmt.Println(a, b)
}
`,
      out: '3 4\n',
    },
    flush: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout)
	var a, b int64
	fmt.Fscan(in, &a, &b)
	fmt.Fprintln(out, a*b)
}
`,
      line: 14,
      missing: true,
      kind: 'wrong',
      shows: '',
      why: 'The answer was collected and never handed over. Flush once, at the very end.',
      fix: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout)
	var a, b int64
	fmt.Fscan(in, &a, &b)
	fmt.Fprintln(out, a*b)
	out.Flush()
}
`,
      out: '35\n',
    },
  },
  arrange: {
    multiply: {
      before: 'package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n)\n\nfunc main() {\n\tin := bufio.NewReader(os.Stdin)\n\tout := bufio.NewWriter(os.Stdout)\n\tvar a, b int64',
      lines: [
        '\tfmt.Fscan(in, &a, &b)',
        '\tfmt.Fprintln(out, a{{*|+|-}}b)',
        '\tout.Flush()',
      ],
      after: '}',
      out: '42\n',
    },
    double: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tn := 0',
      lines: [
        '\tfmt.Scan(&n)',
        '\tn = n * {{2|1|3}}',
        '\tfmt.Println(n)',
      ],
      after: '}',
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	city := in.Text()
	fmt.Printf("%s\n", city)
}
`,
      idiom: '`bufio.Scanner` reads line by line and drops the line end for you.',
    },
    surname: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	first := in.Text()
	in.Scan()
	last := in.Text()
	fmt.Printf("%s %s\n", first, last)
}
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
package main

import "fmt"

func main() {
	width := 3
	height := 4
	fmt.Println(width * height)
}
`,
      idiom: '`fmt.Scan` skips spaces and line ends by itself.',
    },
    column: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads a, b and c.
	var a, b, c int
	fmt.Scan(&a, &b, &c)

	fmt.Println(a)
	fmt.Println(b)
	fmt.Println(c)
}
`,
      idiom: 'For whole tables, the `text/tabwriter` package finds the widths by itself.',
    },
    three: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	var a, b, c int64
	fmt.Fscan(in, &a, &b, &c)
	// print the sum through a bufio.Writer, and hand it over
}
`,
      idiom: '`defer out.Flush()` right under the line that makes `out`: then nobody forgets it.',
    },
  },
  questions: {
  },
}
export default pack
