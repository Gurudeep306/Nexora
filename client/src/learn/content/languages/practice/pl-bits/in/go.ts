import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'both-free': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads a and b.
	var a, b int
	fmt.Scan(&a, &b)

	// your code here
}
`,
      idiom: '`fmt.Printf("%07b", a&b)` shows the week as a row of seven bits.',
    },
    press: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads lamps.
	var lamps int
	fmt.Scan(&lamps)

	// your code here
}
`,
      idiom: '`lamps ^= 4` changes the variable in place. In front of one number, `^` flips every bit.',
    },
    boxes: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads n and k.
	var n, k int
	fmt.Scan(&n, &k)

	// your code here
}
`,
      idiom: '`n >> k` and `n & (box - 1)` give the same two numbers, for `n` from 0 up.',
    },
    'red-blue': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads colour.
	var colour int
	fmt.Scan(&colour)

	// your code here
}
`,
      idiom: 'Colours are easier to read in hex: `fmt.Printf("%06x\\n", colour)`, and `0xff` for 255.',
    },
  },
}
export default pack
