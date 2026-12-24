import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'price-tag': {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	item := in.Text()

	// your code here
	fmt.Println(item)
}
`,
      idiom: '`fmt.Println(item, "costs", price, "rupees")` puts the spaces in by itself.',
    },
    date: {
      starter: prog`
package main

import "fmt"

func main() {
	var day, month, year int
	// your code here
	fmt.Println(day, month, year)
}
`,
      idiom: '`Println(day, "/", month)` would print spaces around the slash. `Printf` prints only what you write.',
    },
    plates: {
      starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	dish := in.Text()

	// the second line: in.Scan() reads it, then fmt.Sscan(in.Text(), …) fills your variables
	fmt.Println(dish)
}
`,
      idiom: '`fmt.Sscan` reads from a text the way `fmt.Scan` reads from the input.',
    },
    tickets: {
      starter: prog`
package main

import "fmt"

func main() {
	var tickets, price int
	// your code here: read whole lines, and use fmt.Sscan(in.Text(), …) for the numbers
	fmt.Println(tickets * price)
}
`,
      idiom: 'One `Scanner` for all lines, and `fmt.Sscan` for the numbers in a line: then nothing gets lost.',
    },
  },
}
export default pack
