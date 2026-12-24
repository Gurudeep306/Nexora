import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	// This part reads the line s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	_, rest, found := strings.Cut(s, "(")
	inside, _, closed := strings.Cut(rest, ")")
	if found && closed {
		fmt.Println(inside)
	} else {
		fmt.Println("none")
	}
}
`,
  surname: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	// This part reads the line s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	names := strings.Split(s, ",")
	for i, name := range names {
		first, last, two := strings.Cut(name, " ")
		if two {
			names[i] = last + " " + first
		}
	}
	fmt.Println(strings.Join(names, ", "))
}
`,
  playlist: prog`
package main

import (
	"fmt"
	"strconv"
	"strings"
)

func main() {
	// This part reads the songs.
	songs := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		songs = append(songs, word)
	}

	total := 0
	for _, song := range songs {
		before, after, _ := strings.Cut(song, ":")
		minutes, _ := strconv.Atoi(before)
		seconds, _ := strconv.Atoi(after)
		total += minutes*60 + seconds
	}
	fmt.Printf("%d:%02d\n", total/60, total%60)
}
`,
  lakhs: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	// This part reads the number as a text.
	var digits string
	fmt.Scan(&digits)

	var result strings.Builder
	for i, digit := range digits {
		left := len(digits) - i
		if i > 0 && left >= 3 && left%2 == 1 {
			result.WriteString(",")
		}
		result.WriteRune(digit)
	}
	fmt.Println(result.String())
}
`,
}
export default solutions
