import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from Go and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-next-groups': prog`
a, b := {=a}, {=b}      // @start
fmt.Println(a / b) // @group,done
`,
    'pl-next-shared': prog`
marks := []int{{=marks}} // @start
ranked := marks         // @copy,other
ranked[0] = 0           // @change
fmt.Println(marks[0])   // @first
`,
    'pl-next-bytes': prog`
name := "{=name}"       // @start,letters
fmt.Println(len(name)) // @bytes,done
`,
    'pl-next-missing': prog`
stock := map[string]int{ // @start
  "tea": 3, "pen": 5}    // @start
fmt.Println(             // @look,answer,group
  stock["{=key}"])       // @look,answer,group
`,
  },
  syntax: {
    exact: [
      ['7 / 2', 'two whole numbers: the part after the point is gone'],
      '\n',
      ['float64(a) / float64(b)', 'both have to be turned into numbers with a point'],
      '\n',
      ['-1 % 24', 'keeps the minus sign: -1'],
    ],
    copy: [
      'ranked := ',
      ['slices.Clone(marks)', 'a new list with the same numbers'],
      '\n',
      ['slices.Sort(ranked)', 'sorts it in place'],
      '\nsame := ',
      ['marks', 'a second view of the same numbers'],
    ],
    letters: [
      ['len(name)', 'counts bytes: é is two of them'],
      '\n',
      ['utf8.RuneCountInString(name)', 'counts letters'],
      '\n',
      ['a == b', 'true when all letters are equal'],
    ],
    maybe: [
      ['count, found', 'the value, and whether the key was there'],
      ' := stock[name]\nif ',
      ['found', 'true or false'],
      ' {\n\tfmt.Println(',
      ['count', '0 when the key was missing'],
      ')\n}',
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = a / b
exact = float64(a) / float64(b)
clock = (hour%24 + 24) % 24
`,
      rows: {
        whole: { code: 'a / b', look: '/ whole' },
        exact: {
          code: 'float64(a) / float64(b)',
          look: 'float64 /',
          means: 'exact',
          note: 'Both sides must be turned. Go never mixes kinds of numbers.',
        },
        clock: { code: '(hour%24 + 24) % 24', look: '%+%', means: 'up', note: 'A plain `%` keeps the minus sign.' },
      },
    },
    text: {
      code: prog`
if a == b {
	fmt.Println(utf8.RuneCountInString(a))
}
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'letters' },
        letters: {
          code: 'utf8.RuneCountInString(a)',
          look: 'RuneCount',
          means: 'letters',
          note: '`len(a)` counts bytes: é is two.',
        },
      },
    },
    maybe: {
      code: prog`
if count, found := stock[name]; found {
	fmt.Println(count)
}
`,
      rows: {
        has: { code: '_, found := stock[name]', look: 'go-two' },
        get: { code: 'stock[name]', look: '[]', means: 'zero', note: '0 when it is missing, and nothing is added.' },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println(-1 % 24)
}
`,
      out: '-1\n',
      ask: {
        answer: 1,
        miss: ['That is what Python says. Here the rest keeps the minus sign.', '', 'The sign is not dropped.'],
        why: 'The rest has the sign of the first number. Add 24 and take the rest again.',
      },
    },
    order: {
      code: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	marks := []int{10, 9, 100, 1}
	slices.Sort(marks)
	fmt.Println(marks)
}
`,
      out: '[1 9 10 100]\n',
    },
    equal: {
      code: prog`
package main

import "fmt"

func main() {
	first := "sea"
	second := "se"
	second += "a"
	if first == second {
		fmt.Println("same")
	} else {
		fmt.Println("different")
	}
}
`,
      out: 'same\n',
    },
    absent: {
      code: prog`
package main

import "fmt"

func main() {
	stock := map[string]int{"tea": 3}
	fmt.Println(stock["pen"])
}
`,
      out: '0\n',
    },
  },
  breaks: {  },
  arrange: {
    median: {
      before: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
`,
      lines: [
        '\tmarks := []int{72, 9, 100, 45}',
        '\tranked := {{slices.Clone(marks)|marks}}',
        '\tslices.Sort(ranked)',
        '\tmiddle := float64(ranked[1]+ranked[2]) / 2',
        '\tfmt.Println({{marks[0]|ranked[0]}}, middle)',
      ],
      after: prog`
}
`,
      out: '72 58.5\n',
    },
    ask: {
      before: prog`
package main

import "fmt"

func main() {
	stock := map[string]int{"tea": 3, "pen": 0}
`,
      lines: [
        '\tfor _, name := range []string{"tea", "pen", "cup"} {',
        '\t\tcount, found := stock[name]',
        '\t\tif {{found|count > 0}} {',
        '\t\t\tfmt.Println(name, count)',
        '\t\t} else {',
        '\t\t\tfmt.Println(name, "none")',
        '\t\t}',
        '\t}',
      ],
      after: prog`
}
`,
      out: 'tea 3\npen 0\ncup none\n',
      free: [[6, 7]],
    },
  },
  makes: {
    share: {
      starter: prog`
package main

import "fmt"

func main() {
	var a, b, hour, shift int
	fmt.Scan(&a, &b, &hour, &shift)
	fmt.Println("each", a, b, hour, shift)
}
`,
      idiom: 'Go never turns a number into another kind by itself.',
    },
    marks: {
      starter: prog`
package main

import "fmt"

func main() {
	marks := make([]int, 4)
	for i := range marks {
		fmt.Scan(&marks[i])
	}
	fmt.Println("first", marks[0])
}
`,
      idiom: '`slices.Sorted(slices.Values(marks))` copies and sorts in one go.',
    },
    words: {
      starter: prog`
package main

import "fmt"

func main() {
	var a, b string
	fmt.Scan(&a, &b)
	fmt.Println("same", a, b)
}
`,
      idiom: '`for _, letter := range text` walks over letters, not bytes.',
    },
    stock: {
      starter: prog`
package main

import "fmt"

func main() {
	stock := map[string]int{}
	for {
		var command, name string
		if _, err := fmt.Scan(&command, &name); err != nil {
			break
		}
		if command == "put" {
			var count int
			fmt.Scan(&count)
			stock[name] = count
		}
	}
}
`,
      idiom: '`count, found := stock[name]` tells a missing key from a 0.',
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	marks := []int{72, 9, 100, 45}
`,
          look: 'go-list',
          note: 'An import that is not used is an error, not a warning.',
        },
        copy: {
          code: prog`
	ranked := marks
`,
          look: 'let b=a',
          means: 'shares',
          note: 'Both look at the same numbers. `slices.Clone(marks)` makes a copy.',
        },
        sort: {
          code: prog`
	slices.Sort(ranked)
`,
          look: 'slices.Sort',
          note: 'The package’s name stands in front of everything you take from it.',
        },
        first: {
          code: prog`
	fmt.Println("first", marks[0])
`,
          look: 'fmt',
          says: 'first 9',
          note: 'The numbers were sorted through the other name.',
        },
        middle: {
          code: prog`
	fmt.Println("middle", (ranked[1]+ranked[2])/2)
`,
          look: 'fmt',
          says: 'middle 58',
          note: 'Two whole numbers give a whole number. Turn the sum into a `float64` first.',
        },
        name: {
          code: prog`
	fmt.Println("letters", len("José"))
}
`,
          look: 'fmt',
          says: 'letters 5',
          note: '`len` counts bytes, and é takes two.',
        },
      },
      out: 'first 9\nmiddle 58\nletters 5\n',
    },
  },
}
export default pack
