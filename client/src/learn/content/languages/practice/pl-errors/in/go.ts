import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    again: {
      starter: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	words := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		words = append(words, word)
	}

	// your code here
	tickets, err := strconv.Atoi(words[0])
	fmt.Println(tickets, err)
}
`,
      idiom: 'When `Atoi` fails, it hands back 0 **and** an error. Look at the error first.',
    },
    seat: {
      starter: prog`
package main

import (
	"errors"
	"fmt"
)

var taken [6]bool // taken[1] to taken[5]

func book(seat int) error {
	if seat > 5 {
		return errors.New("no such seat")
	}
	return nil // your code here
}

func main() {
	for seat := 0; ; {
		if _, err := fmt.Scan(&seat); err != nil {
			break
		}
		if err := book(seat); err != nil {
			fmt.Println(err)
		} else {
			fmt.Println("booked", seat)
		}
	}
}
`,
      idiom: 'Errors in Go are values. `var errTaken = errors.New("already taken")` gives one a name that others can compare with.',
    },
    clock: {
      starter: prog`
package main

import (
	"fmt"
	"strconv"
)

func minutes(text string) (int, error) {
	return strconv.Atoi(text) // your code here
}

func main() {
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		result, err := minutes(word)
		if err != nil {
			fmt.Println("no time")
		} else {
			fmt.Println(result)
		}
	}
}
`,
      idiom: 'For real times there is `time.Parse("15:04", text)`. It knows the limits already.',
    },
    group: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"
)

func main() {
	box := 100
	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		words := strings.Fields(in.Text())

		// your code here
		amount, err := strconv.Atoi(words[0])
		if err == nil {
			box -= amount
		}
		fmt.Println(box)
	}
}
`,
      idiom: 'Work on a copy, then replace: databases do the same, and call it a transaction.',
    },
  },
}
export default pack
