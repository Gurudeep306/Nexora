import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    pool: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads hour.
	var hour int
	fmt.Scan(&hour)

	open := false // change this
	if open {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'gofmt writes `hour >= 6 && hour < 10 || …` without brackets. Both are fine.',
    },
    ride: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads height, age and parent.
	var height, age, parent int
	fmt.Scan(&height, &age, &parent)

	may := false // change this
	if may {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'Go wants a real question: `parent == 1`, never `parent` alone.',
    },
    sweets: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads sweets and children.
	var sweets, children int
	fmt.Scan(&sweets, &children)

	fair := false // change this
	if fair {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'Without the guard Go stops with `integer divide by zero`.',
    },
    meetings: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads start1, end1, start2 and end2.
	var start1, end1, start2, end2 int
	fmt.Scan(&start1, &end1, &start2, &end2)

	overlap := false // change this
	if overlap {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
      idiom: 'This one line sits in every calendar app: each starts before the other ends.',
    },
  },
}
export default pack
