import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-file-write': prog`
// list.txt holds old text       // @start
f, err := os.Create("list.txt")  // @open
if err != nil {
	return err
}
for _, word := range words {
	fmt.Fprintln(f, word)        // @put
}
f.Close()                        // @close
// the end                       // @done`,
    'pl-file-lines': prog`
total := 0                       // @start
sc := bufio.NewScanner(f)
for sc.Scan() {                  // @end
	total += number(sc.Text())   // @read
}
fmt.Println(total)               // @done`,
    'pl-file-close': prog`
f, err := os.Open(name)
defer f.Close()                  // @open,close
for sc.Scan() {
	err = check(sc.Text())       // @read
	if err != nil {
		return err               // @fail
	}
}

// in the caller
fmt.Println("all read")          // @done
// or, if err != nil
fmt.Println("bad line")          // @tell`,
    'pl-file-missing': prog`
best := "0"                      // @start
data, err := os.ReadFile(name)   // @look
if err == nil {
	best = string(data)          // @found
} else {                         // @fail
	best = "0"                   // @plan
}
fmt.Println(best)                // @done`,
  },
  syntax: {
    write: [
      'f, err := ',
      ['os.Create', 'for writing: starts from empty'],
      '("list.txt")\nif ',
      ['err != nil', 'it could not be opened'],
      ' {\n\treturn err\n}\n',
      ['fmt.Fprintln(f,', 'Println, but into the file'],
      ' "tea")\n',
      ['f.Close()', 'gives the file back'],
    ],
    lines: [
      'sc := ',
      ['bufio.NewScanner(f)', 'reads f line by line'],
      '\nfor ',
      ['sc.Scan()', 'on to the next line; false at the end'],
      ' {\n\tfmt.Println(',
      ['sc.Text()', 'the line as text, without its newline'],
      ')\n}',
    ],
    close: [
      'f, err := os.Open("marks.txt")\nif err != nil {\n\treturn err\n}\n',
      ['defer', 'do this when the function is left'],
      ' ',
      ['f.Close()', 'on every way out, errors too'],
      '\n',
      ['return work(f)', 'may fail; the file is closed anyway'],
    ],
    missing: [
      'data, err := os.ReadFile("best.txt")\nif ',
      ['errors.Is(', 'asks which error it is'],
      'err, ',
      ['fs.ErrNotExist', 'the one for: no such file'],
      ') {\n\t',
      ['data = []byte("0")', 'the plan for the first run'],
      '\n} else if err != nil {\n\t',
      ['return err', 'any other reason is passed on'],
      '\n}',
    ],
  },
  bridge: {
    write: {
      code: prog`
f, err := os.Create("list.txt")
if err != nil {
	return err
}
fmt.Fprintln(f, "tea")`,
      rows: {
        write: { code: 'os.Create("list.txt")', look: 'Create', note: 'Small files: `os.WriteFile(name, data, 0o644)`.' },
        add: { code: 'os.OpenFile(name, os.O_APPEND|…)', look: 'append' },
        all: { code: 'os.ReadFile("list.txt")', look: 'read in one call' },
      },
    },
    lines: {
      code: prog`
sc := bufio.NewScanner(f)
for sc.Scan() {
	fmt.Println(sc.Text())
}`,
      rows: {
        loop: { code: 'for sc.Scan() {', look: 'while read' },
        mark: { code: 'cut off by the Scanner', look: 'cut off' },
        stop: { code: 'Scan() is false', look: 'false' },
      },
    },
    close: {
      code: prog`
f, err := os.Open("list.txt")
if err != nil {
	return err
}
defer f.Close()
use(f)`,
      rows: {
        how: { code: 'defer f.Close()', look: 'defer' },
        when: { code: 'when the function is left', look: 'function', means: 'not the block' },
        forget: { code: 'too many open files', look: 'too many open files' },
      },
    },
    missing: {
      code: prog`
_, err := os.ReadFile("best.txt")
if err != nil {
	fmt.Println("no such file")
}`,
      rows: {
        says: { code: 'err is not nil', look: 'value, err' },
        only: { code: 'errors.Is(err, fs.ErrNotExist)', look: 'by its kind' },
        ask: { code: 'os.Stat("best.txt")', look: 'Stat', note: 'It hands back an error if the file is not there.' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
package main

import (
	"fmt"
	"os"
)

func save(name, text string) {
	f, err := os.Create(name)
	if err != nil {
		panic(err)
	}
	fmt.Fprint(f, text)
	f.Close()
}

func main() {
	save("list.txt", "tea\nmilk\n")
	save("list.txt", "rice\n")

	data, err := os.ReadFile("list.txt")
	if err != nil {
		panic(err)
	}
	fmt.Print(string(data))
}
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	os.WriteFile("list.txt", []byte("tea\n\nmilk\n"), 0o644)

	f, err := os.Open("list.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()

	count := 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		count++
		fmt.Println(count, sc.Text())
	}
	fmt.Println(count, "lines")
}
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
)

func closeFile(f *os.File) {
	f.Close()
	fmt.Println("closed")
}

func readMarks() error {
	f, err := os.Open("marks.txt")
	if err != nil {
		return err
	}
	defer closeFile(f)

	sc := bufio.NewScanner(f)
	for sc.Scan() {
		n, err := strconv.Atoi(sc.Text())
		if err != nil {
			return err
		}
		fmt.Println(n)
	}
	return nil
}

func main() {
	os.WriteFile("marks.txt", []byte("80\nx\n"), 0o644)
	if err := readMarks(); err != nil {
		fmt.Println("bad line")
	}
}
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
package main

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
	"strconv"
)

func visit() {
	n := 0
	data, err := os.ReadFile("visits.txt")
	if err == nil {
		n, _ = strconv.Atoi(string(data))
	} else if !errors.Is(err, fs.ErrNotExist) {
		panic(err) // some other trouble
	}
	n++
	os.WriteFile("visits.txt", []byte(strconv.Itoa(n)), 0o644)
	fmt.Println("visit", n)
}

func main() {
	os.Remove("visits.txt") // so that this is the first run
	visit()
	visit()
}
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.Create("list.txt")
	fmt.Fprintln(f, "tea")
	f.Close()

	f, _ = os.Create("list.txt")
	fmt.Fprintln(f, "milk")
	f.Close()

	data, _ := os.ReadFile("list.txt")
	fmt.Print(string(data))
}
`,
      kind: 'wrong',
      line: 13,
      shows: 'milk\n',
      why: 'The second `os.Create` empties the file again, and tea is gone. To add at the end, open it with `os.O_APPEND`.',
      fix: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.Create("list.txt")
	fmt.Fprintln(f, "tea")
	f.Close()

	f, _ = os.OpenFile("list.txt", os.O_APPEND|os.O_WRONLY, 0o644)
	fmt.Fprintln(f, "milk")
	f.Close()

	data, _ := os.ReadFile("list.txt")
	fmt.Print(string(data))
}
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	os.WriteFile("list.txt", []byte("tea\nmilk\ntea\n"), 0o644)
	f, _ := os.Open("list.txt")
	defer f.Close()

	lines, tea := 0, 0
	r := bufio.NewReader(f)
	for {
		line, err := r.ReadString('\n')
		if err != nil {
			break
		}
		lines++
		if line == "tea" {
			tea++
		}
	}
	fmt.Printf("%d lines, %d tea\n", lines, tea)
}
`,
      kind: 'wrong',
      line: [22, 17],
      shows: '3 lines, 0 tea\n',
      why: '`ReadString` hands back the line with its newline: `"tea\\n"`, and that is not equal to `"tea"`. A Scanner cuts it off.',
      fix: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	os.WriteFile("list.txt", []byte("tea\nmilk\ntea\n"), 0o644)
	f, _ := os.Open("list.txt")
	defer f.Close()

	lines, tea := 0, 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		lines++
		if sc.Text() == "tea" {
			tea++
		}
	}
	fmt.Printf("%d lines, %d tea\n", lines, tea)
}
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
package main

import (
	"bufio"
	"bytes"
	"fmt"
	"os"
)

func main() {
	f, _ := os.Create("list.txt")
	w := bufio.NewWriter(f)
	fmt.Fprintln(w, "tea")
	fmt.Fprintln(w, "milk")
	f.Close()

	data, _ := os.ReadFile("list.txt")
	fmt.Println(bytes.Count(data, []byte("\n")), "lines")
}
`,
      kind: 'wrong',
      line: [15, 14, 12],
      shows: '0 lines\n',
      why: 'w collects the text, and nobody told it to send it. `f.Close()` knows nothing of w, so call `w.Flush()` first.',
      fix: prog`
package main

import (
	"bufio"
	"bytes"
	"fmt"
	"os"
)

func main() {
	f, _ := os.Create("list.txt")
	w := bufio.NewWriter(f)
	fmt.Fprintln(w, "tea")
	fmt.Fprintln(w, "milk")
	w.Flush()
	f.Close()

	data, _ := os.ReadFile("list.txt")
	fmt.Println(bytes.Count(data, []byte("\n")), "lines")
}
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	data, _ := os.ReadFile("best.txt")
	fmt.Println("best:", string(data))
}
`,
      kind: 'wrong',
      line: 9,
      shows: 'best: \n',
      why: 'There is no such file, and `_` threw that news away. data is empty, and nobody was told.',
      fix: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	data, err := os.ReadFile("best.txt")
	if err != nil {
		data = []byte("0")
	}
	fmt.Println("best:", string(data))
}
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	os.WriteFile("list.txt", []byte("old\n"), 0o644)
	const add = os.O_APPEND | os.O_WRONLY
	const fresh = os.O_TRUNC | os.O_WRONLY
`,
      lines: [
        '\tf, _ := os.OpenFile("list.txt", {{fresh|add}}, 0o644)',
        '\tfmt.Fprintln(f, "tea")',
        '\tf.Close()',
        '\tf, _ = os.OpenFile("list.txt", {{add|fresh}}, 0o644)',
        '\tfmt.Fprintln(f, "milk")',
        '\tf.Close()',
      ],
      after: prog`

	data, _ := os.ReadFile("list.txt")
	fmt.Print(string(data))
}
`,
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
package main

import (
	"fmt"
	"os"
)

func closeFile(f *os.File) {
	f.Close()
	fmt.Println("closed")
}

func show() {
	n := 0
`,
      lines: [
        '\tf, _ := os.Open("mark.txt")',
        '\t{{defer closeFile(f)|closeFile(f)}}',
        '\t_, err := fmt.Fscan(f, &n)',
        '\tif err {{!= nil|== nil}} {',
        '\t\tfmt.Println("no number")',
        '\t\treturn',
        '\t}',
        '\tfmt.Println(n)',
      ],
      free: [[1, 2]],
      after: prog`
}

func main() {
	for _, text := range []string{"7", "x"} {
		os.WriteFile("mark.txt", []byte(text), 0o644)
		show()
	}
}
`,
      out: '7\nclosed\nno number\nclosed\n',
    },
  },
  makes: {
    save: {
      idiom: '`strings.Join(words, "\\n")` and `os.WriteFile` do it in two calls.',
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	var count int
	fmt.Scan(&count)

	f, err := os.Create("list.txt")
	if err != nil {
		panic(err)
	}
	for i := 0; i < count; i++ {
		var word string
		fmt.Scan(&word)
		// write the word, on a line of its own
	}
	f.Close()

	f, err = os.Open("list.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for number := 1; sc.Scan(); number++ {
		fmt.Println(number, sc.Text())
	}
}
`,
    },
    total: {
      idiom: '`strings.Fields(line)` gives the parts, and none for an empty line.',
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
)

func main() {
	text, _ := io.ReadAll(os.Stdin)
	os.WriteFile("prices.txt", text, 0o644)

	f, err := os.Open("prices.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()

	items, total := 0, 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		line := sc.Text()
		// an empty line, or an item such as "tea 20";
		// fmt.Sscan(line, &name, &price) takes it apart
		items += len(line)
	}
	fmt.Println(items, total)
}
`,
    },
    sum: {
      idiom: '`defer` stands right under the open, so nobody can forget it.',
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"strconv"
)

func closeFile(f *os.File) {
	f.Close()
	fmt.Println("closed")
}

func totalOf(f *os.File) (int, error) {
	total := 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		n, err := strconv.Atoi(sc.Text())
		if err != nil {
			return 0, err
		}
		total += n
	}
	return total, nil
}

func main() {
	text, _ := io.ReadAll(os.Stdin)
	os.WriteFile("marks.txt", text, 0o644)

	f, err := os.Open("marks.txt")
	if err != nil {
		panic(err)
	}
	total, err := totalOf(f)
	if err != nil {
		fmt.Println("bad line")
		return // what about f?
	}
	fmt.Println(total)
	closeFile(f)
}
`,
    },
    best: {
      idiom: '`os.WriteFile` replaces the whole file in one call.',
      starter: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	var old string // "none", or what best.txt holds
	var score int
	fmt.Scan(&old, &score)
	if old == "none" {
		os.Remove("best.txt")
	} else {
		os.WriteFile("best.txt", []byte(old+"\n"), 0o644)
	}

	// read best.txt if it exists, and save score if it is better

	data, err := os.ReadFile("best.txt")
	if err != nil {
		data = []byte("no file\n")
	}
	fmt.Print(string(data))
}
`,
    },
  },
}
export default pack
