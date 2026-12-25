import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    better: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads n, the old marks and the new ones.
	var n int
	fmt.Scan(&n)
	old := make([]int, n)
	now := make([]int, n)
	for i := range old {
		fmt.Scan(&old[i])
	}
	for i := range now {
		fmt.Scan(&now[i])
	}

	count, gained := 0, 0
	// your code here
	fmt.Println(count, gained)
}
`,
      idiom: '`range` over one slice gives the position, and with it the partner in the other one.',
    },
    bicycle: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads price and money, day by day.
	var price int
	fmt.Scan(&price)
	money := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		money = append(money, x)
	}

	day := 0 // your code here
	if day > 0 {
		fmt.Println(day)
	} else {
		fmt.Println("not yet")
	}
}
`,
      idiom: '`break` ends the walk at the answer. In a function of its own, `return i + 1, true` would do it.',
    },
    'short-name': {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads the line name.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()

	fmt.Println(name) // your code here
}
`,
      idiom: '`word[0]` is a number, the byte of the letter. `word[:1]` is a text with that one letter.',
    },
    'empty-shop': {
      starter: prog`
package main

import "fmt"

type visit struct{ in, out int }

func main() {
	// This part reads the visits.
	var n int
	fmt.Scan(&n)
	visits := make([]visit, n)
	for i := range visits {
		fmt.Scan(&visits[i].in, &visits[i].out)
	}

	empty := 0 // your code here
	fmt.Println(empty)
}
`,
      idiom: '`slices.SortFunc` asks your function which of two comes first. Below 0 means: the first one.',
    },
  },
}
export default pack
