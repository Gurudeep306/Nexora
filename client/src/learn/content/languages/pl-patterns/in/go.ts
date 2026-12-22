import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns, in Go. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-pat-rect': prog`
for r := 1; r <= rows; r++ { // @start,row
    for c := 1; c <= cols; c++ { // @again
        fmt.Print("*") // @cell
    }
    fmt.Println() // @line,done
}
`,
    'pl-pat-triangle': prog`
for r := 1; r <= n; r++ { // @start,row
    for c := 1; c <= r; c++ { // @again
        fmt.Print("*") // @cell
    }
    fmt.Println() // @line,done
}
`,
    'pl-pat-pyramid': prog`
for r := 1; r <= n; r++ { // @start,row
    for c := 1; c <= n-r; c++ {
        fmt.Print(" ") // @space
    }
    for c := 1; c <= 2*r-1; c++ {
        fmt.Print("*") // @star
    }
    fmt.Println() // @line,done
}
`,
    'pl-pat-numbers': prog`
for r := 1; r <= n; r++ { // @start,row
    for c := 1; c <= n; c++ {
        fmt.Printf("%4d", r*c) // @cell
    }
    fmt.Println() // @line,done
}
`,
    'pl-pat-frame': prog`
for r := 1; r <= n; r++ { // @start
    for c := 1; c <= n; c++ {
        if r == 1 || r == n ||   // @ask
        		c == 1 || c == n {
            fmt.Print("*") // @star
        } else {
            fmt.Print(" ") // @space
        }
    }
    fmt.Println() // @line,done
}
`,
  },
  syntax: {
    put: [['fmt.', 'the printing package'], ['Print', 'Print without ln: stay on this line'], '(', ['"*"', 'what to print'], ')'],
    upto: ['for ', ['c := 1', 'the column, starting at 1'], '; ', ['c <= r', 'the last column is the row number'], '; ', ['c++', 'the next column'], ' {'],
    spaces: ['for ', ['c := 1', 'the column, starting at 1'], '; ', ['c <= n-r', 'fewer spaces on every row'], '; ', ['c++', 'the next column'], ' {'],
    width: ['fmt.', ['Printf', 'print with a pattern'], '("', ['%4d', 'a whole number, in 4 places'], '", ', ['r*c', 'row times column'], ')'],
    edges: [['r == 1', 'the top row'], ' ', ['||', 'one yes is enough'], ' ', ['r == n', 'the bottom row'], ' || ', ['c == 1', 'the left column'], ' || ', ['c == n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for r := 1; r <= 3; r++ {
    for c := 1; c <= 5; c++ {
        fmt.Print("*")
    }
    fmt.Println()
}`,
      rows: {
        stay: { code: 'fmt.Print("*")', look: 'fmt.Print("*")' },
        end: { code: 'fmt.Println()', look: 'fmt.Println()' },
      },
    },
    upto: {
      code: prog`
for r := 1; r <= n; r++ {
    for c := 1; c <= r; c++ {
        fmt.Print("*")
    }
    fmt.Println()
}`,
      rows: {
        last: { code: 'c <= r', look: 'c <= r' },
      },
    },
    repeat: {
      code: 'fmt.Println(strings.Repeat(" ", n-r) + strings.Repeat("*", r))',
      rows: {
        many: { code: 'strings.Repeat("*", r)', look: 'strings.Repeat', note: 'Needs import "strings".' },
      },
    },
    width: {
      code: prog`
for r := 1; r <= n; r++ {
    for c := 1; c <= n; c++ {
        fmt.Printf("%4d", r*c)
    }
    fmt.Println()
}`,
      rows: {
        four: { code: '%4d', look: '%4d' },
      },
    },
    edges: {
      code: prog`
if r == 1 || r == n || c == 1 || c == n {
    fmt.Print("*")
} else {
    fmt.Print(" ")
}`,
      rows: {
        any: { code: 'r == 1 || r == n', look: '== ||' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
package main

import "fmt"

func main() {
	for r := 1; r <= 2; r++ {
		for c := 1; c <= 4; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
package main

import "fmt"

func main() {
	for r := 1; r <= 3; r++ {
		for c := r; c <= 3; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
package main

import "fmt"

func main() {
	n := 3
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
package main

import "fmt"

func main() {
	for r := 1; r <= 3; r++ {
		for c := 1; c <= r; c++ {
			fmt.Print(c)
		}
		fmt.Println()
	}
}
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
package main

import "fmt"

func main() {
	n := 4
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if r == 1 || r == n || c == 1 || c == n {
				fmt.Print("*")
			} else {
				fmt.Print(" ")
			}
		}
		fmt.Println()
	}
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  breaks: {
    newline: {
      kind: 'wrong',
      line: 9,
      code: prog`
package main

import "fmt"

func main() {
	for r := 1; r <= 2; r++ {
		for c := 1; c <= 3; c++ {
			fmt.Print("*")
			fmt.Println()
		}
	}
}
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
package main

import "fmt"

func main() {
	for r := 1; r <= 2; r++ {
		for c := 1; c <= 3; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [6, 7],
      code: prog`
package main

import "fmt"

func main() {
	for r := 0; r < 3; r++ {
		for c := 0; c < r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
package main

import "fmt"

func main() {
	for r := 1; r <= 3; r++ {
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 8,
      code: prog`
package main

import "fmt"

func main() {
	n := 3
	for r := 1; r <= n; r++ {
		for c := 1; c <= r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
package main

import "fmt"

func main() {
	n := 3
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 8,
      code: prog`
package main

import "fmt"

func main() {
	for r := 3; r <= 4; r++ {
		for c := 1; c <= 4; c++ {
			fmt.Printf("%d ", r*c)
		}
		fmt.Println()
	}
}
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
package main

import "fmt"

func main() {
	for r := 3; r <= 4; r++ {
		for c := 1; c <= 4; c++ {
			fmt.Printf("%4d", r*c)
		}
		fmt.Println()
	}
}
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 9,
      code: prog`
package main

import "fmt"

func main() {
	n := 4
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if (r == 1 || r == n) && (c == 1 || c == n) {
				fmt.Print("*")
			} else {
				fmt.Print(" ")
			}
		}
		fmt.Println()
	}
}
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
package main

import "fmt"

func main() {
	n := 4
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if r == 1 || r == n || c == 1 || c == n {
				fmt.Print("*")
			} else {
				fmt.Print(" ")
			}
		}
		fmt.Println()
	}
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)`,
      lines: [
        '\tfor r := 1; r <= n; r++ {',
        '\t\tfor c := 1; c <= {{r|n}}; c++ {',
        '\t\t\tfmt.Print("*")',
        '\t\t}',
        '\t\tfmt.Println()',
      ],
      after: prog`
	}
}
`,
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)`,
      lines: [
        '\tk := 1',
        '\tfor r := 1; r <= n; r++ {',
        '\t\tfor c := 1; c <= {{r|n}}; c++ {',
        '\t\t\tfmt.Printf("%4d", k)',
        '\t\t\tk = k + 1',
        '\t\t}',
        '\t\tfmt.Println()',
      ],
      after: prog`
	}
}
`,
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
package main

import "fmt"

func main() {
	var rows, cols int
	fmt.Scan(&rows, &cols)
	for r := 1; r <= rows; r++ {
		fmt.Print("*") // one star is not a row
		fmt.Println()
	}
}
`,
      idiom: 'The library can repeat text, so the inner loop becomes `strings.Repeat("*", cols)`.',
    },
    down: {
      starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      idiom: 'Or let the rows count down: `for r := n; r >= 1; r--`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n-r; c++ {
			fmt.Print(" ")
		}
		for c := 1; c <= r; c++ {
			fmt.Print("*")
		}
		fmt.Println()
	}
}
`,
      idiom: 'Each part in one go: `strings.Repeat(" ", n-r)`, then `strings.Repeat("*", 2*r-1)`.',
    },
    table: {
      starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			fmt.Printf("%4d", c)
		}
		fmt.Println()
	}
}
`,
      idiom: '`%4d` puts the number to the right of its 4 places, `%-4d` to the left.',
    },
    frame: {
      starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	for r := 1; r <= n; r++ {
		for c := 1; c <= n; c++ {
			if r == 1 || r == n {
				fmt.Print("*")
			} else {
				fmt.Print(" ")
			}
		}
		fmt.Println()
	}
}
`,
      idiom: 'Give the question a name: `edge := r == 1 || r == n || c == 1 || c == n`. Then the `if` reads by itself.',
    },
  },
}
export default pack
