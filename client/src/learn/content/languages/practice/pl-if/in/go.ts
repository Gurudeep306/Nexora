import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    pump: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads level.
	var level int
	fmt.Scan(&level)

	// your code here
}
`,
      idiom: 'Two borders instead of one keep a pump from switching on and off all day.',
    },
    month: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads month.
	var month int
	fmt.Scan(&month)

	// your code here
}
`,
      idiom: 'A `switch` can group them: `case 4, 6, 9, 11:`.',
    },
    'last-bus': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads hour and minute.
	var hour, minute int
	fmt.Scan(&hour, &minute)

	// your code here
}
`,
      idiom: 'Do the sum once, give it a name, then ask about it. That beats a chain of hours and minutes.',
    },
    'ride-home': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads km.
	var km int
	fmt.Scan(&km)

	// your code here
}
`,
      idiom: '`50 + 12*max(0, km-4)` works out the taxi without an `if`.',
    },
  },
}
export default pack
