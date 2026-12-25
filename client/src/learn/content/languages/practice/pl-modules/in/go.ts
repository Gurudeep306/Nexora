import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    lock: {
      starter: prog`
package main

import "fmt"

// ---- the module ----
const code = 4711

var tries = 0 // wrong ones in a row

func attempt(number int) string {
	tries++ // your code here
	if number == code {
		return "open"
	}
	return "wrong"
}

// ---- main ----
func main() {
	for number := 0; ; {
		if _, err := fmt.Scan(&number); err != nil {
			break
		}
		fmt.Println(attempt(number))
	}
}
`,
      idiom: 'In a package of its own it would be `Attempt`. Names with a small first letter, like `tries`, stay hidden.',
    },
    clash: {
      starter: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	names := []string{}          // in the order they are first read
	owner := map[string]string{} // name -> the module that had it first
	clash := map[string]bool{}

	// This part reads one word after the other, and cuts it at the dot.
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		module, name, _ := strings.Cut(word, ".")
		// your code here
		owner[name] = module
	}

	for _, name := range names {
		if clash[name] {
			fmt.Println(name)
		}
	}
	if len(clash) == 0 {
		fmt.Println("no clash")
	}
}
`,
      idiom: 'In Go the package name always stands in front, `cart.Add`. So two packages can’t clash this way.',
    },
    newer: {
      starter: prog`
package main

import "fmt"

// compare gives below 0 if a is older, above 0 if a is newer, 0 if they are the same.
func compare(a, b string) int {
	return int(a[0]) - int(b[0]) // your code here
}

func main() {
	var a, b string
	fmt.Scan(&a, &b)
	switch result := compare(a, b); {
	case result == 0:
		fmt.Println("same")
	case result > 0:
		fmt.Println(a)
	default:
		fmt.Println(b)
	}
}
`,
      idiom: 'Go picks the versions of your packages by this rule. You can read them in `go.mod`.',
    },
    'load-order': {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

var needs = map[string][]string{}
var loaded = map[string]bool{}

func load(name string) {
	fmt.Println(name, "needs", needs[name]) // your code here
}

func main() {
	// This part reads the lines.
	first := ""
	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		words := strings.Fields(in.Text())
		if first == "" {
			first = words[0]
		}
		needs[words[0]] = words[1:]
	}
	load(first)
}
`,
      idiom: 'Go gets its packages ready in this order too. If they need each other in a circle, it doesn’t compile.',
    },
  },
}
export default pack
