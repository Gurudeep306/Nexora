import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    clock: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads hour and passed.
	var hour, passed int
	fmt.Scan(&hour, &passed)

	// your code here
}
`,
      idiom: '`% 24` for hours, `% 7` for weekdays, `% 60` for minutes: anything that goes round.',
    },
    sale: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads price and percent.
	var price, percent float64
	fmt.Scan(&price, &percent)

	// your code here
}
`,
      idiom: 'Shops keep prices as whole paise in an `int`, so nothing is lost in decimals.',
    },
    speed: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads km, hours and minutes.
	var km, hours, minutes int
	fmt.Scan(&km, &hours, &minutes)

	// your code here
}
`,
      idiom: 'Go never mixes types by itself: every `int` in the sum is turned into a `float64`.',
    },
    'night-train': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads h1, m1, h2 and m2.
	var h1, m1, h2, m2 int
	fmt.Scan(&h1, &m1, &h2, &m2)

	// your code here
}
`,
      idiom: 'With real times: `end.Sub(start)` gives a `time.Duration`.',
    },
  },
}
export default pack
