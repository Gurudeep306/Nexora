import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
package main

import "fmt"

func main() {
	// This part reads the names.
	names := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		names = append(names, word)
	}

	inside := map[string]bool{}
	for _, name := range names {
		if inside[name] {
			delete(inside, name)
		} else {
			inside[name] = true
		}
	}
	fmt.Println(len(inside))
}
`,
  socks: prog`
package main

import "fmt"

func main() {
	// This part reads the socks.
	socks := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		socks = append(socks, word)
	}

	count := map[string]int{}
	for _, sock := range socks {
		count[sock]++
	}
	pairs := 0
	for _, n := range count {
		pairs += n / 2
	}
	fmt.Println(pairs)
}
`,
  letters: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	// This part reads the names.
	names := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		names = append(names, word)
	}

	groups := map[byte][]string{}
	for _, name := range names {
		groups[name[0]] = append(groups[name[0]], name)
	}
	for letter := byte('a'); letter <= 'z'; letter++ {
		if len(groups[letter]) > 0 {
			fmt.Println(string(letter), strings.Join(groups[letter], " "))
		}
	}
}
`,
  tickets: prog`
package main

import "fmt"

func main() {
	// This part reads the tickets into a map: next[from] is to.
	next := map[string]string{}
	cities := []string{} // every from, as the tickets lie
	for from, to := "", ""; ; {
		if _, err := fmt.Scan(&from, &to); err != nil {
			break
		}
		next[from] = to
		cities = append(cities, from)
	}

	reached := map[string]bool{}
	for _, to := range next {
		reached[to] = true
	}
	city := ""
	for _, from := range cities {
		if !reached[from] {
			city = from
		}
	}
	for city != "" {
		fmt.Println(city)
		city = next[city]
	}
}
`,
}
export default solutions
