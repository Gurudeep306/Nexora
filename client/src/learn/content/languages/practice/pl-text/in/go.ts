import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    initials: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads first and last.
	var first, last string
	fmt.Scan(&first, &last)

	// your code here
}
`,
      idiom: '`first[:1]` gives the first letter as a text. Both count bytes, fine for a to z.',
    },
    seat: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads row and seat.
	var row, seat int
	fmt.Scan(&row, &seat)

	// your code here
}
`,
      idiom: '`%c` prints the character, `%d` its number, and `%q` the character in quotes.',
    },
    'check-digit': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads code.
	var code string
	fmt.Scan(&code)

	// your code here
}
`,
      idiom: '`code[0]` is a byte, which ends at 255. `int(…)` makes room for a sum.',
    },
    hidden: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads code.
	var code string
	fmt.Scan(&code)

	// your code here
}
`,
      idiom: '`code[:2]` is the start up to position 2, `code[n-2:]` all from there to the end.',
    },
  },
}
export default pack
