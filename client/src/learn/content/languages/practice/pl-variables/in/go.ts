import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    bus: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads people, off and on.
	var people, off, on int
	fmt.Scan(&people, &off, &on)

	// your code here
}
`,
      idiom: '`people -= off` and `people += on` say the same with less typing.',
    },
    delivery: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads price.
	var price int
	fmt.Scan(&price)

	// your code here
}
`,
      idiom: 'Constants in Go are not written in capitals: `delivery`, not `DELIVERY`.',
    },
    six: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads runs and wickets.
	var runs, wickets int
	fmt.Scan(&runs, &wickets)

	fmt.Printf("Score: %d/%d\n", runs, wickets)
}
`,
      idiom: '`runs += 6` is the short form that everyone writes.',
    },
    'last-two': {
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
      idiom: '`a, b = b, a+b` changes both at once, so nothing has to be kept aside.',
    },
  },
}
export default pack
