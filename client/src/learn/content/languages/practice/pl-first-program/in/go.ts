import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    rangoli: {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("  *")
	// the other four lines
}
`,
      idiom: 'Five short prints are fine. A text between backticks can also run over several lines.',
    },
    'one-line': {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("Pune")
	fmt.Println(" -> Mumbai")
	fmt.Println(" -> Goa")
}
`,
      idiom: '`Print` for the pieces, `Println` for the last one: just like this.',
    },
    'clean-up': {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("3. Nagpur")
	fmt.Println("test 123")
	fmt.Println("1. Mumbai")
	fmt.Println("2. Nashik")
}
`,
      idiom: 'Test lines often use `log.Println`, which is kept apart from the real output.',
    },
    program: {
      starter: prog`
package main

import "fmt"

func main() {
	fmt.Println("if rain:")
	// two more lines
}
`,
      idiom: 'Between backticks nothing is special, so quotes need no backslash there.',
    },
  },
}
export default pack
