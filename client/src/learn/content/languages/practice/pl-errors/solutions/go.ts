import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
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

	answered := false
	for _, word := range words {
		tickets, err := strconv.Atoi(word)
		if err != nil {
			fmt.Println("again")
			continue
		}
		fmt.Println(tickets, "tickets")
		answered = true
		break
	}
	if !answered {
		fmt.Println("nobody answered")
	}
}
`,
  seat: prog`
package main

import (
	"errors"
	"fmt"
)

var taken [6]bool // taken[1] to taken[5]

func book(seat int) error {
	if seat < 1 || seat > 5 {
		return errors.New("no such seat")
	}
	if taken[seat] {
		return errors.New("already taken")
	}
	taken[seat] = true
	return nil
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
  clock: prog`
package main

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

func minutes(text string) (int, error) {
	before, after, found := strings.Cut(text, ":")
	if !found {
		return 0, errors.New("no colon")
	}
	h, err := strconv.Atoi(before)
	if err != nil {
		return 0, err
	}
	m, err := strconv.Atoi(after)
	if err != nil {
		return 0, err
	}
	if h < 0 || h > 23 || m < 0 || m > 59 {
		return 0, errors.New("not on the clock")
	}
	return h*60 + m, nil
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
  group: prog`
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

		left := box
		fine := true
		for _, word := range words {
			amount, err := strconv.Atoi(word)
			if err != nil || amount > left {
				fine = false
				break
			}
			left -= amount
		}
		if fine {
			box = left
			fmt.Println(box)
		} else {
			fmt.Println("refused")
		}
	}
}
`,
}
export default solutions
