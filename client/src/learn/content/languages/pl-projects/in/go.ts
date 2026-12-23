import type { LangPack } from '../../pack'
import { prog } from '../../prog'
import done from '../solutions/go'

/* The three projects in Go. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-proj-ledger': prog`
kept := []int{}            // @start
for _, n := range numbers {
  if n == 0 {
    if len(kept) > 0 {
      kept = kept[:len(kept)-1] // @undo
    }
  } else if n < 1 {
    fmt.Println("refused") // @refuse
  } else {
    kept = append(kept, n) // @keep
  }
}
fmt.Println(total(kept))   // @total
`,
    'pl-proj-report': prog`
sums := map[string]int{}   // @start
for _, e := range expenses {
  if sums[e.name] == 0 {
    order = append(order,
      e.name)
  }
  sums[e.name] += e.n      // @add
}

sort.SliceStable(order,    // @sort
  func(i, j int) bool {    // @sort
    return sums[order[i]] > // @sort
      sums[order[j]]       // @sort
  })                       // @sort
for _, name := range order {
  fmt.Println(             // @print
    name, sums[name])      // @print
}
`,
    'pl-proj-clean': prog`
func clean(w string) string {
  return strings.Map(onlySmall,
    strings.ToLower(w))
}

different := map[string]bool{}
pieces := strings.Fields(text) // @split
for _, piece := range pieces {
  word := clean(piece)
  if word == "" {
    continue               // @empty
  }
  different[word] = true   // @new,old
}
fmt.Println(len(different)) // @print
`,
    'pl-proj-index': prog`
counts := map[string]int{}     // @start
foundOn := map[string][]int{}  // @start
for in.Scan() {
  line++
  for _, w := range words(in) {
    counts[w]++                // @count
    on := foundOn[w]
    n := len(on)
    if n == 0 || on[n-1] != line {
      foundOn[w] =
        append(on, line)       // @line
    }
  }
}
top := mostUsed(counts)        // @done
print(top[0], foundOn[top[0]]) // @print
`,
    'pl-proj-walk': prog`
r, c := 0, 0                // @start
for _, m := range "{=moves}" {
  down := steps[m][0]
  right := steps[m][1]
  if !canEnter(r+down, c+right) { // @stay
    continue                // @stay
  }
  r += down                 // @go,coin
  c += right                // @go,coin
  if grid[r][c] == 'o' {
    coins++                 // @coin
    grid[r][c] = '.'        // @coin
  }
}
fmt.Println("at", r+1, c+1) // @print
`,
    'pl-proj-lamp': prog`
oil := {=oil}               // @start
for _, move := range moves {
  if !canEnter(move) {
    continue              // @shut
  }
  taken++                 // @go
  if here == 'k' {
    hasKey = true         // @key
  }
  if here == 'D' {
    grid[r][c] = '.'      // @open
  }
  if here == 'X' {
    end = "out"           // @out
    break
  }
  if taken == oil {
    end = "dark"          // @dark
    break
  }
}
`,
  },
  syntax: {
    commands: [
      'for {\n\tvar command string\n\tif _, err := ',
      ['fmt.Scan', 'reads the next word of the input'],
      '(',
      ['&command', 'where to put it'],
      '); ',
      ['err != nil', 'true when nothing is left'],
      ' {\n\t\t',
      ['break', 'leaves the loop'],
      '\n\t}\n}',
    ],
    add: [
      'sums := map[string]int{}\n',
      ['sums[category]', 'the sum so far, 0 when it is new'],
      ' ',
      ['+=', 'adds to what is there'],
      ' ',
      ['amount', 'what is added now'],
    ],
    clean: [
      'strings.',
      ['Map', 'calls a function for every character'],
      '(func(c rune) rune {\n\tif c < \'a\' || c > \'z\' {\n\t\treturn ',
      ['-1', 'drops this character'],
      '\n\t}\n\treturn ',
      ['c', 'keeps it as it is'],
      '\n}, strings.',
      ['ToLower(word)', 'the word in small letters'],
      ')',
    ],
    step: [
      'var ',
      ['steps', 'one table instead of four ifs'],
      ' = map[rune]',
      ['[2]int', 'two numbers: down and right'],
      '{\n\t\'n\': ',
      ['{-1, 0}', 'one row up, same column'],
      ', \'e\': {0, 1},\n\t\'s\': {1, 0}, \'w\': {0, -1},\n}\ndown, right := ',
      ['steps[move][0]', 'the first number of the pair'],
      ', steps[move][1]',
    ],
  },
  bridge: {
    commands: {
      code: prog`
for {
	if _, err := fmt.Scan(&command); err != nil {
		break
	}
	if command == "undo" {
		expenses = expenses[:len(expenses)-1]
	}
}
`,
      rows: {
        until: { code: 'if _, err := fmt.Scan(&command); err != nil { break }', look: 'go-scan' },
        last: {
          code: 'expenses = expenses[:len(expenses)-1]',
          look: 'go-cut',
          note: 'A slice without its last item. With an empty one it stops with an error.',
        },
      },
    },
    sums: {
      code: prog`
sums[name] += n
sort.SliceStable(ranked, larger)
`,
      rows: {
        add: { code: 'sums[name] += n', look: '[]+=', note: 'A missing name reads as 0.' },
        rank: {
          code: 'sort.SliceStable(ranked, larger)',
          look: 'go-sort',
          note: 'Plain `sort.Slice` may swap equal items.',
        },
      },
    },
    clean: {
      code: prog`
letter = c >= 'a' && c <= 'z'
words = strings.Fields(line)
`,
      rows: {
        letters: { code: "c >= 'a' && c <= 'z'", look: 'two-tests' },
        split: {
          code: 'strings.Fields(line)',
          look: 'go-fields',
          note: '`strings.Split(line, " ")` cuts at every single space, and leaves empty pieces.',
        },
      },
    },
    index: {
      code: prog`
if !ignored[word] {
	fmt.Println(length, strings.Repeat("#", n))
}
`,
      rows: {
        has: {
          code: 'ignored[word]',
          look: 'go-bool',
          note: 'A map to `bool` is Go’s set: a missing word reads as `false`.',
        },
        row: { code: 'strings.Repeat("#", n)', look: 'go-repeat' },
      },
    },
    map: {
      code: prog`
place = grid[r][c]
row = row[:c] + "." + row[c+1:]
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]' },
        change: {
          code: 'row = row[:c] + "." + row[c+1:]',
          look: 'py-slice',
          note: 'A string can’t be changed. Build a new one, or use a `[]byte`.',
        },
      },
    },
    end: {
      code: prog`
hasKey := false
fmt.Printf("%s, steps %d\n", end, steps)
`,
      rows: {
        yes: { code: 'hasKey := false', look: 'false' },
        say: { code: 'fmt.Printf("%s, steps %d\\n", end, steps)', look: 'percent' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
package main

import "fmt"

func main() {
	expenses := []int{120, 40}
	expenses = expenses[:len(expenses)-1]
	expenses = append(expenses, 5)
	total := 0
	for _, amount := range expenses {
		total += amount
	}
	fmt.Println("total", total)
}
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
package main

import (
	"fmt"
	"sort"
	"strings"
)

func main() {
	sums := map[string]int{"tea": 50, "bus": 90, "pen": 50}
	order := []string{"tea", "bus", "pen"}
	sort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })
	fmt.Println(strings.Join(order, " "))
}
`,
      out: 'bus tea pen\n',
    },
    pieces: {
      code: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	text := "a  b"
	fmt.Println(len(strings.Split(text, " ")))
}
`,
      out: '3\n',
    },
    two: {
      code: prog`
package main

import (
	"fmt"
	"sort"
)

func main() {
	counts := map[string]int{"sea": 2, "the": 3, "big": 2}
	words := []string{"sea", "the", "big"}
	sort.Slice(words, func(i, j int) bool {
		a, b := words[i], words[j]
		if counts[a] != counts[b] {
			return counts[a] > counts[b]
		}
		return a < b
	})
	fmt.Println(words[0], words[1])
}
`,
      out: 'the big\n',
    },
    bump: {
      code: prog`
package main

import "fmt"

func main() {
	row := "@..#."
	c := 0
	for range 5 {
		if c+1 < len(row) && row[c+1] != '#' {
			c++
		}
	}
	fmt.Println(c + 1)
}
`,
      out: '3\n',
    },
    drop: {
      code: prog`
package main

import "fmt"

func main() {
	oil := 2
	exitAt := 2
	for step := 1; step <= 5; step++ {
		if step == exitAt {
			fmt.Println("out")
			break
		}
		if step == oil {
			fmt.Println("dark")
			break
		}
	}
}
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
package main

import "fmt"

func main() {
	limits := map[string]int{"food": 200}
	sums := map[string]int{"food": 120, "bus": 40}
	for _, category := range []string{"food", "bus"} {
		left := limits[category] - sums[category]
		fmt.Println(category, "has", left, "left")
	}
}
`,
      kind: 'wrong',
      line: 9,
      shows: 'food has 80 left\nbus has -40 left\n',
      why: 'A map gives 0 for a key it does not have. That is no limit. The second value, `limit, set :=`, says whether it was there.',
      fix: prog`
package main

import "fmt"

func main() {
	limits := map[string]int{"food": 200}
	sums := map[string]int{"food": 120, "bus": 40}
	for _, category := range []string{"food", "bus"} {
		if limit, set := limits[category]; set {
			fmt.Println(category, "has", limit-sums[category], "left")
		}
	}
}
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
package main

import "fmt"

func main() {
	row := "@."
	c := 0
	for range 3 {
		if row[c+1] != '#' {
			c++
		}
	}
	fmt.Println("at", c+1)
}
`,
      kind: 'runtime',
      line: 9,
      shows: 'panic: runtime error: index out of range [2] with length 2',
      match: 'index out of range [2] with length 2',
      why: 'After the first step, `c+1` is 2, and the row has only places 0 and 1. Ask whether it is on the map first.',
      fix: prog`
package main

import "fmt"

func main() {
	row := "@."
	c := 0
	for range 3 {
		if c+1 < len(row) && row[c+1] != '#' {
			c++
		}
	}
	fmt.Println("at", c+1)
}
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      before: prog`
package main

import "fmt"

func main() {
	kept := []int{}
`,
      lines: [
        '\tfor _, n := range []int{5, 4, 0, 7, -3} {',
        '\t\tif n == 0 {',
        '\t\t\tkept = kept[{{:len(kept)-1|1:}}]',
        '\t\t} else if n {{<|>}} 0 {',
        '\t\t\tfmt.Println("refused", n)',
        '\t\t} else {',
        '\t\t\tkept = append(kept, n)',
        '\t\t}',
        '\t}',
        '\tsum := 0',
        '\tfor _, n := range kept {',
        '\t\tsum {{+=|-=}} n',
        '\t}',
        '\tfmt.Println(sum)',
      ],
      after: prog`
}
`,
      out: 'refused -3\n12\n',
      free: [[7, 8]],
    },
    best: {
      before: prog`
package main

import "fmt"

func main() {
	words := []string{"sea", "big", "bag", "the"}
	counts := []int{2, 3, 3, 1}
`,
      lines: [
        '\tbest := 0',
        '\tfor i, word := range words {',
        '\t\tmore := counts[i] - counts[best]',
        '\t\tif more {{>|<}} 0 || (more == 0 && word {{<|>}} words[best]) {',
        '\t\t\tbest = i',
        '\t\t}',
        '\t}',
        '\tfmt.Println({{words[best]|best}})',
      ],
      after: prog`
}
`,
      out: 'bag\n',
      free: [[5, 6]],
    },
  },
  makes: {
    total: {
      starter: prog`
package main

import "fmt"

func main() {
	for {
		var command, name string
		var amount int
		if _, err := fmt.Scan(&command); err != nil {
			break
		}
		fmt.Scan(&name, &amount)
		// command is "add", name is "food", amount is 120
	}
	fmt.Println("total", 0)
}
`,
      idiom: 'Go has no built-in sum. The short loop is what everyone writes.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: {
      starter: done.refuse,
      idiom: '`names[:len(names)-1]` copies nothing: it is the same list, one shorter.',
    },
    groups: { starter: done.undo, idiom: 'A map has no order in Go, so the first-come order needs its own list.' },
    order: {
      starter: done.groups,
      idiom: '`sort.SliceStable` keeps equal items in order. `sort.Slice` promises nothing.',
    },
    limits: { starter: done.order, idiom: '`limit, set := limits[name]` tells a missing key from a 0.' },
    count: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	lines := 0
	for in.Scan() {
		lines++
	}

	fmt.Println("lines", lines)
}
`,
      idiom: '`strings.Fields` splits at any run of spaces, and gives nothing for an empty line.',
    },
    clean: { starter: done.count, idiom: '`unicode.IsLetter` knows the letters of every language, not only a to z.' },
    top: { starter: done.clean, idiom: '`slices.SortFunc` is the newer way to sort, from Go 1.21 on.' },
    ignore: { starter: done.top, idiom: 'A `map[string]bool` is Go’s set.' },
    where: { starter: done.ignore, idiom: '`append` also works on a list that is not there yet.' },
    lengths: { starter: done.where, idiom: '`strings.Repeat("#", n)` makes a text of n equal signs.' },
    place: {
      starter: prog`
package main

import "fmt"

func main() {
	var rows int
	fmt.Scan(&rows)
	grid := make([][]byte, rows)
	for i := range grid {
		var row string
		fmt.Scan(&row)
		grid[i] = []byte(row)
	}
	fmt.Println("at", rows, len(grid[0]))
}
`,
      idiom: '`strings.Index` gives −1 when the letter is not there.',
    },
    walk: { starter: done.place, idiom: 'A map of pairs replaces four `if`s.' },
    coins: { starter: done.walk, idiom: 'A string can’t be changed, so each row is a `[]byte`.' },
    door: { starter: done.coins, idiom: 'Functions that answer yes or no often begin with `is`, `has` or `can`.' },
    lamp: { starter: done.door, idiom: '`break` leaves the nearest loop, and only that one.' },
    draw: { starter: done.lamp, idiom: '`string(row)` turns bytes back into text.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
func total(a []int) int {
	x := 0
	for _, b := range a {
		x += b
	}
	return x
}
`,
        after: prog`
func total(amounts []int) int {
	sum := 0
	for _, amount := range amounts {
		sum += amount
	}
	return sum
}
`,
      },
      once: {
        before: prog`
		if limit, set := limits[category]; set && sums[category] > limit {
			fmt.Println(category, sums[category], "over by", sums[category]-limit)
		} else {
			fmt.Println(category, sums[category])
		}
`,
        after: prog`
		fmt.Print(category, " ", sums[category])
		if limit, set := limits[category]; set && sums[category] > limit {
			fmt.Print(" over by ", sums[category]-limit)
		}
		fmt.Println()
`,
      },
    },
    counter: {
      number: {
        before: prog`
	return names[:min(3, len(names))]
`,
        after: prog`
	return names[:min(top, len(names))]
`,
      },
      job: {
        before: prog`
		for _, piece := range strings.Fields(in.Text()) {
			word := ""
			for _, c := range strings.ToLower(piece) {
				if c >= 'a' && c <= 'z' {
					word += string(c)
				}
			}
			if word == "" {
				continue
			}
			words++
`,
        after: prog`
		for _, word := range wordsOf(in.Text()) {
			words++
`,
      },
    },
    game: {
      table: {
        before: prog`
		down, right := 0, 0
		if move == 'n' {
			down = -1
		} else if move == 'e' {
			right = 1
		} else if move == 's' {
			down = 1
		} else {
			right = -1
		}
`,
        after: prog`
		down, right := steps[move][0], steps[move][1]
`,
      },
      question: {
        before: prog`
		if r+down < 0 || r+down == len(grid) || c+right < 0 || c+right == len(grid[0]) || grid[r+down][c+right] == '#' || (grid[r+down][c+right] == 'D' && !hasKey) {
`,
        after: prog`
		if !canEnter(grid, r+down, c+right, hasKey) {
`,
      },
    },
  },
}
export default pack
