import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Characters and strings in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-text-codes': prog`
word := "{=word}"   // @start,read
fmt.Println(word[0])   // @print
`,
    'pl-text-utf8': prog`
s := "aéन🙂"   // @start,char
fmt.Println(len(s))   // @count
`,
    'pl-text-escape': prog`
s := "a\t\"b"   // @start,plain,pair
fmt.Println(s)   // @print
`,
    'pl-text-join': prog`
name := "Asha"   // @start
score := 92   // @number
line := name + ": " +   // @convert,join
  strconv.Itoa(score)   // @convert,join
fmt.Println(line)   // @print
`,
    'pl-text-change': prog`
s := "cat"   // @start
t := "b" + s[1:]   // @change
fmt.Println(s, t)   // @print
`,
  },
  syntax: {
    bytes: [
      ['len', 'len counts bytes already: 18'],
      '(',
      ['s', 'the text नमस्ते'],
      ')',
    ],
    code: [
      ['\'A\'', 'one character, in single quotes: already a number, 65'],
    ],
    length: [
      ['len', 'counts bytes, not letters: 18'],
      '(',
      ['"नमस्ते"', 'a text in UTF-8'],
      ')',
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      'fmt.Sprintf("',
      ['%s', 'a gap for text'],
      ': ',
      ['%d', 'a gap for a whole number'],
      '", ',
      ['name, score', 'what goes in, in order'],
      ')',
    ],
    equal: [
      ['a', 'one text'],
      ' ',
      ['==', 'same letters?'],
      ' ',
      ['b', 'the other text'],
    ],
  },
  bridge: {
    characters: {
      code: '\'A\'\nstring(rune(\'A\' + 1))',
      rows: {
        type: { code: 'rune', look: 'rune', note: 'Any character. A byte is one byte of text.' },
        quote: { code: '\'A\'', look: '\'A\'', note: 'Double quotes make a text, even with one letter.' },
        code: { code: '\'A\'', look: '\'A\'' },
        next: { code: 'string(rune(\'A\' + 1))', look: 'string(rune())' },
      },
    },
    lengths: {
      code: 'len(s)',
      rows: {
        length: { code: 'len(s)', look: 'len(s)', means: 'bytes', note: 'Counts bytes.' },
        chars: { code: 'utf8.RuneCountInString(s)', look: 'RuneCountInString', note: 'Needs import "unicode/utf8".' },
        bytes: { code: 'len(s)', look: 'len(s)' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"\n`C:\\docs`',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { code: '`C:\\docs`', look: '`…`' },
        many: { code: '`one\ntwo`', look: '`…`' },
      },
    },
    joining: {
      code: 'a + b\nstrconv.Itoa(n)',
      rows: {
        join: { code: 'a + b', look: 'a + b' },
        number: { code: 'strconv.Itoa(n)', look: 'Itoa', note: 'string(n) would give the character with that code.' },
        template: { code: 'fmt.Sprintf("%s: %d", name, n)', look: '%s' },
      },
    },
    changing: {
      code: 'a == b\nt := "b" + s[1:]',
      rows: {
        same: { code: 'a == b', look: '==' },
        order: { code: 'a < b', look: '<' },
        change: { code: 't := "b" + s[1:]', look: '"b" + …', means: 'new', note: 'Makes a new text.' },
        upper: { code: 'strings.ToUpper(s)', look: 'ToUpper' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(string(rune('A' + 2)))
}
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
package main

import "fmt"

func main() {
	s := "नमस्ते"
	fmt.Println(len(s))
}
`,
      out: '18\n',
      ask: { options: ['6', '4', '18', '1'], answer: 2, miss: ['That is the number of characters. Your language counts bytes here.', 'You see four shapes, but the computer stores more than that.', '', 'It is one word, but the question is its length.'], why: 'Your language counts bytes here, and each of the 6 characters takes 3 bytes.' },
    },
    'count-escape': {
      code: prog`
package main

import "fmt"

func main() {
	s := "a\tb"
	fmt.Println(len(s))
}
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
package main

import "fmt"

func main() {
	a := "1"
	b := "2"
	fmt.Println(a + b)
}
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
package main

import "fmt"

func main() {
	a := "Zebra"
	b := "apple"
	fmt.Println(a < b)
}
`,
      out: 'true\n',
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println('A' + 1)
}
`,
      line: 6,
      kind: 'wrong',
      shows: '66\n',
      why: 'A character plus a number is a number, 66. Turn it back into text.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println(string(rune('A' + 1)))
}
`,
      out: 'B\n',
    },
    face: {
      code: prog`
package main

import "fmt"

func main() {
	s := "🙂"
	fmt.Println(len(s))
}
`,
      line: 7,
      kind: 'wrong',
      shows: '4\n',
      why: 'len counts bytes, and an emoji takes 4. RuneCountInString counts characters.',
      fix: prog`
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "🙂"
	fmt.Println(utf8.RuneCountInString(s))
}
`,
      out: '1\n',
    },
    path: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("D:\notes")
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
package main

import "fmt"

func main() {
	fmt.Println("D:\\notes")
}
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
package main

import "fmt"

func main() {
	total := 3 + 4
	fmt.Println("Total: " + total)
}
`,
      line: 7,
      kind: 'compile',
      shows: './main.go:7:14: invalid operation: "Total: " + total (mismatched types untyped string and int)',
      match: 'mismatched types',
      why: '+ won\'t join a text and a number. Println takes both, and puts a space between them.',
      fix: prog`
package main

import "fmt"

func main() {
	total := 3 + 4
	fmt.Println("Total:", total)
}
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
package main

import "fmt"

func main() {
	s := "cat"
	s[0] = 'b'
	fmt.Println(s)
}
`,
      line: 7,
      kind: 'compile',
      shows: './main.go:7:2: cannot assign to s[0] (neither addressable nor a map index expression)',
      match: 'cannot assign to s[0]',
      why: 'A Go text never changes. Make a new one, and store it in s.',
      fix: prog`
package main

import "fmt"

func main() {
	s := "cat"
	s = "b" + s[1:]
	fmt.Println(s)
}
`,
      out: 'bat\n',
    },
  },
  arrange: {
    'three-on': {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {',
      lines: [
        '\tcode := \'a\'',
        '\tcode = code + {{3|2|4}}',
        '\tfmt.Println(string(code))',
      ],
      after: '}',
      out: 'd\n',
    },
    build: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tline := "Asha"',
      lines: [
        '\tline += {{": "|" : "|":"}}',
        '\tline += "92"',
        '\tfmt.Println(line)',
      ],
      after: '}',
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads d.
	var word string
	fmt.Scan(&word)
	d := word[0]

	fmt.Println(d * 2)
}
`,
      idiom: '`d - \'0\'` for one digit; `strconv.Atoi` for a whole text.',
    },
    room: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	left := 20
	fmt.Println(s, left)
}
`,
      idiom: '`len(s)` counts bytes, so this is all there is to it.',
    },
    quoted: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads name.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()

	fmt.Println(name)
}
`,
      idiom: '`%q` puts quotes around a text; `filepath.Join` puts the right sign in a path.',
    },
    report: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads name, right and total.
	var name string
	var right, total int
	fmt.Scan(&name, &right, &total)

	fmt.Printf("%s\n", name)
}
`,
      idiom: '`Printf` with `%v` prints any kind of value.',
    },
    hat: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	fmt.Println(s)
}
`,
      idiom: '`s[1:]` skips a byte. For letters outside English, use `[]rune(s)`.',
    },
  },
  questions: {
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
