import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    station: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads the line s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	fmt.Println(s) // your code here
}
`,
      idiom: '`strings.Cut` splits a text in two, and says whether the cut was found. No positions to add or take away.',
    },
    surname: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	// This part reads the line s.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	s := in.Text()

	fmt.Println(s) // your code here
}
`,
      idiom: '`name` is only a copy of the item. To change the slice, write to `names[i]`.',
    },
    playlist: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads the songs.
	songs := []string{}
	for word := ""; ; {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		songs = append(songs, word)
	}

	fmt.Println(songs[0]) // your code here
}
`,
      idiom: '`time.ParseDuration` reads "3m45s" and adds up without any sums of your own. For `3:45`, splitting is the way.',
    },
    lakhs: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads the number as a text.
	var digits string
	fmt.Scan(&digits)

	fmt.Println(digits) // your code here
}
`,
      idiom: 'A `strings.Builder` grows at its end. `text += "x"` would copy the whole text each time.',
    },
  },
}
export default pack
