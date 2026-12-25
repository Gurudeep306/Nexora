import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
package main

import "fmt"

// ---- the module ----
const code = 4711

var tries = 0 // wrong ones in a row

func attempt(number int) string {
	if tries == 3 {
		return "locked"
	}
	if number == code {
		tries = 0
		return "open"
	}
	tries++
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
  clash: prog`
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
		if owner[name] == "" {
			names = append(names, name)
			owner[name] = module
		} else if owner[name] != module {
			clash[name] = true
		}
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
  newer: prog`
package main

import (
	"fmt"
	"strconv"
	"strings"
)

// compare gives below 0 if a is older, above 0 if a is newer, 0 if they are the same.
func compare(a, b string) int {
	x := strings.Split(a, ".")
	y := strings.Split(b, ".")
	for i := range 3 {
		p, _ := strconv.Atoi(x[i])
		q, _ := strconv.Atoi(y[i])
		if p != q {
			return p - q
		}
	}
	return 0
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
  'load-order': prog`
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
	if loaded[name] {
		return
	}
	for _, other := range needs[name] {
		load(other)
	}
	fmt.Println(name)
	loaded[name] = true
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
}
export default solutions
