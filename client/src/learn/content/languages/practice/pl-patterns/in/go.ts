import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'number-rows': {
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
      idiom: 'Text can repeat itself: `strings.Repeat(strconv.Itoa(r), r)`.',
    },
    cross: {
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
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads sold.
	sold := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		sold = append(sold, x)
	}

	// your code here
}
`,
      idiom: '`strings.Repeat("*", books)` takes the place of the inner loop.',
    },
    calendar: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads first and days.
	var first, days int
	fmt.Scan(&first, &days)

	// your code here
}
`,
      idiom: '`fmt.Printf("%*s", 3*(first-1), "")` prints all the empty places at once.',
    },
  },
}
export default pack
