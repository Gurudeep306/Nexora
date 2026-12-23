import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'digits-back': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	// your code here
}
`,
      idiom: '`for { …; if n == 0 { break } }` tests at the end, so the two lines are written once.',
    },
    rain: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads rain.
	rain := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		rain = append(rain, x)
	}

	// your code here
}
`,
      idiom: 'One loop is enough for both. Go programmers write it out like this.',
    },
    over: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads balls.
	balls := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		balls = append(balls, x)
	}

	// your code here
}
`,
      idiom: 'A number that means something else, like -1 here, is called a sentinel. Test for it first.',
    },
    'runner-up': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads scores.
	scores := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		scores = append(scores, x)
	}

	// your code here
}
`,
      idiom: 'One loop can do both: a new highest pushes the old one down to second.',
    },
  },
}
export default pack
