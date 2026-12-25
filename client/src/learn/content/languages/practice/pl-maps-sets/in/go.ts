import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    inside: {
      starter: prog`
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
	// your code here
	fmt.Println(len(inside))
}
`,
      idiom: 'A name that is set to `false` is still in the map and counts in `len`. Hence `delete`.',
    },
    socks: {
      starter: prog`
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

	pairs := 0 // your code here
	fmt.Println(pairs)
}
`,
      idiom: '`count[sock]++` works for a new colour too: a missing number reads as 0.',
    },
    letters: {
      starter: prog`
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

	fmt.Println(names[0]) // your code here
}
`,
      idiom: '`append` works on a missing list too. For the order, `slices.Sorted(maps.Keys(groups))` gives the keys sorted.',
    },
    tickets: {
      starter: prog`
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

	fmt.Println(cities[0]) // your code here
}
`,
      idiom: 'A missing key gives `""`, so `city = next[city]` ends the walk by itself. Where `""` could be a value, use `to, ok :=`.',
    },
  },
}
export default pack
